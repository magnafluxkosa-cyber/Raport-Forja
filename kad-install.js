(function () {
  'use strict';
  if (window.__kadInstallLoaded) return;
  window.__kadInstallLoaded = true;

  var APP_URL = 'https://kad-system.ro/login.html';
  var pendingPrompt = null;
  var installed = false;
  var button, dialog, body;
  var displayMode = window.matchMedia('(display-mode: standalone)');
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isWindows = /Windows/i.test(ua);
  var isEdge = /Edg\//.test(ua);
  var isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome/.test(ua);

  function standalone() { return displayMode.matches || navigator.standalone === true || !!window.kadDesktop || /KAD-Desktop\//.test(ua); }
  function sync() { if (button) button.hidden = standalone(); }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    pendingPrompt = event;
    sync();
  });
  window.addEventListener('appinstalled', function () {
    installed = true;
    pendingPrompt = null;
    if (dialog && dialog.open) show('done');
    sync();
  });
  if (displayMode.addEventListener) displayMode.addEventListener('change', sync);

  async function checkInstalled() {
    try {
      if (!navigator.getInstalledRelatedApps) return false;
      var apps = await navigator.getInstalledRelatedApps();
      if (apps && apps.length) { installed = true; return true; }
    } catch (_) {}
    return false;
  }

  function qrInto(el) {
    function draw() {
      try {
        var q = window.qrcode(0, 'M'); q.addData(APP_URL); q.make();
        el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      } catch (_) {}
    }
    if (window.qrcode) return draw();
    var s = document.createElement('script');
    s.src = '/vendor/qrcode-generator-1.4.4.js';
    s.onload = draw;
    document.head.appendChild(s);
  }

  var PHONE_QR = '<div class="ki-qr"><div class="ki-qrbox" id="ki-qr"></div><div><b>Pe telefon</b><br>Scanează codul cu camera, deschide K.A.D și urmează pașii afișați acolo.</div></div>';

  function show(mode) {
    var h = '';
    if (mode === 'done') {
      h = '<p class="ki-ok">✓ K.A.D a fost instalată. O găsești pe Desktop / în meniul Start (pe telefon: pe ecranul principal).</p>';
    } else if (mode === 'installed') {
      h = '<p class="ki-ok">K.A.D este deja instalată pe acest dispozitiv.</p><p>Caut-o în meniul Start sau pe Desktop. Dacă nu o găsești, poți pune scurtătura din nou:</p>' + (isWindows ? winBlock() : '') + PHONE_QR;
    } else if (isIOS) {
      h = '<ol class="ki-steps">' + (isSafari ? '' : '<li>Deschide <b>kad-system.ro</b> în <b>Safari</b> (pe iPhone doar Safari poate instala).</li>') +
        '<li>Apasă butonul <b>Partajează</b> <span class="ki-k">□↑</span> (jos, în mijlocul ecranului).</li>' +
        '<li>Derulează și alege <b>Adaugă pe ecranul principal</b>.</li><li>Apasă <b>Adaugă</b> (sus, dreapta).</li></ol>';
    } else if (isAndroid) {
      h = '<ol class="ki-steps"><li>Apasă meniul <span class="ki-k">⋮</span> din dreapta sus al Chrome.</li>' +
        '<li>Alege <b>Instalează aplicația</b> (sau <b>Adaugă pe ecranul de pornire</b> → <b>Instalează</b>).</li>' +
        '<li>Iconița K.A.D apare printre aplicații.</li></ol>';
    } else if (isWindows) {
      h = winBlock() + PHONE_QR;
    } else {
      h = '<p>Din meniul browserului alege <b>Instalează</b> / <b>Adaugă pe ecranul principal</b>.</p>' + PHONE_QR;
    }
    body.innerHTML = h;
    var qr = body.querySelector('#ki-qr');
    if (qr) qrInto(qr);
    if (!dialog.open) dialog.showModal();
  }

  function winBlock() {
    return '<a class="ki-big" href="/instaleaza-kad.cmd" download="Instaleaza K.A.D.cmd">⬇ Descarcă instalatorul K.A.D</a>' +
      '<ol class="ki-steps"><li>Apasă butonul de mai sus.</li>' +
      '<li>Deschide fișierul descărcat <b>Instaleaza K.A.D</b> (dublu-clic).</li>' +
      '<li>Dacă apare <b>„Windows a protejat PC-ul”</b>: <b>Mai multe informații</b> → <b>Rulează oricum</b>. Dacă browserul întreabă la descărcare: <b>Păstrează</b>.</li></ol>' +
      '<p class="ki-sm">Pune K.A.D pe Desktop și în meniul Start și o deschide ca aplicație, în fereastra ei. Nu instalează nimic altceva.</p>' +
      '<details class="ki-sm"><summary>Altfel, din meniul browserului</summary>' +
      (isEdge ? '<p>Meniul <b>…</b> → <b>Aplicații</b> → <b>Instalează acest site ca aplicație</b>.</p>' :
        '<p>Meniul <b>⋮</b> → <b>Transmite, salvează și distribuie</b> → <b>Instalează pagina ca aplicație</b>.</p>') +
      '<p>Dacă nu apare: aplicația e probabil deja instalată — deschide <b>' + (isEdge ? 'edge://apps' : 'chrome://apps') + '</b>, clic dreapta pe K.A.D → <b>Creează comenzi rapide</b>.</p></details>';
  }

  function mount() {
    var style = document.createElement('style');
    style.textContent = '#kad-install-button{position:fixed;right:18px;bottom:18px;z-index:10000;width:auto;padding:12px 18px;border:1px solid #d9e8f5;border-radius:12px;background:#163a5b;color:white;font:600 14px system-ui;cursor:pointer;box-shadow:0 4px 16px #0003}#kad-install-button[hidden]{display:none!important}' +
      '#kad-install-dialog{max-width:460px;width:calc(100% - 32px);box-sizing:border-box;border:1px solid #d9e8f5;border-radius:16px;padding:22px;background:#fff;color:#163a5b;font:15px/1.5 system-ui;box-shadow:0 12px 48px #0004}#kad-install-dialog::backdrop{background:#0007}' +
      '#kad-install-dialog h2{margin:0 0 10px;font-size:22px}#kad-install-dialog p{margin:10px 0}#kad-install-dialog .ki-close{padding:10px 16px;border:0;border-radius:8px;background:#e9eff5;color:#163a5b;font:600 14px system-ui;cursor:pointer;margin-top:8px}' +
      '#kad-install-dialog .ki-big{display:block;text-align:center;padding:14px 16px;border-radius:10px;background:#163a5b;color:#fff;font:700 16px system-ui;text-decoration:none;margin:6px 0 10px}#kad-install-dialog .ki-big:hover{background:#0f2b45}' +
      '#kad-install-dialog .ki-steps{margin:8px 0;padding-left:22px}#kad-install-dialog .ki-steps li{margin:4px 0}#kad-install-dialog .ki-k{display:inline-block;padding:0 6px;border:1px solid #c5d3e0;border-radius:5px;background:#f4f7fa;font-weight:700}' +
      '#kad-install-dialog .ki-sm{font-size:13px;color:#4a6075}#kad-install-dialog details{margin:8px 0}#kad-install-dialog summary{cursor:pointer;font-weight:600}' +
      '#kad-install-dialog .ki-ok{font-weight:700;color:#1b5e20}#kad-install-dialog .ki-qr{display:flex;gap:12px;align-items:center;margin-top:12px;padding-top:12px;border-top:1px solid #e3eaf1;font-size:13px}#kad-install-dialog .ki-qrbox{width:96px;height:96px;flex:none}#kad-install-dialog .ki-qrbox svg{width:96px;height:96px}' +
      '#kad-install-button:focus-visible,#kad-install-dialog button:focus-visible,#kad-install-dialog a:focus-visible{outline:3px solid #36a9e1;outline-offset:3px}';
    document.head.appendChild(style);
    button = document.createElement('button');
    button.id = 'kad-install-button';
    button.type = 'button';
    button.textContent = '📲 Instalează K.A.D';
    dialog = document.createElement('dialog');
    dialog.id = 'kad-install-dialog';
    dialog.setAttribute('aria-labelledby', 'kad-install-title');
    dialog.innerHTML = '<h2 id="kad-install-title">Instalează K.A.D</h2><div id="kad-install-body" role="status"></div><button type="button" class="ki-close">Închide</button>';
    document.body.appendChild(button);
    document.body.appendChild(dialog);
    body = dialog.querySelector('#kad-install-body');
    dialog.querySelector('.ki-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    button.addEventListener('click', async function () {
      if (pendingPrompt) {
        var prompt = pendingPrompt;
        pendingPrompt = null;
        button.disabled = true;
        try {
          await prompt.prompt();
          var choice = await prompt.userChoice;
          if (choice && choice.outcome === 'accepted') show('done');
        } catch (_) {
          show('manual');
        } finally {
          button.disabled = false;
          sync();
        }
        return;
      }
      if (installed || await checkInstalled()) { show('installed'); return; }
      show('manual');
    });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
