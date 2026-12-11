/* Beculețe de Crăciun pe toate paginile — pornite/oprite din HELPER-ACL (doc „kad-ui:lumini-craciun”).
   Doar decor: nu prind click-uri, nu apar la imprimare și nici pe ecrane mici (telefon). */
(function(){
  if (window.__KAD_LUMINI__) return;
  window.__KAD_LUMINI__ = true;

  var DOC_KEY = 'kad-ui:lumini-craciun';
  var LS_KEY = 'kadLuminiOn';
  var COLORS = ['#ff2a2a', '#ffd21f', '#22e05a', '#2f8bff', '#ff3dd8', '#ff8a1c', '#00e5ff'];
  var STEP = 44;          /* distanța între beculețe (px) */
  var SAG = 12;           /* cât de mult atârnă firul între cârlige */
  var on = false, resizeT = null;

  function readCache(){ try { return localStorage.getItem(LS_KEY) === '1'; } catch (_) { return false; } }
  function writeCache(v){ try { localStorage.setItem(LS_KEY, v ? '1' : '0'); } catch (_) {} }

  function injectCss(){
    if (document.getElementById('kadLuminiCss')) return;
    var css = ''
      + '#kadLumini{position:fixed;left:0;top:0;width:100%;height:34px;pointer-events:none;z-index:2147483000;overflow:visible}'
      + '#kadLumini svg{position:absolute;left:0;top:0;overflow:visible}'
      + '#kadLumini .klb{position:absolute;width:10px;height:15px;margin-left:-5px;border-radius:50% 50% 48% 48%/62% 62% 38% 38%;'
      + 'background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--c) 40%,var(--c) 100%);'
      + 'box-shadow:0 0 6px 2px var(--c),0 0 16px 5px var(--c);transform-origin:50% -4px;transform:rotate(var(--r));'
      + 'animation:klTw var(--d) ease-in-out var(--dl) infinite alternate}'
      + '#kadLumini .klb::before{content:"";position:absolute;left:2px;top:-4px;width:6px;height:5px;border-radius:1px;background:#2b3a2b;box-shadow:inset 0 -1px 0 rgba(255,255,255,.25)}'
      + '@keyframes klTw{0%{opacity:1;filter:brightness(1.3) saturate(1.2)}45%{opacity:.95}100%{opacity:.28;filter:brightness(.55);box-shadow:0 0 2px 0 var(--c)}}'
      + '#kadLumini.chase .klb{animation-name:klCh}'
      + '@keyframes klCh{0%,100%{opacity:.25;filter:brightness(.55);box-shadow:0 0 2px 0 var(--c)}50%{opacity:1;filter:brightness(1.35);box-shadow:0 0 7px 3px var(--c),0 0 18px 6px var(--c)}}'
      + '@media print{#kadLumini{display:none!important}}'
      + '@media (max-width:760px){#kadLumini{display:none!important}}'
      + '@media (prefers-reduced-motion:reduce){#kadLumini .klb{animation:none!important}}';
    var st = document.createElement('style');
    st.id = 'kadLuminiCss';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function build(){
    remove();
    if (!document.body) return;
    injectCss();
    var W = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    var n = Math.ceil(W / STEP) + 1;
    var host = document.createElement('div');
    host.id = 'kadLumini';
    host.setAttribute('aria-hidden', 'true');
    /* firul: arcuri între cârlige */
    var d = 'M -6 2';
    for (var i = 0; i < n; i++) {
      var x0 = i * STEP - 6, x1 = x0 + STEP;
      d += ' Q ' + (x0 + STEP / 2) + ' ' + (2 + SAG * 2) + ' ' + x1 + ' 2';
    }
    host.innerHTML = '<svg width="' + (W + 12) + '" height="34" viewBox="0 0 ' + (W + 12) + ' 34">'
      + '<path d="' + d + '" fill="none" stroke="#1f3b22" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="' + d + '" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".8" transform="translate(0,-.6)"/>'
      + '</svg>';
    for (var k = 0; k < n; k++) {
      var b = document.createElement('i');
      b.className = 'klb';
      var cx = k * STEP - 6 + STEP / 2;            /* punctul cel mai de jos al arcului */
      b.style.left = cx + 'px';
      b.style.top = (2 + SAG) + 'px';
      b.style.setProperty('--c', COLORS[k % COLORS.length]);
      b.style.setProperty('--r', (k % 2 ? 7 : -7) + 'deg');
      b.style.setProperty('--d', (0.9 + Math.random() * 1.6).toFixed(2) + 's');
      b.style.setProperty('--dl', (-Math.random() * 3).toFixed(2) + 's');
      host.appendChild(b);
    }
    document.body.appendChild(host);
    startModes(host);
  }

  /* ca la brad: alternează sclipire aleatorie cu „fugărire” pe rând */
  var modeT = null;
  function startModes(host){
    clearInterval(modeT);
    var bulbs = host.querySelectorAll('.klb');
    modeT = setInterval(function(){
      if (!document.getElementById('kadLumini')) { clearInterval(modeT); return; }
      var chase = !host.classList.contains('chase');
      host.classList.toggle('chase', chase);
      for (var i = 0; i < bulbs.length; i++) {
        if (chase) { bulbs[i].style.setProperty('--d', '1.4s'); bulbs[i].style.setProperty('--dl', (-(i % 7) * 0.2).toFixed(2) + 's'); }
        else { bulbs[i].style.setProperty('--d', (0.9 + Math.random() * 1.6).toFixed(2) + 's'); bulbs[i].style.setProperty('--dl', (-Math.random() * 3).toFixed(2) + 's'); }
      }
    }, 12000);
  }

  function remove(){
    clearInterval(modeT);
    var el = document.getElementById('kadLumini');
    if (el) el.remove();
  }

  function apply(v){
    on = !!v;
    if (on) { if (document.body) build(); else document.addEventListener('DOMContentLoaded', build, { once:true }); }
    else remove();
  }

  async function fetchState(){
    try {
      var client = window.createRfSupabaseClient ? window.createRfSupabaseClient() : null;
      if (!client) return;
      var ses = await client.auth.getSession();
      if (!ses || !ses.data || !ses.data.session) return;
      var r = await client.from('rf_documents').select('content,data,updated_at').eq('doc_key', DOC_KEY).order('updated_at', { ascending:false }).limit(1);
      if (r.error) return;
      var row = Array.isArray(r.data) && r.data[0];
      var c = row && (row.content || row.data);
      var v = !!(c && c.enabled === true);
      writeCache(v);
      if (v !== on) apply(v);
    } catch (_) {}
  }

  window.KADLumini = {
    docKey: DOC_KEY,
    set: function(v){ writeCache(!!v); apply(!!v); },
    isOn: function(){ return on; },
    refresh: fetchState
  };

  apply(readCache());
  window.addEventListener('resize', function(){ if (!on) return; clearTimeout(resizeT); resizeT = setTimeout(build, 250); });
  window.addEventListener('storage', function(e){ if (e.key === LS_KEY) apply(e.newValue === '1'); });
  setTimeout(fetchState, 1500);
  setInterval(fetchState, 5 * 60 * 1000);
})();
