(function(){
  const MOBILE_WIDTH = 900;
  const CSS_HREF = './mobile-erp.css?v=20261206s';

  function isMobileViewport(){
    return window.innerWidth <= MOBILE_WIDTH || (window.matchMedia && window.matchMedia('(pointer:coarse) and (max-width: 1024px)').matches);
  }

  function updateViewportVars(){
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty('--rf-vh', `${h * 0.01}px`);
  }

  function ensureMobileCssLoaded(){
    if(document.querySelector('link[href*="mobile-erp.css"]')) return;
    const head = document.head || document.getElementsByTagName('head')[0];
    if(!head) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = CSS_HREF;
    link.setAttribute('data-rf-mobile-css', '1');
    head.appendChild(link);
  }

  function scrollContainersSelector(){
    return '.rf-mobile-table-scroll,.table-wrap,.tableWrap,.tablewrap,.table-scroll,.tableScroll,.sumWrap,.summaryWrap,.sideTableWrap,.matrix-wrap,.ranking-wrap,.mini-table,.table-panel,.table-shell,.table-card,.sideTable,.excel-scroll,.data-scroll,.grid-scroll,.list-scroll';
  }

  function ignoredTable(table){
    return !table || table.closest('#kadNavShellRoot,.kad-shell,.modal,.modalBody,.modal-body,.pm-modal,.pm-modal-body,.modal-content,script,template');
  }

  function inScrollContainer(table){
    return !!table.closest(scrollContainersSelector());
  }

  function wrapFreeTables(){
    if(!document.body || !document.body.classList.contains('rf-mobile')) return;
    document.querySelectorAll('table').forEach((table) => {
      if(ignoredTable(table) || inScrollContainer(table) || table.closest('.rf-mobile-table-scroll')) return;
      const parent = table.parentElement;
      if(!parent) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'rf-mobile-table-scroll';
      parent.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function prepareTables(){
    if(!document.body || !document.body.classList.contains('rf-mobile')) return;
    document.querySelectorAll(scrollContainersSelector()).forEach((el) => {
      el.classList.add('rf-mobile-table-scroll');
    });
    document.querySelectorAll('.table-fit').forEach((el) => {
      el.style.transform = 'none';
      el.style.transformOrigin = 'top left';
    });
    document.querySelectorAll('table').forEach((table) => {
      if(ignoredTable(table)) return;
      table.classList.add('rf-mobile-wide-table');
    });
  }

  function neutralizeStickyInsideScroll(){
    if(!document.body || !document.body.classList.contains('rf-mobile')) return;
    document.querySelectorAll(scrollContainersSelector()).forEach((root) => {
      root.querySelectorAll('*').forEach((el) => {
        try{
          const cs = window.getComputedStyle(el);
          /* coloanele fixate la stânga (reper etc.) rămân fixe și pe telefon; doar lipirile pe verticală se neutralizează */
          if(cs.position === 'sticky' && !el.hasAttribute('data-rf-mobile-sticky') && (cs.left === 'auto' || cs.left === '')){
            el.setAttribute('data-rf-mobile-sticky', '1');
          }
        }catch(_err){}
      });
    });
  }

  const PHONE_WIDTH = 760;
  /* doar pe telefon: ecran tactil și ecran mic (nu pe calculator, nici când fereastra e îngustată) */
  function isPhone(){
    const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    const sw = (window.screen && Math.min(window.screen.width, window.screen.height)) || window.innerWidth;
    return !!coarse && sw <= PHONE_WIDTH;
  }
  function svg(d){ return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  function ensurePhoneBar(){
    let bar = document.getElementById('rfPhoneBar');
    if(!document.body.classList.contains('rf-phone') || document.body.classList.contains('rf-no-phonebar')){ if(bar) bar.remove(); return; }
    if(bar) return;
    const isHome = /(^|\/)(index\.html)?$/.test(location.pathname);
    bar = document.createElement('nav');
    bar.id = 'rfPhoneBar';
    bar.className = 'noPrint';
    bar.setAttribute('aria-label', 'Navigare telefon');
    bar.innerHTML =
      '<a href="./index.html" class="' + (isHome ? 'on' : '') + '">' + svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>') + '<span>Acasă</span></a>' +
      '<button type="button" data-act="back">' + svg('<path d="M15 6l-6 6 6 6"/>') + '<span>Înapoi</span></button>' +
      '<button type="button" data-act="fav">' + svg('<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.8 6.5 20.4l1-6.3L3 9.7l6.2-.9z"/>') + '<span>Favorite</span></button>' +
      '<button type="button" data-act="menu">' + svg('<path d="M4 6h16M4 12h16M4 18h16"/>') + '<span>Meniu</span></button>';
    bar.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-act]'); if(!b) return;
      const act = b.getAttribute('data-act');
      if(act === 'back'){ if(history.length > 1) history.back(); else location.href = './index.html'; }
      else if(act === 'fav'){ const f = document.querySelector('.kad-global-fav-bar'); if(f){ f.classList.toggle('rf-phone-fav-open'); f.scrollIntoView({ block:'start', behavior:'smooth' }); } else location.href = './index.html'; }
      else if(act === 'menu'){ const sensor = document.querySelector('#kadNavShellRoot .kad-shell-edge-sensor'); if(sensor) sensor.click(); else location.href = './index.html'; }
    });
    document.body.appendChild(bar);
  }

  /* pe telefon pagina se derulează ca o aplicație: casetele cu înălțime fixă (tabele cu scroll intern) cresc la conținut,
     barele lipite sus se derulează odată cu pagina (în modul culcat nu mai blochează ecranul) */
  function imp(el, prop, val){ try{ el.style.setProperty(prop, val, 'important'); }catch(_e){} }
  function phoneFlow(){
    if(!document.body || !document.body.classList.contains('rf-phone')) return;
    const vh = window.innerHeight || 600;
    /* pagina întreagă se derulează (unele pagini sunt blocate pe înălțimea ecranului cu derulare doar în tabel) */
    [document.documentElement, document.body].forEach((el) => { imp(el,'height','auto'); imp(el,'min-height','100%'); imp(el,'max-height','none'); imp(el,'overflow-y','auto'); });
    document.querySelectorAll('div,section,main,header,nav,aside,form,article,ul').forEach((el) => {
      if(el.id === 'rfPhoneBar' || el.closest('#rfPhoneBar,#kadNavShellRoot,dialog,.modal,.pm-modal,[role="dialog"],.kad-global-fav-bar')) return;
      let cs; try{ cs = window.getComputedStyle(el); }catch(_e){ return; }
      if(cs.display === 'none') return;
      const oy = cs.overflowY;
      const fixedH = el.clientHeight > 0 && Math.abs(el.clientHeight - vh) < 4;
      const tall = el.clientHeight > 150 && el.scrollHeight > el.clientHeight + 20;
      const scroller = (oy === 'auto' || oy === 'scroll');
      const clipped = (oy === 'hidden' || oy === 'clip') && (tall || fixedH) && /^(DIV|SECTION|MAIN|ARTICLE|FORM)$/.test(el.tagName);
      if(scroller || clipped || (fixedH && el.tagName !== 'NAV')){
        el.setAttribute('data-rf-phone-flow', '1');
        imp(el,'height','auto'); imp(el,'max-height','none'); imp(el,'min-height','0'); imp(el,'flex-basis','auto'); imp(el,'flex-shrink','0');
        imp(el,'overflow-y','visible');
        if(el.querySelector('table')) imp(el,'overflow-x','auto');
      }
      if((cs.position === 'sticky' || cs.position === 'fixed') && cs.bottom === 'auto' && !el.closest('table')){
        const r = el.getBoundingClientRect();
        /* doar barele late lipite sus (antete); ferestrele și meniurile plutitoare rămân cum sunt */
        if(r.height > 0 && r.height < vh * 0.7 && r.width > window.innerWidth * 0.6 && r.top < 140 && cs.position === 'sticky'){ el.setAttribute('data-rf-phone-static','1'); imp(el,'position','relative'); imp(el,'top','auto'); }
      }
    });
    /* tabelele mari strânse pe lățimea ecranului devin late (se glisează cu degetul) ca textul să rămână lizibil */
    document.querySelectorAll('table').forEach((t) => {
      if(t.closest('#kadNavShellRoot,dialog,.modal,#rfPhoneBar')) return;
      const row = t.rows && (t.tHead && t.tHead.rows.length ? t.tHead.rows[t.tHead.rows.length-1] : t.rows[0]);
      if(!row) return;
      let cols = 0; [...row.cells].forEach((c) => { cols += c.colSpan || 1; });
      if(cols >= 6 && t.offsetWidth < cols * 80){ imp(t,'min-width', (cols * 92) + 'px'); imp(t,'width','auto'); const p = t.parentElement; if(p) imp(p,'overflow-x','auto'); }
    });
  }

  function applyMobileClass(){
    if(!document.body) return;
    ensureMobileCssLoaded();
    document.body.classList.toggle('rf-mobile', isMobileViewport());
    document.body.classList.toggle('rf-phone', isMobileViewport() && isPhone());
    ensurePhoneBar();
    phoneFlow();
    updateViewportVars();
    wrapFreeTables();
    prepareTables();
    neutralizeStickyInsideScroll();
    try{
      window.dispatchEvent(new CustomEvent('rf:mobile-layout', { detail:{ mobile:isMobileViewport() } }));
    }catch(_err){}
  }

  function scrollFocusedFieldIntoView(target){
    if(!target || !document.body || !document.body.classList.contains('rf-mobile')) return;
    if(!/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    window.setTimeout(() => {
      try{ target.scrollIntoView({ block:'center', inline:'nearest', behavior:'smooth' }); }
      catch(_err){ try{ target.scrollIntoView(); }catch(_err2){} }
    }, 180);
  }

  window.addEventListener('resize', applyMobileClass, { passive:true });
  window.addEventListener('orientationchange', applyMobileClass, { passive:true });
  window.addEventListener('pageshow', applyMobileClass, { passive:true });
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', updateViewportVars, { passive:true });
    window.visualViewport.addEventListener('scroll', updateViewportVars, { passive:true });
  }
  document.addEventListener('focusin', (event) => scrollFocusedFieldIntoView(event.target), true);

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', applyMobileClass, { once:true });
  }else{
    applyMobileClass();
  }
  window.setTimeout(applyMobileClass, 400);
  window.setTimeout(applyMobileClass, 1200);
  window.setInterval(phoneFlow, 2500);
})();
