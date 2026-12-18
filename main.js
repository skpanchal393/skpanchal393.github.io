(function () {
  var S = window.SITE || {};
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function setText(sel, v) { $all(sel).forEach(function (el) { el.textContent = v; }); }

  setText('[data-years]', S.experienceYears || 7);
  setText('[data-name]', S.name || '');
  setText('[data-city]', S.city || '');
  setText('[data-areas]', S.areas || '');
  document.getElementById('yr').textContent = new Date().getFullYear();

  // WhatsApp links (hidden until a number is set in config.js)
  var waBase = S.whatsapp ? 'https://wa.me/' + String(S.whatsapp).replace(/\D/g, '') : '';
  var hello = encodeURIComponent('Hi ' + (S.name || '').split(' ')[0] + ', I saw your website and I need help with a website for my business.');
  $all('[data-wa]').forEach(function (a) {
    if (waBase) { a.href = waBase + '?text=' + hello; a.target = '_blank'; a.rel = 'noopener'; }
    else if (a.classList.contains('wa-float')) a.style.display = 'none';
  });

  // contact buttons and footer links, only for details that are filled in
  var btns = document.getElementById('contactBtns'), foot = document.getElementById('footLinks');
  function add(parent, href, label, cls) {
    var a = document.createElement('a'); a.href = href; a.textContent = label;
    if (cls) a.className = cls;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    parent.appendChild(a);
  }
  if (waBase) add(btns, waBase + '?text=' + hello, '💬 Chat on WhatsApp', 'btn btn-wa');
  if (S.email) add(btns, 'mailto:' + S.email, '✉️ Email me', 'btn btn-ghost');
  if (S.linkedin) { add(btns, S.linkedin, 'LinkedIn', 'btn btn-ghost'); add(foot, S.linkedin, 'LinkedIn'); }
  if (S.github) { add(btns, S.github, 'GitHub', 'btn btn-ghost'); add(foot, S.github, 'GitHub'); }
  if (S.email) add(foot, 'mailto:' + S.email, S.email);
  if (waBase) add(foot, waBase, 'WhatsApp');

  // contact details in the contact list
  $all('[data-wa-link]').forEach(function (a) { if (waBase) { a.href = waBase + '?text=' + hello; a.target = '_blank'; a.rel = 'noopener'; } });
  $all('[data-mail-link]').forEach(function (a) { if (S.email) { a.href = 'mailto:' + S.email; a.textContent = S.email; } });
  $all('[data-show]').forEach(function (li) { var k = li.getAttribute('data-show'); if (k === 'whatsapp' ? !waBase : !S[k]) li.style.display = 'none'; });

  // "Get the price" buttons → WhatsApp (or email) with the question pre-filled
  var first = (S.name || '').split(' ')[0];
  function priceText(what) { return 'Hi ' + first + ', I saw your website. Could you tell me the price for ' + (what || 'a website for my business') + '?\nMy business: \nWhere: '; }
  function priceWa(what) { return waBase ? waBase + '?text=' + encodeURIComponent(priceText(what)) : ''; }
  function priceMail(what) { return S.email ? 'mailto:' + S.email + '?subject=' + encodeURIComponent('Price enquiry: ' + (what || 'website')) + '&body=' + encodeURIComponent(priceText(what)) : ''; }
  function setLink(a, href) { if (!href) return false; a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return true; }
  $all('[data-price]').forEach(function (a) { var w = a.getAttribute('data-price'); setLink(a, priceWa(w)) || setLink(a, priceMail(w)); });
  $all('[data-price-wa]').forEach(function (a) { if (!setLink(a, priceWa())) a.style.display = 'none'; });
  $all('[data-price-mail]').forEach(function (a) { if (!setLink(a, priceMail())) a.style.display = 'none'; });

  // plan buttons preselect the enquiry type
  var needSel = document.getElementById('needSel');
  $all('[data-plan]').forEach(function (a) {
    a.addEventListener('click', function () {
      var want = a.getAttribute('data-plan');
      var map = { 'Starter website': 'Starter website', 'Business website': 'Business website (booking / ordering)', 'Online store': 'Online store', 'Free website audit': 'Free website audit' };
      if (map[want]) needSel.value = map[want];
    });
  });

  // enquiry form → WhatsApp (or email) with the details pre-filled; nothing is stored or sent elsewhere
  var form = document.getElementById('enquiry'), note = document.getElementById('formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var text = 'Hi Shubham, I am ' + f.get('name') + (f.get('biz') ? ' from ' + f.get('biz') : '') + '.\n' +
      'I need: ' + f.get('need') + '\nBudget: ' + f.get('budget') + (f.get('phone') ? '\nPhone: ' + f.get('phone') : '') + '\n\n' + (f.get('msg') || '');
    if (waBase) window.open(waBase + '?text=' + encodeURIComponent(text), '_blank');
    else if (S.email) location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('Website enquiry: ' + f.get('need')) + '&body=' + encodeURIComponent(text);
    else { note.textContent = 'Contact details are being updated. Please check back soon.'; return; }
    note.textContent = 'Opening ' + (waBase ? 'WhatsApp' : 'your email app') + ' with your message…';
  });

  // mobile menu
  var burger = document.getElementById('burger'), links = document.getElementById('links');
  burger.addEventListener('click', function () { links.classList.toggle('open'); });
  $all('#links a').forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); }); });

  // nav shadow on scroll
  var nav = document.querySelector('.nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // live previews: render each iframe at its design width and scale it down to fit
  function fit() {
    $all('.frame').forEach(function (f) {
      var fr = f.querySelector('iframe'); if (!fr) return;
      var w = Number(f.getAttribute('data-w')) || 1280, s = f.clientWidth / w;
      fr.style.width = w + 'px'; fr.style.height = (f.clientHeight / s) + 'px';
      fr.style.transform = 'scale(' + s + ')';
    });
  }
  window.addEventListener('resize', fit); fit(); window.addEventListener('load', fit);

  // reveal on scroll
  var els = $all('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });
})();
