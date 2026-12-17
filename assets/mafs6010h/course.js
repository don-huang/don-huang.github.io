const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.hidden = false;
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  if (open) nav.querySelector('a').focus({preventScroll: true});
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) showMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const weeks = [...document.querySelectorAll('.week')];
const expand = document.querySelector('#expand');
const allOpen = () => weeks.every(week => week.open);
function updateExpand() {
  const open = allOpen();
  expand.querySelector('span').textContent = open ? 'Collapse all' : 'Expand all';
  expand.classList.toggle('collapse', open);
}
expand.hidden = false;
expand.addEventListener('click', () => {
  const open = !allOpen();
  weeks.forEach(week => week.open = open);
});
weeks.forEach(week => week.addEventListener('toggle', updateExpand));

// Keep the default in sync with the teaching week even between site builds.
const today = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());
const current = weeks.find(week => today <= week.dataset.end);
if (current) {
  const badge = current.querySelector('.badge');
  badge.textContent = today < current.dataset.start ? 'Up next' : 'This week';
  badge.hidden = false;
}
const initial = weeks.find(week => '#' + week.id === location.hash) || current || weeks[weeks.length - 1];
weeks.forEach(week => week.open = week === initial);

const more = document.querySelector('#more');
const older = [...document.querySelectorAll('#announcements article')].slice(2);
if (older.length) {
  more.hidden = false;
  const toggleOlder = show => {
    older.forEach(item => item.hidden = !show);
    more.setAttribute('aria-expanded', String(show));
    more.textContent = show ? 'Show fewer announcements' : 'Show all announcements (' + (older.length + 2) + ')';
  };
  toggleOlder(false);
  more.addEventListener('click', () => toggleOlder(older[0].hidden));
}

const links = [...nav.querySelectorAll('a')];
function highlight(hash) {
  for (const link of links) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function followHash() {
  const week = weeks.find(item => '#' + item.id === location.hash);
  if (week) week.open = true;
  highlight(week ? '#materials' : location.hash || '#overview');
}
window.addEventListener('hashchange', followHash);
document.addEventListener('click', event => {
  const anchor = event.target.closest('a');
  if (anchor && anchor.hash && anchor.hash === location.hash) followHash();
});
followHash();

// On a shared row, keep the selected column highlighted.
const sections = links.slice(1).map(link => document.querySelector(link.hash));
function trackSection() {
  const visible = sections.filter(section => section.getBoundingClientRect().top <= 125);
  const target = document.getElementById(location.hash.slice(1));
  if (target && Math.abs(target.getBoundingClientRect().top - 100) <= 25) {
    highlight(target.classList.contains('week') ? '#materials' : location.hash);
    return;
  }
  let active = visible.sort((a, b) => b.offsetTop - a.offsetTop)[0];
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = sections.at(-1);
  highlight(active ? '#' + active.id : '#overview');
}
window.addEventListener('scroll', trackSection, {passive: true});
