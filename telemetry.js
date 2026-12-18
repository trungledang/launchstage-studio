// Indie Craft Studio — Privacy-first aggregate telemetry (zero cookies, zero PII, non-blocking)
(function(){
  if (location.protocol === 'file:') return;
  var API = 'https://indie-craft-studio-api.cf-studio-api.workers.dev/e';
  var seg = (location.pathname.split('/').filter(Boolean)[0] || 'hub').toLowerCase();
  var ref = 'direct';
  try {
    var qs = new URLSearchParams(location.search || '');
    var utmSrc = (qs.get('utm_source') || qs.get('ref') || '').trim().toLowerCase();
    var utmCmp = (qs.get('utm_campaign') || '').trim().toLowerCase();
    if (utmSrc) {
      ref = ('utm:' + utmSrc + (utmCmp ? '/' + utmCmp : '')).slice(0, 64);
    } else if (document.referrer) {
      var h = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (h && h !== location.hostname) ref = h;
    }
  } catch(e) {}

  function send(ev, sec) {
    var payload = JSON.stringify({ app: seg, ev: ev, ref: ref, sec: sec || 0 });
    try {
      fetch(API, {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(function(){});
    } catch(e) {}
  }

  var t0 = Date.now();
  var started = false;
  var sessionSent = false;

  send('view', 0);

  window.addEventListener('pointerdown', function(e) {
    if (!started) { started = true; send('start', 0); }
    var el = e.target && e.target.closest ? e.target.closest('button, a') : null;
    if (!el) return;
    var id = (el.id || '').toLowerCase();
    var href = (el.getAttribute && (el.getAttribute('href') || '') || '').toLowerCase();
    if (
      id.indexOf('btnpolargo') !== -1 ||
      id.indexOf('btnprotop') !== -1 ||
      id.indexOf('polar') !== -1 ||
      id.indexOf('checkout') !== -1 ||
      id.indexOf('vietqr') !== -1 ||
      id.indexOf('support') !== -1 ||
      id.indexOf('collector') !== -1 ||
      id.indexOf('pack') !== -1 ||
      href.indexOf('buy.polar.sh') !== -1
    ) {
      send('pay_open', 0);
    } else if (id.indexOf('export') !== -1 || id.indexOf('download') !== -1) {
      send('export_click', 0);
    } else if (id.indexOf('share') !== -1 || id.indexOf('postcard') !== -1) {
      send('share', 0);
    }
  }, { passive: true });

  function flushSession() {
    if (sessionSent) return;
    sessionSent = true;
    var sec = Math.max(1, Math.round((Date.now() - t0) / 1000));
    send('session', sec);
  }
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') flushSession(); });
  window.addEventListener('pagehide', flushSession);
})();
