const KINDS = {
  call: ['Book a call with Teigen', "30 minutes on Google Meet. We'll talk about what you're doing, where you're stuck, and how I can help.", "https://calendar.google.com/calendar/appointments/schedules/AcZssZ3t1Kmsg2qZ6T-XuS_OKlWpy2pKHCfha6XooqkymOm9I9OVnJggjjYkt9ATrEXfBPUGGbQayB8Q", 'Pick a time for a call with Teigen'],
  podcast: ['Book a podcast with Teigen', "Come on the Teigen J. Heckel Podcast and tell your story. It takes about an hour on Google Meet.", "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2r9u0QzQ9vJjbiKerqGA1lGwGPCxBqBIBhUCRxoLVewr8NxmkbI5IuSPNIMctZZZAtamR9UHyw", 'Pick a time for the Teigen J. Heckel Podcast']
};
const $id = id => document.getElementById(id);
function show(kind) {
  const [title, sub, url, label] = KINDS[kind];
  $id('title').textContent = title; $id('sub').textContent = sub; $id('calopen').href = url;
  const f = $id('cal'); f.title = label;
  if (f.getAttribute('src') !== url + '?gv=true') { const n = f.cloneNode(); n.src = url + '?gv=true'; f.replaceWith(n); }
  for (const b of document.querySelectorAll('[data-kind]')) b.setAttribute('aria-pressed', b.dataset.kind === kind);
}
const fromHash = () => show(KINDS[location.hash.slice(1)] ? location.hash.slice(1) : 'call');
for (const b of document.querySelectorAll('[data-kind]')) b.onclick = () => { history.replaceState(null, '', '#' + b.dataset.kind); show(b.dataset.kind); };
addEventListener('hashchange', fromHash);
fromHash();
