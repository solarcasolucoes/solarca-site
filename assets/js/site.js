
(function () {
  'use strict';
  var CFG = { gtmId: 'GTM-WLRJ88JN', wa: '5524992823284' };
  var w = window, d = document;
  w.dataLayer = w.dataLayer || [];
  function push(o) { try { w.dataLayer.push(o); } catch (e) {} }
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var utm = {};
  try {
    var sp = new URLSearchParams(w.location.search), found = false;
    KEYS.forEach(function (k) { if (sp.get(k)) { utm[k] = sp.get(k); found = true; } });
    if (found) { w.sessionStorage.setItem('solarca_utm', JSON.stringify(utm)); }
    else { var s = w.sessionStorage.getItem('solarca_utm'); if (s) { utm = JSON.parse(s) || {}; } }
  } catch (e) {}
  var pathname = w.location.pathname || '/';
  if (w.location.protocol === 'file:') { pathname = pathname.split('/').pop() || '/'; }
  var path = pathname.replace(/^\//, '').replace(/\.html$/, '') || 'home';
  function origin() {
    var t = ' [Origem: site Solarca - ' + path;
    if (utm.utm_campaign) { t += ' | campanha: ' + utm.utm_campaign; }
    if (utm.utm_source) { t += ' | fonte: ' + utm.utm_source; }
    else if (utm.gclid) { t += ' | fonte: Google Ads'; }
    return t + ']';
  }
  function base(extra) {
    var o = { page_path: w.location.pathname };
    KEYS.forEach(function (k) { if (utm[k]) { o[k] = utm[k]; } });
    for (var k in extra) { if (extra[k] != null) { o[k] = extra[k]; } }
    return o;
  }
  d.querySelectorAll('a[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + CFG.wa + '?text=' + encodeURIComponent(a.getAttribute('data-wa') + origin());
    a.target = '_blank'; a.rel = 'noopener';
  });
  d.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) { return; }
    var href = a.getAttribute('href') || '';
    var id = a.getAttribute('data-cta') || null, svc = a.getAttribute('data-service') || null;
    if (a.hasAttribute('data-wa') || href.indexOf('wa.me/') > -1) {
      push(base({ event: 'whatsapp_click', cta_id: id, service: svc }));
    } else if (href.indexOf('tel:') === 0) {
      push(base({ event: 'phone_click', cta_id: id }));
    } else if (href.indexOf('mailto:') === 0) {
      push(base({ event: 'email_click', cta_id: id }));
    } else if (id) {
      push(base({ event: 'cta_click', cta_id: id, service: svc }));
    }
  });
  var btn = d.getElementById('menu-btn'), list = d.getElementById('menu-list');
  if (btn && list) {
    btn.addEventListener('click', function () {
      var open = list.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && list.classList.contains('open')) {
        list.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus();
      }
    });
  }
  d.addEventListener('focusin', function (e) {
    var bar = d.querySelector('.sticky-cta'), el = e.target;
    if (!bar || !el || el === d.body || bar.contains(el) || w.getComputedStyle(bar).display === 'none') { return; }
    var limit = bar.getBoundingClientRect().top - 12, r = el.getBoundingClientRect();
    if (r.top < w.innerHeight && r.bottom > limit) { w.scrollBy({ top: r.bottom - limit, behavior: 'instant' }); }
  });
  w.SolarcaSite = { origin: origin, base: base, push: push, wa: CFG.wa };
  if (CFG.gtmId && CFG.gtmId.indexOf('GTM-') === 0) {
    w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s2 = d.createElement('script'); s2.async = true;
    s2.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.gtmId);
    d.head.appendChild(s2);
  }
})();
