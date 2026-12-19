(() => {
  const { payload, app } = document.currentScript.dataset;
  const form = document.querySelector('#unlock');
  const status = document.querySelector('#access-status');
  const input = document.querySelector('#course-password');
  const reveal = document.querySelector('#reveal');
  const submit = form.querySelector('[type=submit]');
  const encoder = new TextEncoder();

  if (!window.crypto?.subtle) {
    status.textContent = 'Open this page in a modern browser using HTTPS.';
    return;
  }
  form.hidden = false;
  reveal.addEventListener('click', () => {
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    reveal.textContent = visible ? 'Show' : 'Hide';
    input.focus();
  });

  async function fetchBytes(path) {
    const response = await fetch(path, { credentials: 'omit' });
    if (!response.ok) throw new Error('Download failed');
    return new Uint8Array(await response.arrayBuffer());
  }

  function decrypt(key, id, bytes) {
    return crypto.subtle.decrypt({
      name: 'AES-GCM', iv: bytes.subarray(0, 12),
      additionalData: encoder.encode('MAFS6010H:' + id)
    }, key, bytes.subarray(12));
  }

  // Only fetch the file requested. The key lives in this document only.
  function bindDownloads(files, key) {
    const message = document.querySelector('#file-status');
    const pending = new Set();
    for (const link of document.querySelectorAll('a[href]')) {
      const url = link.getAttribute('href');
      if (!Object.hasOwn(files, url)) continue;
      const filename = url.split('/').pop();
      link.href = '#materials';
      link.removeAttribute('download');
      link.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (pending.has(url)) return;
        pending.add(url);
        message.hidden = false;
        message.textContent = 'Preparing ' + filename + '…';
        try {
          const bytes = await fetchBytes('/mafs6010h/secure/' + files[url]);
          const data = await decrypt(key, url, bytes);
          const type = filename.endsWith('.pdf') ? 'application/pdf' :
            filename.endsWith('.ics') ? 'text/calendar' : 'application/octet-stream';
          const target = document.createElement('a');
          target.href = URL.createObjectURL(new Blob([data], { type }));
          target.download = filename;
          target.textContent = 'Download ' + filename;
          message.replaceChildren(target);
          target.click();
          setTimeout(() => {
            URL.revokeObjectURL(target.href);
            if (message.contains(target)) message.hidden = true;
          }, 30000);
          setTimeout(() => { if (message.contains(target)) message.hidden = true; }, 4500);
        } catch {
          message.textContent = 'Unable to download ' + filename + '. Please try again.';
        } finally {
          pending.delete(url);
        }
      });
    }
  }

  function showCourse({ html, files }, key) {
    input.value = '';
    const container = document.querySelector('#course-content');
    container.innerHTML = html;
    document.querySelector('.syllabus').href = container.querySelector('[data-syllabus]').dataset.syllabus;
    bindDownloads(files, key);
    document.querySelector('.back').hidden = true;
    for (const el of document.querySelectorAll('.skip, nav, .syllabus, #lock')) el.hidden = false;
    document.querySelector('#lock').addEventListener('click', () => location.reload());
    const script = document.createElement('script');
    script.src = app;
    script.onload = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ block: 'start' });
      const focus = target?.querySelector('summary, h2') || document.querySelector('#materials-title');
      if (focus.tagName === 'H2') focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
    };
    document.head.append(script);
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = 'Unlocking…';
    try {
      const raw = await crypto.subtle.importKey('raw', encoder.encode(input.value), 'PBKDF2', false, ['deriveKey']);
      const bytes = await fetchBytes(payload);
      const key = await crypto.subtle.deriveKey({
        name: 'PBKDF2', salt: bytes.subarray(0, 16), iterations: 600000, hash: 'SHA-256'
      }, raw, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const data = await decrypt(key, 'page', bytes.subarray(16));
      showCourse(JSON.parse(new TextDecoder().decode(data)), key);
    } catch (error) {
      status.textContent = error.name === 'OperationError'
        ? 'Incorrect password. Please try again.'
        : 'Unable to load the course. Check your connection and try again.';
      input.focus();
      input.select();
    } finally {
      submit.disabled = false;
    }
  });
})();
