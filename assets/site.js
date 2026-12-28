const $ = id => document.getElementById(id);
// Launch goes back to its regular price on Feb 1, 2027.
if (new Date() >= new Date(2027, 1, 1)) {
  for (const e of document.querySelectorAll('[data-from-feb]')) e.textContent = e.dataset.fromFeb;
}

// Text buttons are plain sms: links, so the visitor's own messages app opens with the number filled in.
// Browsers can't say whether an app opened. If the page is still in front shortly after, offer other ways.
const NUMBER = '860-385-0261';
function fallback(message) {
  let d = $('textfallback');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'textfallback';
    d.innerHTML = '<h2>Messages app didn\'t open?</h2><p>Text Teigen from your phone:</p><p class="n2">' + NUMBER + '</p>' +
      '<div class="btns"><button class="btn btn-gold" type="button" data-copy="' + NUMBER + '">Copy number</button><button class="btn btn-ghost" type="button" id="copymsg">Copy message</button></div>' +
      '<p><a class="text-link" href="tel:+18603850261">Call instead</a></p><div class="btns"><button class="linkbtn" type="button" id="closefb">Close</button></div>';
    document.body.append(d);
    $('closefb').onclick = () => d.close();
  }
  $('copymsg').dataset.copy = message;
  if (!d.open) d.showModal();
}
document.addEventListener('click', async e => {
  const link = e.target.closest('a[href^="sms:"]');
  if (link) {
    const message = decodeURIComponent(link.getAttribute('href').split('body=')[1] || '');
    let left = false;
    const gone = () => { left = true; };
    addEventListener('blur', gone, { once: true });
    addEventListener('pagehide', gone, { once: true });
    document.addEventListener('visibilitychange', gone, { once: true });
    setTimeout(() => { if (!left) fallback(message); }, 1800);
    return;
  }
  const copy = e.target.closest('[data-copy]');
  if (copy) {
    const was = copy.textContent;
    try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'Copied'; }
    catch (err) { copy.textContent = "Couldn't copy"; }
    setTimeout(() => { copy.textContent = was; }, 1800);
  }
});
