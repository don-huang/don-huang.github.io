// Local-only course build. GitHub Pages gets ciphertext and the unlock UI.
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes, webcrypto } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const { subtle } = webcrypto;
const page = 'assets/mafs6010h/page.bin';
const directory = 'assets/mafs6010h/secure';
const backup = 'scripts/mafs6010h/source.bin';
const markdown = 'source_materials/mafs6010h/index.md';
const yaml = 'data/mafs6010h.yaml';
const calendar = '/mafs6010h/MAFS6010H.ics';
const mode = process.argv[2] || 'pack';
if (!['pack', 'restore', 'rotate'].includes(mode)) throw Error('Use pack, restore or rotate.');

async function promptKey(salt, label) {
  // Prompt without echo. Never read a password option or include it in a command line.
  const password = execFileSync('/bin/bash', ['-c',
    'IFS= read -rs -p "$1" pass || exit 1; printf "\\n" >&2; printf "%s" "$pass"', 'read', label],
    { stdio: ['inherit', 'pipe', 'inherit'] });
  if (!password.length) throw Error('A course password is required.');
  const raw = await subtle.importKey('raw', password, 'PBKDF2', false, ['deriveKey']);
  password.fill(0);
  return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// The page starts with a 16-byte salt. Each record has its own 12-byte IV.
// Binding the path as authenticated data prevents swapping different files.
function params(id, iv) {
  return { name: 'AES-GCM', iv, additionalData: Buffer.from('MAFS6010H:' + id) };
}
async function seal(id, bytes) {
  const iv = randomBytes(12);
  const ciphertext = await subtle.encrypt(params(id, iv), key, bytes);
  return Buffer.concat([iv, Buffer.from(ciphertext)]);
}
async function open(id, bytes) {
  return Buffer.from(await subtle.decrypt(params(id, bytes.subarray(0, 12)), key, bytes.subarray(12)));
}
function write(path, bytes, flag = 'w') {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes, { flag, mode: 0o600 });
}
function localPath(url) {
  if (!/^\/(mafs6010h|20261218)\/[A-Za-z0-9_./-]+$/.test(url) || url.includes('..')) {
    throw Error('Invalid protected path: ' + url);
  }
  return 'static' + url;
}

// Render the original course with Hugo in a separate temporary project.
// It has no public RSS feed, theme, or access to other static directories.
function render() {
  const tmp = mkdtempSync(join(tmpdir(), 'mafs6010h-'));
  try {
    write(join(tmp, 'hugo.toml'), 'baseURL = "https://don-huang.com/"\ndisableKinds = ["home","section","taxonomy","term","RSS","sitemap"]\n');
    for (const [source, dest] of [
      [markdown, 'content/events/mafs6010h/index.md'], [yaml, 'data/mafs6010h.yaml'],
      ['scripts/mafs6010h/course.html', 'layouts/mafs6010h/single.html'],
      ['layouts/_partials/mafs6010h', 'layouts/_partials/mafs6010h']
    ]) cpSync(source, join(tmp, dest), { recursive: true });
    execFileSync('hugo', ['--source', tmp], { stdio: 'inherit' });
    const html = readFileSync(join(tmp, 'public/mafs6010h/index.html'), 'utf8');
    const ics = readFileSync(join(tmp, 'public', calendar));
    return { html, ics };
  } finally {
    rmSync(tmp, { recursive: true });
  }
}

const existing = existsSync(page) && readFileSync(page);
let salt = existing ? existing.subarray(0, 16) : randomBytes(16);
let key = await promptKey(salt, 'Course password: ');
let previous = {};
if (existing) {
  try {
    previous = JSON.parse(await open('page', existing.subarray(16))).files;
  } catch {
    throw Error('Incorrect password or damaged course package. Nothing changed.');
  }
}
if (mode === 'rotate') {
  key = await promptKey(salt = randomBytes(16), 'New password: ');
  previous = {};
}

if (mode === 'restore') {
  const sources = JSON.parse(await open('source', readFileSync(backup)));
  const restore = (path, bytes) => {
    if (existsSync(path)) return console.log('Kept', path);
    write(path, bytes, 'wx');
    console.log('Restored', path);
  };
  restore(markdown, sources.markdown);
  restore(yaml, sources.yaml);
  for (const [url, name] of Object.entries(previous)) {
    if (url !== calendar) restore(localPath(url), await open(url, readFileSync(join(directory, name))));
  }
} else {
  const { html, ics } = render();
  const files = {};
  const records = new Map();
  for (const [, url] of html.matchAll(/href="(\/[^"]+)"/g)) {
    if (files[url]) continue;
    const original = url === calendar ? ics : readFileSync(localPath(url));
    const old = previous[url] && join(directory, previous[url]);
    if (old && existsSync(old) && original.equals(await open(url, readFileSync(old)))) {
      files[url] = previous[url];
      continue;
    }
    const bytes = await seal(url, original);
    const name = createHash('sha256').update(bytes).digest('hex') + '.bin';
    files[url] = name;
    records.set(name, bytes);
  }
  if (!files[calendar] || !files[html.match(/data-syllabus="([^"]+)"/)?.[1]]) {
    throw Error('Missing calendar or syllabus in protected files.');
  }
  const sources = { markdown: readFileSync(markdown, 'utf8'), yaml: readFileSync(yaml, 'utf8') };
  const source = await seal('source', Buffer.from(JSON.stringify(sources)));
  const payload = await seal('page', Buffer.from(JSON.stringify({ html, files })));
  for (const [name, bytes] of records) write(join(directory, name), bytes);
  write(backup, source);
  write(page, Buffer.concat([salt, payload]));
  const active = new Set(Object.values(files));
  for (const name of readdirSync(directory)) {
    if (/^[a-f0-9]{64}\.bin$/.test(name) && !active.has(name)) rmSync(join(directory, name));
  }
  console.log('Encrypted course and', active.size, 'files.');
}
