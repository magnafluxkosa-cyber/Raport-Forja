/* Mentenanță utilaje — registru utilaje, avarii (legate de Probleme raportate), preventiv, fișa utilajului, analize. */
(function(){
  'use strict';
  const PAGE_KEY='mentenanta-utilaje';
  const REG_KEY='mentenanta-utilaje:registru';
  const AV_PREFIX='mentenanta-utilaje:avarii:';
  const PV_KEY='mentenanta-utilaje:preventiv';
  const PR_PREFIX='probleme-raportate:';
  const OLD_PV_KEY='mentenanta-preventiva';
  /* Opririle raportate înainte de pornirea foii intră ca „Istoric”, nu ca avarii deschise. */
  const GO_LIVE='2026-12-08';
  const STATUSES=['Raportată','Preluată','În lucru','Așteaptă piese','Rezolvată','Confirmată','Istoric'];
  const OPEN=new Set(['Raportată','Preluată','În lucru','Așteaptă piese']);
  const DEPTS=['Mecanic','Electric','Sculărie','Producție','Tehnologia procesului','Aprovizionare','Calitate','Altul'];
  const MAINT_DEPTS=new Set(['Mecanic','Electric','']);
  const CATS=['Mecanic','Electric / automatizare','Hidraulic','Pneumatic','Inducție / generator','Sculă (matriță, stanță)','Ungere','Altul'];
  const CAUSES=['Uzură normală','Lipsă / defect ungere','Montaj / reglaj greșit','Operare greșită','Piesă de schimb defectă','Suprasarcină','Murdărie / contaminare','Defect electric (senzor, cablu, contact)','Scurgeri (ulei, apă, aer)','Lipsă material / aprovizionare','Necunoscută','Altă cauză'];
  const LUNI=['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];
  const SEED=window.__MENTENANTA_UTILAJE_SEED__||{registru:[],preventiv:[]};

  const $=id=>document.getElementById(id);
  const S={sb:null,user:null,email:'',role:'viewer',canEdit:false,year:String(new Date().getFullYear()),
    reg:[],regDoc:null,av:new Map(),avRows:[],pr:[],shifts:new Map(),pv:{plan:[],realizari:[]},pvLoaded:false,oldPvMerged:false,unknown:new Map(),tab:'avarii'};

  /* ---------- utilitare ---------- */
  const norm=v=>String(v??'').trim();
  const plain=v=>norm(v).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const nkey=v=>plain(v).toUpperCase().replace(/,/g,'.').replace(/[^A-Z0-9.]/g,'');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:0;};
  const fmt=n=>Math.round(n).toLocaleString('ro-RO');
  const fmt1=n=>(Math.round(n*10)/10).toLocaleString('ro-RO');
  const todayIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const nowIso=()=>new Date().toISOString();
  const uid=()=>(crypto&&crypto.randomUUID)?crypto.randomUUID():('id'+Date.now()+Math.random().toString(16).slice(2));
  function toIso(v){const s=norm(v);let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return s.slice(0,10);m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return '';}
  const roDate=iso=>{const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'.'+m[2]+'.'+m[1]:'';};
  const addDays=(iso,n)=>{const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};
  const daysBetween=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000);
  const pick=(o,names)=>{for(const n of names){if(o&&o[n]!=null&&o[n]!=='')return o[n];}return '';};
  const stCls=s=>'st-'+plain(s).replace(/[^a-z]/g,'').replace(/^./,c=>c.toUpperCase()).replace('inlucru','InLucru').replace('asteaptapiese','AsteaptaPiese');
  function statusPill(s){const map={'Raportată':'Raportata','Preluată':'Preluata','În lucru':'InLucru','Așteaptă piese':'AsteaptaPiese','Rezolvată':'Rezolvata','Confirmată':'Confirmata','Istoric':'Istoric'};return '<span class="pill st-'+(map[s]||'Istoric')+'">'+esc(s)+'</span>';}
  function setMsg(id,t,type){const e=$(id);if(e){e.textContent=t||'';e.className='msg '+(type||'');}}
  function opts(sel,list,val,first){const e=typeof sel==='string'?$(sel):sel;if(!e)return;e.innerHTML=(first!=null?'<option value="">'+esc(first)+'</option>':'')+list.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return '<option value="'+esc(v)+'">'+esc(l)+'</option>';}).join('');if(val!=null)e.value=val;}

  /* ---------- cloud ---------- */
  async function readDoc(key){const {data,error}=await S.sb.from('rf_documents').select('doc_key,content,data,updated_at').eq('doc_key',key).maybeSingle();if(error)throw error;return data?(data.content||data.data||null):null;}
  async function writeDoc(key,payload){const {error}=await S.sb.from('rf_documents').upsert({doc_key:key,content:payload,data:payload,updated_at:nowIso()},{onConflict:'doc_key'});if(error)throw error;}

  /* ---------- registru ---------- */
  const lines=()=>S.reg.filter(r=>!r.parentId);
  const kids=id=>S.reg.filter(r=>r.parentId===id);
  const regById=id=>S.reg.find(r=>r.id===id)||null;
  function eqLabel(id){const r=regById(id);return r?(r.nume+(r.cod&&r.cod!==r.nume?' ('+r.cod+')':'')):'';}
  function lineName(id){const r=regById(id);return r?r.nume:'';}
  function lineIdFor(raw){
    const k=nkey(raw);if(!k)return '';
    for(const l of lines()){if(nkey(l.nume)===k||(l.aliases||[]).some(a=>nkey(a)===k))return l.id;}
    for(const e of S.reg.filter(r=>r.parentId)){if((e.aliases||[]).some(a=>nkey(a)===k)||nkey(e.cod)===k)return e.parentId;}
    return '';
  }
  function eqIdFor(raw){const k=nkey(raw);if(!k)return '';const e=S.reg.find(r=>r.parentId&&(nkey(r.cod)===k||(r.aliases||[]).some(a=>nkey(a)===k)));return e?e.id:'';}
  /* subansamblul sugerat din text: cuvinte-cheie din denumirile alternative ale utilajelor liniei */
  function suggestEq(lineId,text){
    const t=' '+plain(text).toUpperCase().replace(/[^A-Z0-9]+/g,' ')+' ';if(!lineId||!t.trim())return '';
    let best='',bestLen=0;
    for(const e of kids(lineId)){for(const a of (e.aliases||[])){const w=' '+plain(a).toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim()+' ';if(w.trim().length>=3&&t.includes(w)&&w.length>bestLen){best=e.id;bestLen=w.length;}}}
    if(!best&&/ BERBEC| PANA| PENE| PRESETUPA| PRESATUPA| FRANA| CIOCAN/.test(t)){const c=kids(lineId).find(e=>(e.aliases||[]).includes('CIOCAN'));if(c)best=c.id;}
    if(!best&&/ GENERATOR| INDUCTOR| INCALZIRE| CONDENS/.test(t)){const c=kids(lineId).find(e=>(e.aliases||[]).includes('GENERATOR'));if(c)best=c.id;}
    return best;
  }
  function suggestCat(dept,text){
    const t=' '+plain(text)+' ';
    if(/matrit|stant|scula|portmatr|placa de taiere|poansom/.test(t))return 'Sculă (matriță, stanță)';
    if(/generator|inductor|incalzire|condens/.test(t))return 'Inducție / generator';
    if(/hidraul|ulei|furtun|presetup|presatup|pompa/.test(t))return 'Hidraulic';
    if(/pneumat| aer |compresor/.test(t))return 'Pneumatic';
    if(/ungere|unsoare|vaselin|gresare/.test(t))return 'Ungere';
    if(/senzor|electric|sigurant|motor|cablu|contactor|automat|plc|releu/.test(t)||dept==='Electric')return 'Electric / automatizare';
    if(dept==='Mecanic')return 'Mecanic';
    if(dept==='Sculărie')return 'Sculă (matriță, stanță)';
    return '';
  }
  function canonDept(v){const p=plain(v);if(!p)return '';if(p.startsWith('mecan'))return 'Mecanic';if(p.startsWith('electr'))return 'Electric';if(p.startsWith('scul'))return 'Sculărie';if(p.startsWith('produc'))return 'Producție';if(p.startsWith('tehnolog'))return 'Tehnologia procesului';if(p.startsWith('aprov'))return 'Aprovizionare';if(p.startsWith('calit'))return 'Calitate';return norm(v);}

  /* ---------- probleme raportate -> evenimente ---------- */
  async function loadProbleme(){
    S.pr=[];S.shifts=new Map();S.unknown=new Map();
    let doc=null;try{doc=await readDoc(PR_PREFIX+S.year);}catch(e){console.warn(e);}
    const rows=Array.isArray(doc&&doc.rows)?doc.rows:[];
    const seen=new Set();
    rows.forEach(x=>{
      if(!x||typeof x!=='object')return;
      const iso=toIso(pick(x,['data','DATA']));if(!iso)return;
      const raw=norm(pick(x,['utilaj','UTILAJ']));const lineId=lineIdFor(raw);
      const sch=norm(pick(x,['schimb','schimbul','SCHIMBUL']));
      if(raw&&!lineId)S.unknown.set(raw,(S.unknown.get(raw)||0)+1);
      if(lineId){const sk=iso+'|'+lineId;const set=S.shifts.get(sk)||new Set();set.add(sch||'1');S.shifts.set(sk,set);}
      const plan=plain(pick(x,['planificat','Planificat (DA/NU)']));
      const op=norm(pick(x,['denumire_operatiune','operatiune','Denumire operațiune']));
      if(!(plan==='nu'||(!plan&&/neplanific/i.test(op))))return;
      const min=num(pick(x,['timp_minute_pierdute','timp_minute','Timp Minute Pierdute']));
      const obs=norm(pick(x,['observatii','Observații']));
      const dept=canonDept(pick(x,['departament','Departament']));
      const key='pr|'+iso+'|'+nkey(raw)+'|'+sch+'|'+min+'|'+plain(obs).replace(/\s+/g,' ').slice(0,80)+'|'+plain(op).slice(0,20);
      if(seen.has(key))return;seen.add(key);
      S.pr.push({srcKey:key,data:iso,schimb:sch,utilajRaw:raw,linieId:lineId,reper:norm(pick(x,['reper','REPER'])),minuteOprire:min,problema:obs||op,departament:dept,operatiune:op});
    });
  }
  async function loadAvarii(){
    S.av=new Map();
    let doc=null;try{doc=await readDoc(AV_PREFIX+S.year);}catch(e){console.warn(e);}
    (Array.isArray(doc&&doc.rows)?doc.rows:[]).forEach(r=>{if(r&&r.id)S.av.set(r.id,r);});
  }
  function buildRows(){
    const bySrc=new Map();S.av.forEach(r=>{if(r.srcKey)bySrc.set(r.srcKey,r);});
    const out=[];
    S.pr.forEach(e=>{
      const st=bySrc.get(e.srcKey);
      if(st){out.push(Object.assign({},st,{_pr:e}));return;}
      const utilajId=suggestEq(e.linieId,e.problema);
      out.push({id:'v:'+e.srcKey,virtual:true,src:'pr',srcKey:e.srcKey,nr:'',data:e.data,schimb:e.schimb,linieId:e.linieId,utilajId,utilajRaw:e.utilajRaw,reper:e.reper,minuteOprire:e.minuteOprire,departament:e.departament,problema:e.problema,
        categorie:'',categorieSug:suggestCat(e.departament,e.problema),cauza:'',actiune:'',piese:'',tehnicieni:'',start:'',stop:'',status:e.data<GO_LIVE?'Istoric':'Raportată',_pr:e});
    });
    S.av.forEach(r=>{if(!r.srcKey||!S.pr.some(e=>e.srcKey===r.srcKey))out.push(Object.assign({},r));});
    out.sort((a,b)=>String(b.data).localeCompare(String(a.data))||String(b.schimb).localeCompare(String(a.schimb)));
    markRecurrent(out);
    S.avRows=out;
  }
  /* recurent: același utilaj (sau linie + aceeași categorie) de 3+ ori în 30 de zile */
  function recKey(r){const cat=r.categorie||r.categorieSug||'';if(r.utilajId)return r.utilajId+'|'+cat;if(r.linieId&&cat)return r.linieId+'|'+cat;return '';}
  function markRecurrent(rows){
    const groups=new Map();
    rows.forEach(r=>{r.recurent=false;if(!isMaint(r))return;const k=recKey(r);if(!k)return;(groups.get(k)||groups.set(k,[]).get(k)).push(r);});
    groups.forEach(list=>{list.sort((a,b)=>a.data.localeCompare(b.data));for(let i=0;i<list.length;i++){let c=0;for(let j=i;j>=0&&daysBetween(list[j].data,list[i].data)<=30;j--)c++;if(c>=3){for(let j=i;j>=0&&daysBetween(list[j].data,list[i].data)<=30;j--)list[j].recurent=true;}}});
  }
  const isMaint=r=>MAINT_DEPTS.has(r.departament||'');

  /* ---------- preventiv ---------- */
  async function loadPreventiv(){
    let doc=null;try{doc=await readDoc(PV_KEY);}catch(e){console.warn(e);}
    if(doc&&Array.isArray(doc.plan)){S.pv={plan:doc.plan,realizari:Array.isArray(doc.realizari)?doc.realizari:[]};}
    else S.pv={plan:JSON.parse(JSON.stringify(SEED.preventiv||[])),realizari:[]};
    S.pvLoaded=true;
  }
  async function mergeOldPreventiv(silent){
    /* datele de realizare din foaia veche Mentenanță preventivă (doar citire) */
    try{
      const doc=await readDoc(OLD_PV_KEY);const added=doc&&doc.store&&Array.isArray(doc.store.added)?doc.store.added:[];
      const elec=Array.isArray(doc&&doc.electricRows)?doc.electricRows:[];
      let n=0;
      const apply=(eq,act,date)=>{const d=toIso(date);if(!d)return;const id=eqIdFor(eq);const a=plain(act);
        S.pv.plan.forEach(p=>{if(plain(p.activitate)===a&&(p.utilajId===id||(!id&&plain(eqLabel(p.utilajId)).includes(plain(eq))))&&(!p.ultimaData||d>p.ultimaData)){p.ultimaData=d;n++;}});};
      added.forEach(x=>{if(x&&x.completed&&x.completedDate)apply(x.echipament,x.activitate,x.completedDate);});
      elec.forEach(x=>{if(x&&x.data)apply(x.echipament,x.activitate,x.data);});
      S.oldPvMerged=true;
      if(!silent)setMsg('pvNote',n?('Am preluat '+n+' date de realizare din Mentenanță preventivă. Apasă Salvează pe o activitate sau marchează o realizare ca să rămână în foaia nouă.'):'Nu există realizări mai noi în Mentenanță preventivă.','ok');
      return n;
    }catch(e){console.warn(e);if(!silent)setMsg('pvNote','Nu am putut citi Mentenanță preventivă.','err');return 0;}
  }
  function pvState(p){if(!p.ultimaData)return {st:'FaraData',next:''};const next=addDays(p.ultimaData,Math.max(1,num(p.intervalZile)||30));const d=daysBetween(todayIso(),next);return {st:d<0?'Restant':d<=7?'Curand':'OK',next,late:-d};}
  const PV_LABEL={Restant:'Restant',Curand:'Scadent curând',OK:'În termen',FaraData:'Fără dată'};
  async function savePreventiv(){await writeDoc(PV_KEY,{app:'MENTENANTA_UTILAJE_PREVENTIV',version:1,updated_at:nowIso(),updated_by:S.email,plan:S.pv.plan,realizari:S.pv.realizari.slice(-5000)});}

  /* ---------- RENDER: avarii ---------- */
  function fillFilters(){
    const months=[['','Tot anul']].concat(LUNI.map((l,i)=>[String(i+1).padStart(2,'0'),l]));
    ['avMonth','anMonth'].forEach(id=>{const v=$(id).value;opts(id,months,v||'');});
    const ls=lines().map(l=>[l.id,l.nume]);
    ['avLine','pvLine','fsLine'].forEach(id=>{const v=$(id).value;opts(id,ls,v,'Toate liniile');});
    opts('avStatus',[['open','Deschise (de rezolvat)'],['all','Toate']].concat(STATUSES.map(s=>[s,s])),$('avStatus').value||'all');
    opts('avDept',[['maint','Mentenanță (Mecanic + Electric + nespecificat)'],['all','Toate departamentele']].concat(DEPTS.map(d=>[d,d])),$('avDept').value||'maint');
    opts('anDept',[['maint','Mentenanță (Mecanic + Electric + nespecificat)'],['all','Toate departamentele']].concat(DEPTS.map(d=>[d,d])),$('anDept').value||'maint');
    fillEqSelect('pvEq',$('pvLine').value,true);fillEqSelect('fsEq',$('fsLine').value,true);
  }
  function fillEqSelect(id,lineId,all){const v=$(id).value;const list=(lineId?kids(lineId):S.reg.filter(r=>r.parentId)).map(e=>[e.id,(lineId?'':lineName(e.parentId)+' · ')+e.nume]);opts(id,list,list.some(x=>x[0]===v)?v:'',all?'Toate utilajele':'—');}
  function deptMatch(r,f){if(f==='all')return true;if(f==='maint')return isMaint(r);return (r.departament||'')===f;}
  function filteredAv(){
    const m=$('avMonth').value,l=$('avLine').value,st=$('avStatus').value,d=$('avDept').value,q=plain($('avSearch').value),rec=$('avOnlyRec').checked;
    return S.avRows.filter(r=>(!m||r.data.slice(5,7)===m)&&(!l||r.linieId===l)&&(st==='all'||(st==='open'?OPEN.has(r.status):r.status===st))&&deptMatch(r,d)&&(!rec||r.recurent)&&
      (!q||plain([r.problema,r.reper,r.actiune,r.piese,r.tehnicieni,r.utilajRaw,eqLabel(r.utilajId),r.componenta,r.nr].join(' ')).includes(q)));
  }
  function renderAvarii(){
    const rows=filteredAv();
    const tb=$('avTable').tBodies[0];
    const LIM=600;
    tb.innerHTML=rows.slice(0,LIM).map(r=>{
      const cat=r.categorie?esc(r.categorie):(r.categorieSug?'<span class="sug" title="sugerat automat">'+esc(r.categorieSug)+'</span>':'');
      const eq=r.utilajId?(r.virtual?'<span class="sug" title="sugerat automat din text">'+esc(eqLabel(r.utilajId))+'</span>':esc(eqLabel(r.utilajId))):'';
      return '<tr class="click" data-id="'+esc(r.id)+'"><td class="b">'+esc(r.nr||(r.src==='pr'?'PR':''))+'</td><td>'+roDate(r.data)+'</td><td>'+esc(r.schimb)+'</td><td>'+esc(lineName(r.linieId)||r.utilajRaw)+'</td><td>'+eq+(r.componenta?'<div class="muted">'+esc(r.componenta)+'</div>':'')+'</td><td>'+esc(r.problema)+(r.actiune?'<div class="muted">✔ '+esc(r.actiune)+'</div>':'')+'</td><td class="num b">'+(r.minuteOprire?fmt(r.minuteOprire):'')+'</td><td>'+esc(r.departament||'—')+'</td><td>'+cat+'</td><td>'+esc(r.cauza)+'</td><td>'+statusPill(r.status)+(r.recurent?' <span class="pill rec" title="3+ avarii pe același utilaj în 30 de zile">recurent</span>':'')+'</td><td>'+esc(r.tehnicieni)+'</td></tr>';
    }).join('')||'<tr><td colspan="12" class="muted">Nu există avarii pentru filtrul ales.</td></tr>';
    $('avNote').textContent=rows.length>LIM?('Afișate primele '+LIM+' din '+rows.length+'. Restrânge filtrul.'):(rows.length+' înregistrări. Textul gri cursiv e sugerat automat până îl confirmă mecanicul.');
    const m=$('avMonth').value;const base=S.avRows.filter(r=>isMaint(r)&&(!m||r.data.slice(5,7)===m));
    const open=S.avRows.filter(r=>OPEN.has(r.status)).length;
    const min=base.reduce((s,r)=>s+num(r.minuteOprire),0);
    const rec=new Set(base.filter(r=>r.recurent).map(recKey)).size;
    const fixed=base.filter(r=>r.status==='Rezolvată'||r.status==='Confirmată');
    const rep=fixed.map(durMin).filter(x=>x>0);
    $('avKpis').innerHTML=kpi('Avarii deschise',open,'de preluat / în lucru',open?'var(--red)':'')+kpi('Avarii mentenanță',base.length,m?LUNI[+m-1]:'tot anul')+kpi('Minute oprire',fmt(min),'≈ '+fmt1(min/60)+' ore producție pierdute')+kpi('Probleme recurente',rec,'utilaje cu 3+ avarii / 30 zile',rec?'var(--violet)':'')+kpi('Timp mediu reparație',rep.length?fmt(rep.reduce((a,b)=>a+b,0)/rep.length)+' min':'—',rep.length+' reparații cu ore completate');
    const c=$('cntOpen');c.textContent=open;c.classList.toggle('hidden',!open);
  }
  const kpi=(k,v,h,color)=>'<div class="kpi"><div class="k">'+esc(k)+'</div><div class="v"'+(color?' style="color:'+color+'"':'')+'>'+esc(v)+'</div><div class="h">'+esc(h||'')+'</div></div>';
  function durMin(r){if(!r.start||!r.stop)return 0;const d=(new Date(r.stop)-new Date(r.start))/60000;return d>0&&d<7*1440?d:0;}

  /* ---------- modal avarie ---------- */
  let cur=null;
  function openAv(r){
    cur=r?JSON.parse(JSON.stringify(Object.assign({},r,{_pr:undefined}))):{id:'',virtual:true,src:'manual',data:todayIso(),schimb:'',linieId:'',utilajId:'',status:'Raportată',departament:'Mecanic',minuteOprire:''};
    $('avmTitle').textContent=r?(r.nr?'Avarie '+r.nr:'Avarie din Probleme raportate'):'Avarie nouă';
    $('avmSrc').textContent=cur.src==='pr'?('Sursa: Probleme raportate — '+(cur.utilajRaw||'')+', '+roDate(cur.data)+', schimbul '+(cur.schimb||'-')+(cur.reper?', reper '+cur.reper:'')+'. Datele de raport se completează automat.'):'Avarie adăugată manual.';
    $('m_data').value=cur.data||'';opts('m_schimb',['1','2','3'],cur.schimb||'','-');
    opts('m_linie',lines().map(l=>[l.id,l.nume]),cur.linieId||'','— alege —');
    fillModalEq();$('m_utilaj').value=cur.utilajId||'';
    $('m_comp').value=cur.componenta||'';$('m_reper').value=cur.reper||'';$('m_min').value=cur.minuteOprire||'';
    opts('m_dept',DEPTS,cur.departament||'','nespecificat');
    $('m_problema').value=cur.problema||'';
    opts('m_cat',CATS,cur.categorie||cur.categorieSug||'','—');opts('m_cauza',CAUSES,cur.cauza||'','—');
    $('m_teh').value=cur.tehnicieni||'';$('m_actiune').value=cur.actiune||'';$('m_piese').value=cur.piese||'';
    $('m_start').value=cur.start||'';$('m_stop').value=cur.stop||'';
    opts('m_status',STATUSES,cur.status||'Raportată');
    $('m_corect').value=cur.actiuneCorectiva||'';$('m_resp').value=cur.responsabil||'';$('m_termen').value=cur.termen||'';
    const fromPr=cur.src==='pr';['m_data','m_schimb','m_linie','m_reper','m_min'].forEach(id=>$(id).disabled=fromPr||!S.canEdit);
    document.querySelectorAll('#avModal .fgrid input,#avModal .fgrid select,#avModal .fgrid textarea').forEach(el=>{if(!S.canEdit)el.disabled=true;else if(!['m_data','m_schimb','m_linie','m_reper','m_min'].includes(el.id)||!fromPr)el.disabled=false;});
    $('avmSave').disabled=!S.canEdit;$('avmDelete').classList.toggle('hidden',!(S.canEdit&&cur.src==='manual'&&!cur.virtual));
    const comps=new Set();S.avRows.forEach(x=>{if(x.componenta)comps.add(x.componenta);});$('dlComp').innerHTML=Array.from(comps).sort().map(c=>'<option value="'+esc(c)+'">').join('');
    $('avmHist').innerHTML=(cur.history||[]).slice().reverse().map(h=>'<div><b>'+esc(new Date(h.at).toLocaleString('ro-RO'))+'</b> · '+esc(h.by||'')+' · '+esc(h.text||'')+'</div>').join('')||'<div class="muted">Fără modificări salvate încă.</div>';
    setMsg('avmMsg',S.canEdit?'':'Doar vizualizare.','');
    if(cur.recurent)setMsg('avmMsg','Problemă recurentă: completează acțiunea corectivă.','err');
    $('avModal').classList.remove('hidden');
  }
  function fillModalEq(){const l=$('m_linie').value;const list=kids(l).map(e=>[e.id,e.nume]);const v=$('m_utilaj').value;opts('m_utilaj',list,list.some(x=>x[0]===v)?v:'','— toată linia —');}
  function closeAv(){$('avModal').classList.add('hidden');cur=null;}
  async function saveAv(){
    if(!S.canEdit||!cur)return;
    const r=cur;const before=JSON.stringify([r.status,r.actiune,r.categorie,r.cauza]);
    Object.assign(r,{data:$('m_data').value||r.data,schimb:$('m_schimb').value,linieId:$('m_linie').value,utilajId:$('m_utilaj').value,componenta:norm($('m_comp').value),reper:norm($('m_reper').value),minuteOprire:num($('m_min').value),departament:$('m_dept').value,problema:norm($('m_problema').value),
      categorie:$('m_cat').value,cauza:$('m_cauza').value,tehnicieni:norm($('m_teh').value),actiune:norm($('m_actiune').value),piese:norm($('m_piese').value),start:$('m_start').value,stop:$('m_stop').value,status:$('m_status').value,actiuneCorectiva:norm($('m_corect').value),responsabil:norm($('m_resp').value),termen:$('m_termen').value});
    if(!r.data){setMsg('avmMsg','Completează data.','err');return;}
    if(!r.linieId){setMsg('avmMsg','Alege linia.','err');return;}
    if(!r.problema){setMsg('avmMsg','Descrie problema.','err');return;}
    if((r.status==='Rezolvată'||r.status==='Confirmată')&&!r.actiune){setMsg('avmMsg','Pentru „Rezolvată” scrie ce s-a făcut.','err');return;}
    if(r.start&&r.stop&&r.stop<r.start){setMsg('avmMsg','Sfârșitul intervenției e înaintea începutului.','err');return;}
    const year=r.data.slice(0,4);
    setMsg('avmMsg','Se salvează...','');$('avmSave').disabled=true;
    try{
      const doc=(await readDoc(AV_PREFIX+year))||{app:'MENTENANTA_UTILAJE_AVARII',version:1,year,rows:[]};
      if(!Array.isArray(doc.rows))doc.rows=[];
      let idx=r.virtual?-1:doc.rows.findIndex(x=>x.id===r.id);
      if(idx<0&&r.srcKey)idx=doc.rows.findIndex(x=>x.srcKey===r.srcKey);
      const clean=Object.assign({},r);delete clean.virtual;delete clean.recurent;delete clean.categorieSug;delete clean._pr;
      if(idx<0){
        clean.id=uid();
        const max=doc.rows.reduce((m,x)=>{const n=Number(String(x.nr||'').split('-').pop());return Number.isFinite(n)&&n>m?n:m;},0);
        clean.nr='AV-'+year+'-'+String(max+1).padStart(4,'0');
        clean.createdAt=nowIso();clean.createdBy=S.email;
      }
      clean.updatedAt=nowIso();clean.updatedBy=S.email;
      const hist=Array.isArray(clean.history)?clean.history:[];
      const after=JSON.stringify([clean.status,clean.actiune,clean.categorie,clean.cauza]);
      hist.push({at:clean.updatedAt,by:S.email,text:idx<0?('Creată, status '+clean.status):(before!==after?('Status '+clean.status+(clean.actiune?' · '+clean.actiune.slice(0,60):'')):'Modificată')});
      clean.history=hist.slice(-40);
      if(idx<0)doc.rows.push(clean);else doc.rows[idx]=clean;
      doc.updated_at=nowIso();
      await writeDoc(AV_PREFIX+year,doc);
      if(year===S.year){S.av.set(clean.id,clean);buildRows();renderAll();}
      closeAv();
    }catch(e){console.error(e);setMsg('avmMsg','Eroare la salvare: '+(e.message||e),'err');}
    finally{$('avmSave').disabled=!S.canEdit;}
  }
  async function deleteAv(){
    if(!cur||cur.virtual||cur.src!=='manual')return;
    if(!confirm('Ștergi definitiv avaria '+(cur.nr||'')+'?\nAcțiunea nu poate fi anulată.'))return;
    const year=cur.data.slice(0,4);
    try{const doc=await readDoc(AV_PREFIX+year);if(doc&&Array.isArray(doc.rows)){doc.rows=doc.rows.filter(x=>x.id!==cur.id);doc.updated_at=nowIso();await writeDoc(AV_PREFIX+year,doc);}S.av.delete(cur.id);buildRows();renderAll();closeAv();}
    catch(e){setMsg('avmMsg','Eroare la ștergere: '+(e.message||e),'err');}
  }
  function exportCsv(){
    const rows=filteredAv();const head=['Nr','Data','Schimb','Linie','Utilaj','Componenta','Reper','Problema','Minute oprire','Departament','Categorie','Cauza','Ce s-a facut','Piese','Tehnicieni','Inceput','Sfarsit','Status','Recurent','Actiune corectiva'];
    const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    const csv=[head.join(';')].concat(rows.map(r=>[r.nr,roDate(r.data),r.schimb,lineName(r.linieId)||r.utilajRaw,eqLabel(r.utilajId),r.componenta,r.reper,r.problema,r.minuteOprire,r.departament,r.categorie||r.categorieSug,r.cauza,r.actiune,r.piese,r.tehnicieni,r.start,r.stop,r.status,r.recurent?'DA':'',r.actiuneCorectiva].map(q).join(';'))).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='avarii-mentenanta-'+S.year+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }

  /* ---------- RENDER: preventiv ---------- */
  function renderPreventiv(){
    const l=$('pvLine').value,e=$('pvEq').value,d=$('pvDom').value,s=$('pvState').value,q=plain($('pvSearch').value);
    const all=S.pv.plan.map(p=>Object.assign({p},pvState(p)));
    const rows=all.filter(x=>{const eq=regById(x.p.utilajId);const lid=eq?(eq.parentId||eq.id):'';return (!l||lid===l)&&(!e||x.p.utilajId===e)&&(!d||x.p.domeniu===d)&&(!s||x.st===s)&&(!q||plain(x.p.activitate).includes(q));})
      .sort((a,b)=>({Restant:0,Curand:1,FaraData:2,OK:3}[a.st]-({Restant:0,Curand:1,FaraData:2,OK:3}[b.st]))||String(a.next).localeCompare(String(b.next)));
    $('pvTable').tBodies[0].innerHTML=rows.slice(0,800).map(x=>{const eq=regById(x.p.utilajId);return '<tr class="click" data-pv="'+esc(x.p.id)+'"><td>'+esc(eq?lineName(eq.parentId||eq.id):'')+'</td><td>'+esc(eq?eq.nume:x.p.utilajId)+'</td><td>'+esc(x.p.activitate)+'</td><td>'+esc(x.p.intervalLabel||((x.p.intervalZile||'')+' zile'))+'</td><td>'+esc(x.p.domeniu)+'</td><td>'+roDate(x.p.ultimaData)+'</td><td>'+roDate(x.next)+'</td><td><span class="pill pv-'+x.st+'">'+PV_LABEL[x.st]+(x.st==='Restant'?' '+x.late+' z':'')+'</span></td><td>'+esc(x.p.echipa)+'</td><td>'+(S.canEdit?'<button class="btn small" data-done="'+esc(x.p.id)+'">✓ Realizat azi</button>':'')+'</td></tr>';}).join('')||'<tr><td colspan="10" class="muted">Nicio activitate pentru filtrul ales.</td></tr>';
    const cnt=k=>all.filter(x=>x.st===k).length;
    const m30=S.pv.realizari.filter(r=>r.data>=addDays(todayIso(),-30)).length;
    $('pvKpis').innerHTML=kpi('Activități în plan',all.length,'mecanic + electric')+kpi('Restante',cnt('Restant'),'trecute de termen',cnt('Restant')?'var(--red)':'')+kpi('Scadente în 7 zile',cnt('Curand'),'de planificat săptămâna asta','var(--amber)')+kpi('Fără dată de realizare',cnt('FaraData'),'niciodată bifate')+kpi('Realizate în 30 de zile',m30,'bifate în foaia nouă');
    const c=$('cntLate');c.textContent=cnt('Restant');c.classList.toggle('hidden',!cnt('Restant'));
    if(!$('pvNote').textContent)$('pvNote').textContent='Planul a fost preluat din Mentenanță preventivă ('+(SEED.preventiv||[]).length+' activități unice). Click pe un rând pentru detalii și istoric.';
  }
  let curPv=null;
  function openPv(p){
    curPv=p?JSON.parse(JSON.stringify(p)):{id:'',utilajId:$('pvEq').value||'',activitate:'',intervalZile:7,domeniu:'mecanic',durataMin:'',echipa:'',ultimaData:''};
    $('pvmTitle').textContent=p?'Activitate preventivă':'Activitate preventivă nouă';
    const eq=regById(curPv.utilajId);const lid=eq?(eq.parentId||eq.id):($('pvLine').value||'');
    opts('p_linie',lines().map(l=>[l.id,l.nume]),lid,'— alege —');fillPvEq();$('p_utilaj').value=curPv.utilajId||'';
    $('p_act').value=curPv.activitate||'';$('p_int').value=curPv.intervalZile||'';$('p_dom').value=curPv.domeniu||'mecanic';$('p_dur').value=curPv.durataMin||'';$('p_echipa').value=curPv.echipa||'';
    $('p_rdata').value=todayIso();$('p_rpers').value='';$('p_robs').value='';
    const st=pvState(curPv);$('pvmSrc').textContent=curPv.ultimaData?('Ultima realizare: '+roDate(curPv.ultimaData)+' · următoarea: '+roDate(st.next)+' · '+PV_LABEL[st.st]):'Nu are încă o realizare înregistrată.';
    $('pvmHist').innerHTML=S.pv.realizari.filter(r=>r.planId===curPv.id).slice().reverse().slice(0,30).map(r=>'<div><b>'+roDate(r.data)+'</b> · '+esc(r.persoane||'')+(r.obs?' · '+esc(r.obs):'')+' <span class="muted">('+esc(r.by||'')+')</span></div>').join('')||'<div class="muted">Fără realizări înregistrate în foaia nouă.</div>';
    document.querySelectorAll('#pvModal input,#pvModal select,#pvModal textarea').forEach(el=>el.disabled=!S.canEdit);
    $('pvmSave').disabled=!S.canEdit;$('pvmDone').disabled=!S.canEdit||!p;$('pvmDelete').classList.toggle('hidden',!(S.canEdit&&p));
    setMsg('pvmMsg',p?'':'Salvează activitatea, apoi poți înregistra realizări.','');
    $('pvModal').classList.remove('hidden');
  }
  function fillPvEq(){const l=$('p_linie').value;const list=kids(l).map(e=>[e.id,e.nume]);const v=$('p_utilaj').value;opts('p_utilaj',list,list.some(x=>x[0]===v)?v:'','— alege —');}
  async function savePv(){
    if(!S.canEdit||!curPv)return;
    const p=curPv;Object.assign(p,{utilajId:$('p_utilaj').value,activitate:norm($('p_act').value),intervalZile:Math.max(1,Math.round(num($('p_int').value))),domeniu:$('p_dom').value,durataMin:num($('p_dur').value)||'',echipa:norm($('p_echipa').value)});
    if(!p.utilajId||!p.activitate){setMsg('pvmMsg','Alege utilajul și scrie activitatea.','err');return;}
    p.intervalLabel=({7:'saptamanal',30:'lunar',91:'la 3 luni',182:'la 6 luni',365:'anual'})[p.intervalZile]||(p.intervalZile+' zile');
    if(!p.id){p.id='pv-'+uid();p.src='manual';S.pv.plan.push(p);}else{const i=S.pv.plan.findIndex(x=>x.id===p.id);if(i>=0)S.pv.plan[i]=p;}
    try{await savePreventiv();renderAll();$('pvModal').classList.add('hidden');}catch(e){setMsg('pvmMsg','Eroare la salvare: '+(e.message||e),'err');}
  }
  async function markDone(planId,date,pers,obs){
    const p=S.pv.plan.find(x=>x.id===planId);if(!p)return;
    S.pv.realizari.push({id:uid(),planId,data:date,persoane:pers||'',obs:obs||'',by:S.email,at:nowIso()});
    if(!p.ultimaData||date>p.ultimaData)p.ultimaData=date;
    await savePreventiv();renderAll();
  }
  async function deletePv(){
    if(!curPv||!curPv.id)return;
    if(!confirm('Ștergi activitatea preventivă din plan?\n„'+curPv.activitate.slice(0,120)+'”\nIstoricul realizărilor rămâne păstrat.'))return;
    S.pv.plan=S.pv.plan.filter(x=>x.id!==curPv.id);
    try{await savePreventiv();renderAll();$('pvModal').classList.add('hidden');}catch(e){setMsg('pvmMsg','Eroare: '+(e.message||e),'err');}
  }

  /* ---------- RENDER: fișa utilajului ---------- */
  function renderFisa(){
    const l=$('fsLine').value,e=$('fsEq').value;
    const ev=S.avRows.filter(r=>isMaint(r)&&(!l||r.linieId===l)&&(!e||r.utilajId===e));
    const min=ev.reduce((s,r)=>s+num(r.minuteOprire),0);
    const shifts=countShifts(l,'');const workH=shifts*8-min/60;
    const reps=ev.map(durMin).filter(x=>x>0);
    const pv=S.pv.plan.filter(p=>{const eq=regById(p.utilajId);return (!l||(eq&&(eq.parentId||eq.id)===l))&&(!e||p.utilajId===e);}).map(p=>Object.assign({p},pvState(p)));
    const late=pv.filter(x=>x.st==='Restant').length;
    $('fsKpis').innerHTML=kpi('Avarii '+S.year,ev.length,(ev.filter(r=>OPEN.has(r.status)).length)+' deschise')+kpi('Minute oprire',fmt(min),'≈ '+fmt1(min/60)+' ore')+kpi('MTBF',ev.length&&l&&!e?fmt1(workH/ev.length)+' h':'—',l&&!e?'ore de funcționare între avarii':'se calculează pe linie')+kpi('Timp mediu reparație',reps.length?fmt(reps.reduce((a,b)=>a+b,0)/reps.length)+' min':'—',reps.length+' reparații cu ore')+kpi('Preventiv restant',late,pv.length+' activități în plan',late?'var(--red)':'');
    $('fsAv').tBodies[0].innerHTML=ev.slice(0,400).map(r=>'<tr class="click" data-id="'+esc(r.id)+'"><td>'+roDate(r.data)+'</td><td>'+esc(eqLabel(r.utilajId)||lineName(r.linieId))+'</td><td>'+esc(r.problema)+(r.actiune?'<div class="muted">✔ '+esc(r.actiune)+(r.piese?' · piese: '+esc(r.piese):'')+'</div>':'')+'</td><td class="num">'+(r.minuteOprire?fmt(r.minuteOprire):'')+'</td><td>'+statusPill(r.status)+(r.recurent?' <span class="pill rec">recurent</span>':'')+'</td></tr>').join('')||'<tr><td colspan="5" class="muted">Fără avarii.</td></tr>';
    const g=new Map();ev.forEach(r=>{const k=(eqLabel(r.utilajId)||'(neclasificat)')+' · '+(r.categorie||r.categorieSug||'fără categorie');const o=g.get(k)||{n:0,m:0};o.n++;o.m+=num(r.minuteOprire);g.set(k,o);});
    const arr=Array.from(g.entries()).sort((a,b)=>b[1].m-a[1].m).slice(0,12);const mx=arr.length?arr[0][1].m:1;
    $('fsComp').tBodies[0].innerHTML=arr.map(([k,o])=>'<tr><td>'+esc(k)+'</td><td class="num">'+o.n+'</td><td>'+barCell(o.m,mx)+'</td></tr>').join('')||'<tr><td colspan="3" class="muted">—</td></tr>';
    $('fsPv').tBodies[0].innerHTML=pv.filter(x=>x.st!=='OK').sort((a,b)=>String(a.next).localeCompare(String(b.next))).slice(0,60).map(x=>'<tr class="click" data-pv="'+esc(x.p.id)+'"><td>'+esc((regById(x.p.utilajId)||{}).nume||'')+'</td><td>'+esc(x.p.activitate)+'</td><td>'+roDate(x.next)+'</td><td><span class="pill pv-'+x.st+'">'+PV_LABEL[x.st]+'</span></td></tr>').join('')||'<tr><td colspan="4" class="muted">Totul în termen.</td></tr>';
  }
  const barCell=(v,max)=>'<div class="barcell"><div class="barfill" style="width:'+Math.max(2,Math.round(140*v/(max||1)))+'px"></div><span>'+fmt(v)+'</span></div>';
  function countShifts(lineId,month){let n=0;S.shifts.forEach((set,k)=>{const [d,l]=k.split('|');if((!lineId||l===lineId)&&(!month||d.slice(5,7)===month))n+=set.size;});return n;}

  /* ---------- RENDER: analize ---------- */
  function renderAnalize(){
    const m=$('anMonth').value,d=$('anDept').value;
    const ev=S.avRows.filter(r=>(!m||r.data.slice(5,7)===m)&&deptMatch(r,d));
    const tot=ev.reduce((s,r)=>s+num(r.minuteOprire),0);
    const totShifts=countShifts('',m);
    $('anKpis').innerHTML=kpi('Avarii',ev.length,m?LUNI[+m-1]:'tot anul')+kpi('Minute oprire',fmt(tot),'≈ '+fmt1(tot/60)+' ore')+kpi('Disponibilitate globală',totShifts?fmt1(100-100*tot/(totShifts*480))+' %':'—',fmt(totShifts)+' ture lucrate')+kpi('MTBF global',ev.length&&totShifts?fmt1((totShifts*8-tot/60)/ev.length)+' h':'—','ore funcționare / avarie')+kpi('MTTR',ev.length?fmt(tot/ev.length)+' min':'—','oprire medie / avarie');
    const byLine=lines().map(l=>{const e=ev.filter(r=>r.linieId===l.id);const mn=e.reduce((s,r)=>s+num(r.minuteOprire),0);const sh=countShifts(l.id,m);return {l,n:e.length,mn,sh,rec:new Set(e.filter(r=>r.recurent).map(recKey)).size};}).filter(x=>x.n||x.sh);
    const mxL=Math.max(1,...byLine.map(x=>x.mn));
    $('anLines').tBodies[0].innerHTML=byLine.sort((a,b)=>b.mn-a.mn).map(x=>'<tr><td class="b">'+esc(x.l.nume)+'</td><td class="num">'+fmt(x.sh)+'</td><td class="num">'+x.n+'</td><td>'+barCell(x.mn,mxL)+'</td><td class="num">'+(x.sh?fmt1(100-100*x.mn/(x.sh*480))+' %':'—')+'</td><td class="num">'+(x.n&&x.sh?fmt1((x.sh*8-x.mn/60)/x.n):'—')+'</td><td class="num">'+(x.n?fmt(x.mn/x.n):'—')+'</td><td class="num">'+(x.rec||'')+'</td></tr>').join('')||'<tr><td colspan="8" class="muted">Fără date.</td></tr>';
    const g=new Map();ev.forEach(r=>{const k=r.utilajId?(lineName(r.linieId)+' · '+(regById(r.utilajId)||{}).nume):(lineName(r.linieId)||r.utilajRaw||'?')+' · (neclasificat)';const o=g.get(k)||{n:0,m:0};o.n++;o.m+=num(r.minuteOprire);g.set(k,o);});
    let cum=0;const arr=Array.from(g.entries()).sort((a,b)=>b[1].m-a[1].m);const mx=arr.length?arr[0][1].m:1;
    $('anEq').tBodies[0].innerHTML=arr.slice(0,15).map(([k,o])=>{cum+=o.m;return '<tr><td>'+esc(k)+'</td><td class="num">'+o.n+'</td><td>'+barCell(o.m,mx)+'</td><td class="num">'+(tot?Math.round(100*cum/tot):0)+' %</td></tr>';}).join('')||'<tr><td colspan="4" class="muted">—</td></tr>';
    const grp=(fn,id)=>{const gg=new Map();ev.forEach(r=>{const k=fn(r)||'(necompletat)';const o=gg.get(k)||{n:0,m:0};o.n++;o.m+=num(r.minuteOprire);gg.set(k,o);});const a=Array.from(gg.entries()).sort((x,y)=>y[1].m-x[1].m);const mm=a.length?a[0][1].m:1;$(id).tBodies[0].innerHTML=a.map(([k,o])=>'<tr><td>'+esc(k)+'</td><td class="num">'+o.n+'</td><td>'+barCell(o.m,mm)+'</td></tr>').join('');};
    grp(r=>r.categorie||(r.categorieSug?r.categorieSug+' (sugerat)':''),'anCat');grp(r=>r.cauza,'anCause');
    /* recurente: grup utilaj + categorie, fereastră 30 zile */
    const rg=new Map();ev.filter(r=>r.recurent).forEach(r=>{const k=recKey(r);const o=rg.get(k)||{rows:[]};o.rows.push(r);rg.set(k,o);});
    const recArr=Array.from(rg.values()).map(o=>{o.rows.sort((a,b)=>b.data.localeCompare(a.data));return o;}).sort((a,b)=>b.rows.length-a.rows.length);
    $('anRec').tBodies[0].innerHTML=recArr.slice(0,25).map(o=>{const r=o.rows[0];const corr=o.rows.find(x=>x.actiuneCorectiva);return '<tr class="click" data-id="'+esc(r.id)+'"><td>'+esc(lineName(r.linieId))+'</td><td>'+esc(eqLabel(r.utilajId)||'(linie)')+'<div class="muted">'+esc(r.categorie||r.categorieSug||'')+'</div></td><td>'+esc(r.problema)+'</td><td class="num b">'+o.rows.length+'</td><td class="num">'+fmt(o.rows.reduce((s,x)=>s+num(x.minuteOprire),0))+'</td><td>'+roDate(r.data)+'</td><td>'+(corr?esc(corr.actiuneCorectiva)+(corr.responsabil?' · '+esc(corr.responsabil):'')+(corr.termen?' · '+roDate(corr.termen):''):'<span class="pill st-Raportata">lipsește</span>')+'</td></tr>';}).join('')||'<tr><td colspan="7" class="muted">Nicio problemă recurentă în perioada aleasă.</td></tr>';
    const byM=LUNI.map((l,i)=>{const mm=String(i+1).padStart(2,'0');const e=S.avRows.filter(r=>r.data.slice(5,7)===mm&&deptMatch(r,d));return {l,n:e.length,m:e.reduce((s,r)=>s+num(r.minuteOprire),0),pv:S.pv.realizari.filter(x=>x.data&&x.data.slice(0,4)===S.year&&x.data.slice(5,7)===mm).length};}).filter(x=>x.n||x.pv);
    const mxM=Math.max(1,...byM.map(x=>x.m));
    $('anMonthT').tBodies[0].innerHTML=byM.map(x=>'<tr><td>'+x.l+'</td><td class="num">'+x.n+'</td><td>'+barCell(x.m,mxM)+'</td><td class="num">'+(x.pv||'')+'</td></tr>').join('')||'<tr><td colspan="4" class="muted">—</td></tr>';
  }

  /* ---------- RENDER: registru ---------- */
  function renderRegistru(){
    const cnt=new Map();S.avRows.forEach(r=>{if(!isMaint(r))return;const k=r.utilajId||r.linieId;cnt.set(k,(cnt.get(k)||0)+1);if(r.utilajId&&r.linieId)cnt.set(r.linieId+'#all',(cnt.get(r.linieId+'#all')||0)+1);else if(r.linieId)cnt.set(r.linieId+'#all',(cnt.get(r.linieId+'#all')||0));});
    const pvc=new Map();S.pv.plan.forEach(p=>pvc.set(p.utilajId,(pvc.get(p.utilajId)||0)+1));
    const html=[];
    lines().forEach(l=>{
      html.push('<tr><td class="lvl0">'+esc(l.nume)+(l.activ===false?' <span class="muted">(inactiv)</span>':'')+'</td><td class="lvl0"></td><td class="lvl0">'+esc(l.sectie||'')+'</td><td class="lvl0 muted">'+esc((l.aliases||[]).join('; '))+'</td><td class="lvl0 num">'+(cnt.get(l.id)||0)+'</td><td class="lvl0 num"></td><td class="lvl0">'+(S.canEdit?'<button class="btn small secondary" data-reg="'+esc(l.id)+'">Editează</button>':'')+'</td></tr>');
      kids(l.id).forEach(e=>html.push('<tr><td style="padding-left:22px">'+esc(e.nume)+(e.activ===false?' <span class="muted">(inactiv)</span>':'')+'</td><td>'+esc(e.cod||'')+'</td><td>'+esc(e.sectie||'')+'</td><td class="muted">'+esc((e.aliases||[]).join('; '))+'</td><td class="num">'+(cnt.get(e.id)||0)+'</td><td class="num">'+(pvc.get(e.id)||0)+'</td><td>'+(S.canEdit?'<button class="btn small secondary" data-reg="'+esc(e.id)+'">Editează</button>':'')+'</td></tr>'));
    });
    $('regTable').tBodies[0].innerHTML=html.join('');
    const unk=Array.from(S.unknown.entries()).sort((a,b)=>b[1]-a[1]);
    $('regUnknownCard').classList.toggle('hidden',!unk.length);
    $('regUnknown').tBodies[0].innerHTML=unk.map(([n,c])=>'<tr><td class="b">'+esc(n)+'</td><td class="num">'+c+'</td><td><select data-unk="'+esc(n)+'"><option value="">— alege —</option>'+lines().map(l=>'<option value="'+esc(l.id)+'">'+esc(l.nume)+'</option>').join('')+'</select></td><td>'+(S.canEdit?'<button class="btn small" data-unkbtn="'+esc(n)+'">Leagă</button>':'')+'</td></tr>').join('');
  }
  let curReg=null,curRegParent='';
  function openReg(id,parentId){
    curReg=id?JSON.parse(JSON.stringify(regById(id))):{id:'',parentId:parentId||'',nume:'',cod:'',sectie:parentId?(regById(parentId)||{}).sectie||'':'',aliases:[],activ:true};
    curRegParent=curReg.parentId;
    $('rgmTitle').textContent=id?('Editează: '+curReg.nume):(parentId?'Utilaj nou în '+lineName(parentId):'Linie / zonă nouă');
    $('rgmSrc').textContent=curReg.parentId?'Utilaj din linia '+lineName(curReg.parentId):'Linie sau zonă (nivelul de sus)';
    $('r_nume').value=curReg.nume||'';$('r_cod').value=curReg.cod||'';$('r_sectie').value=curReg.sectie||'';$('r_alias').value=(curReg.aliases||[]).join('; ');$('r_activ').value=curReg.activ===false?'0':'1';
    $('rgmAddChild').classList.toggle('hidden',!(id&&!curReg.parentId));setMsg('rgmMsg','','');
    $('rgModal').classList.remove('hidden');
  }
  async function saveReg(){
    if(!S.canEdit||!curReg)return;
    const r=curReg;r.nume=norm($('r_nume').value);r.cod=norm($('r_cod').value);r.sectie=norm($('r_sectie').value);r.aliases=$('r_alias').value.split(';').map(norm).filter(Boolean);r.activ=$('r_activ').value==='1';
    if(!r.nume){setMsg('rgmMsg','Scrie denumirea.','err');return;}
    const dup=r.parentId?null:r.aliases.concat([r.nume]).map(nkey).find(k=>lines().some(x=>x.id!==r.id&&(nkey(x.nume)===k||(x.aliases||[]).some(a=>nkey(a)===k))));
    if(dup){setMsg('rgmMsg','O denumire alternativă e deja folosită la altă linie.','err');return;}
    if(!r.id){r.id=(r.parentId?r.parentId+'-':'L')+uid().slice(0,6);S.reg.push(r);}else{const i=S.reg.findIndex(x=>x.id===r.id);S.reg[i]=r;}
    try{await saveRegistru();$('rgModal').classList.add('hidden');await afterRegChange();}catch(e){setMsg('rgmMsg','Eroare: '+(e.message||e),'err');}
  }
  async function saveRegistru(){await writeDoc(REG_KEY,{app:'MENTENANTA_UTILAJE_REGISTRU',version:1,updated_at:nowIso(),updated_by:S.email,registru:S.reg});}
  async function afterRegChange(){await loadProbleme();buildRows();fillFilters();renderAll();}
  async function linkUnknown(name){
    const sel=document.querySelector('select[data-unk="'+CSS.escape(name)+'"]');const l=regById(sel&&sel.value);if(!l){alert('Alege linia.');return;}
    l.aliases=(l.aliases||[]).concat([name]);try{await saveRegistru();await afterRegChange();}catch(e){alert('Eroare: '+(e.message||e));}
  }

  /* ---------- general ---------- */
  function renderAll(){
    renderAvarii();
    renderPreventiv();
    if(S.tab==='fisa')renderFisa();
    if(S.tab==='analize')renderAnalize();
    if(S.tab==='registru')renderRegistru();
  }
  function switchTab(t){
    S.tab=t;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));
    ['avarii','preventiv','fisa','analize','registru'].forEach(x=>$('tab-'+x).classList.toggle('hidden',x!==t));
    if((t==='preventiv'||t==='fisa')&&!S.oldPvMerged)mergeOldPreventiv(true).then(()=>renderAll());
    renderAll();
  }
  async function loadAll(){
    $('userMeta').textContent='Se încarcă datele '+S.year+'...';
    let reg=null;try{reg=await readDoc(REG_KEY);}catch(e){console.warn(e);}
    S.reg=(reg&&Array.isArray(reg.registru)&&reg.registru.length)?reg.registru:JSON.parse(JSON.stringify(SEED.registru||[]));
    await Promise.all([loadAvarii(),loadPreventiv()]);
    await loadProbleme();
    buildRows();fillFilters();renderAll();
    $('userMeta').textContent=(S.email||'')+' · '+(S.canEdit?'editare':'doar vizualizare')+' · avariile vin automat din Probleme raportate (Forjă + Maxipresa)';
  }
  function bind(){
    document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
    ['avMonth','avLine','avStatus','avDept','avOnlyRec'].forEach(id=>$(id).addEventListener('change',renderAvarii));
    $('avSearch').addEventListener('input',renderAvarii);
    $('avTable').addEventListener('click',e=>{const tr=e.target.closest('tr[data-id]');if(tr)openAv(S.avRows.find(r=>r.id===tr.dataset.id));});
    $('fsAv').addEventListener('click',e=>{const tr=e.target.closest('tr[data-id]');if(tr)openAv(S.avRows.find(r=>r.id===tr.dataset.id));});
    $('anRec').addEventListener('click',e=>{const tr=e.target.closest('tr[data-id]');if(tr)openAv(S.avRows.find(r=>r.id===tr.dataset.id));});
    $('btnAvNew').addEventListener('click',()=>{if(!S.canEdit)return alert('Nu ai drept de editare.');openAv(null);});
    $('btnAvCsv').addEventListener('click',exportCsv);
    $('m_linie').addEventListener('change',fillModalEq);
    $('avmCancel').addEventListener('click',closeAv);$('avmSave').addEventListener('click',saveAv);$('avmDelete').addEventListener('click',deleteAv);
    $('pvLine').addEventListener('change',()=>{fillEqSelect('pvEq',$('pvLine').value,true);renderPreventiv();});
    ['pvEq','pvDom','pvState'].forEach(id=>$(id).addEventListener('change',renderPreventiv));$('pvSearch').addEventListener('input',renderPreventiv);
    $('pvTable').addEventListener('click',async e=>{const b=e.target.closest('[data-done]');if(b){e.stopPropagation();const p=S.pv.plan.find(x=>x.id===b.dataset.done);if(p&&confirm('Marchezi realizată azi?\n'+p.activitate.slice(0,140))){b.disabled=true;try{await markDone(p.id,todayIso(),'','');}catch(err){alert('Eroare: '+(err.message||err));}}return;}const tr=e.target.closest('tr[data-pv]');if(tr)openPv(S.pv.plan.find(x=>x.id===tr.dataset.pv));});
    $('fsPv').addEventListener('click',e=>{const tr=e.target.closest('tr[data-pv]');if(tr)openPv(S.pv.plan.find(x=>x.id===tr.dataset.pv));});
    $('btnPvNew').addEventListener('click',()=>{if(!S.canEdit)return alert('Nu ai drept de editare.');openPv(null);});
    $('btnPvSync').addEventListener('click',async()=>{await mergeOldPreventiv(false);renderAll();});
    $('p_linie').addEventListener('change',fillPvEq);
    $('pvmCancel').addEventListener('click',()=>$('pvModal').classList.add('hidden'));$('pvmSave').addEventListener('click',savePv);$('pvmDelete').addEventListener('click',deletePv);
    $('pvmDone').addEventListener('click',async()=>{if(!curPv||!curPv.id)return;const d=$('p_rdata').value;if(!d){setMsg('pvmMsg','Alege data.','err');return;}try{await markDone(curPv.id,d,norm($('p_rpers').value),norm($('p_robs').value));openPv(S.pv.plan.find(x=>x.id===curPv.id));setMsg('pvmMsg','Realizare înregistrată.','ok');}catch(e){setMsg('pvmMsg','Eroare: '+(e.message||e),'err');}});
    $('fsLine').addEventListener('change',()=>{fillEqSelect('fsEq',$('fsLine').value,true);renderFisa();});$('fsEq').addEventListener('change',renderFisa);
    ['anMonth','anDept'].forEach(id=>$(id).addEventListener('change',renderAnalize));
    $('regTable').addEventListener('click',e=>{const b=e.target.closest('[data-reg]');if(b)openReg(b.dataset.reg);});
    $('regUnknown').addEventListener('click',e=>{const b=e.target.closest('[data-unkbtn]');if(b)linkUnknown(b.dataset.unkbtn);});
    $('btnRegNewLine').addEventListener('click',()=>{if(!S.canEdit)return alert('Nu ai drept de editare.');openReg('','');});
    $('rgmCancel').addEventListener('click',()=>$('rgModal').classList.add('hidden'));$('rgmSave').addEventListener('click',saveReg);
    $('rgmAddChild').addEventListener('click',()=>{const pid=curReg&&curReg.id;$('rgModal').classList.add('hidden');openReg('',pid);});
    $('selYear').addEventListener('change',async()=>{S.year=$('selYear').value;S.oldPvMerged=false;await loadAll();});
    $('btnReload').addEventListener('click',()=>loadAll());
    document.addEventListener('keydown',e=>{if(e.key==='Escape')['avModal','pvModal','rgModal'].forEach(id=>$(id).classList.add('hidden'));});
    ['avModal','pvModal','rgModal'].forEach(id=>$(id).addEventListener('mousedown',e=>{if(e.target===$(id))$(id).classList.add('hidden');}));
  }
  async function boot(){
    try{
      S.sb=window.ERPAuth.getSupabaseClient();
      const auth=await window.ERPAuth.requireAuth({next:'mentenanta-utilaje.html',redirectToLogin:true});if(!auth)return;
      S.user=auth.user;S.email=norm(auth.user&&auth.user.email).toLowerCase();S.role=String(auth.role||'viewer').toLowerCase();
      const access=await window.ERPAuth.getPageAccess(PAGE_KEY,{user:auth.user,role:S.role});
      const perm=access&&access.permissions||{};
      if(!access||access.allowed!==true||perm.can_view===false){document.documentElement.classList.remove('rf-acl-pending');document.documentElement.classList.add('rf-acl-denied');document.body.innerHTML='<div style="padding:40px;font-weight:900">Nu ai acces la Mentenanță utilaje. <a href="index.html">Înapoi la Dashboard</a></div>';return;}
      S.canEdit=perm.can_edit===true||perm.can_add===true||S.role==='admin';
      document.documentElement.classList.remove('rf-acl-pending');document.documentElement.classList.add('rf-acl-ready');
      const y=new Date().getFullYear();opts('selYear',[String(y),String(y-1),String(y+1)],String(y));
      bind();await loadAll();
    }catch(e){console.error(e);document.documentElement.classList.remove('rf-acl-pending');document.documentElement.classList.add('rf-acl-ready');$('userMeta').textContent='Eroare la încărcare: '+(e.message||e);}
  }
  boot();
})();
