/* Date în format românesc (zz.ll.aaaa) indiferent de limba browserului.
   Câmpurile <input type="date"> rămân în pagină (codul paginii le citește ca până acum), dar sunt ascunse;
   lângă fiecare apare un câmp text zz.ll.aaaa + buton de calendar care deschide calendarul nativ. */
(function(){
  'use strict';
  if(window.__rfDateRo)return;window.__rfDateRo=true;
  const desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  const toRo=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?m[3]+'.'+m[2]+'.'+m[1]:'';};
  function toIso(t){t=String(t||'').trim();if(!t)return '';const m=/^(\d{1,2})[.\/\-\s](\d{1,2})[.\/\-\s](\d{2}|\d{4})$/.exec(t)||/^(\d{2})(\d{2})(\d{4})$/.exec(t);if(!m)return null;
    let [_,d,mo,y]=m;if(y.length===2)y='20'+y;d=+d;mo=+mo;const dt=new Date(+y,mo-1,d);if(dt.getFullYear()!==+y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');}
  const css=document.createElement('style');css.textContent=
    '.rfd{display:inline-flex;align-items:center;gap:2px;position:relative;vertical-align:middle;max-width:100%}'+
    '.rfd>input.rfd-t{width:6.4em;min-width:0;font:inherit;color:inherit;text-align:inherit}'+
    '.rfd>input.rfd-t.bad{outline:2px solid #c00}'+
    '.rfd>button.rfd-b{border:0;background:transparent;cursor:pointer;padding:0 1px;font-size:.8em;line-height:1;min-height:0;min-width:0;box-shadow:none}'+
    '.rfd>input[type=date]{position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none;border:0;padding:0;margin:0}'+
    '@media print{.rfd>button.rfd-b{display:none}}';
  document.head.appendChild(css);
  function enhance(inp){
    if(inp.__rfd||inp.closest('.rfd'))return;inp.__rfd=true;
    const w=document.createElement('span');w.className='rfd';
    const t=document.createElement('input');t.type='text';t.className='rfd-t '+(inp.className||'');t.placeholder='zz.ll.aaaa';t.inputMode='numeric';t.autocomplete='off';
    if(inp.id)t.setAttribute('aria-label',(inp.labels&&inp.labels[0]&&inp.labels[0].textContent||'Data').trim());
    t.readOnly=inp.readOnly;t.disabled=inp.disabled;if(inp.getAttribute('style'))t.setAttribute('style',inp.getAttribute('style'));
    const b=document.createElement('button');b.type='button';b.className='rfd-b';b.textContent='📅';b.title='Alege din calendar';b.tabIndex=-1;b.disabled=inp.disabled||inp.readOnly;
    inp.parentNode.insertBefore(w,inp);w.appendChild(t);w.appendChild(b);w.appendChild(inp);
    const sync=()=>{t.value=toRo(desc.get.call(inp));t.classList.remove('bad');};
    Object.defineProperty(inp,'value',{configurable:true,get(){return desc.get.call(this);},set(v){desc.set.call(this,v);sync();}});
    sync();
    const commit=()=>{const iso=toIso(t.value);if(iso===null){t.classList.add('bad');return;}t.classList.remove('bad');
      if(iso!==desc.get.call(inp)){desc.set.call(inp,iso);inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));}t.value=toRo(iso);};
    t.addEventListener('change',commit);
    t.addEventListener('keydown',e=>{if(e.key==='Enter'){commit();}});
    inp.addEventListener('change',sync);inp.addEventListener('input',sync);
    b.addEventListener('click',()=>{try{inp.style.pointerEvents='auto';inp.showPicker();}catch(_){inp.focus();}finally{setTimeout(()=>inp.style.pointerEvents='',0);}});
    new MutationObserver(()=>{t.readOnly=inp.readOnly;t.disabled=inp.disabled;b.disabled=inp.disabled||inp.readOnly;}).observe(inp,{attributes:true,attributeFilter:['readonly','disabled']});
  }
  const scan=root=>{(root.querySelectorAll?root:document).querySelectorAll('input[type=date]').forEach(enhance);if(root.matches&&root.matches('input[type=date]'))enhance(root);};
  const start=()=>{scan(document);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n);}))).observe(document.body,{childList:true,subtree:true});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
