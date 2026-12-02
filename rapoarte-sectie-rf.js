/* Rapoarte secție → RAPORT FORJĂ.
   Pe fișele DD-51 (Forjă: câte un ciocan; Maxipresa: DD-51) adaugă sub foaie panoul „Date pentru Forjate”
   cu câmpurile pe care RAPORT FORJĂ le cere și nu sunt pe foaie. La „Salvează în cloud” raportul trece
   automat, prin raport-forja-core.js, în Forjate, Probleme raportate, Program/Urmărire utilaje, compresoare
   și orele operatorilor — exact ca din RAPORT FORJĂ. */
(function(root){
'use strict';
const C=()=>root.KADRaportForjaCore;
const FORJA_UTILAJ={'DD-51-2-5T':'2.5 T','DD-51-3TZR':'3 T ZR','DD-51-3-15TBR':'3 T BR','DD-51-5TCH':'5 T CHINA','DD-51-1-25T':'1.25 T'};
const MP_POST={LM:'Laminor',MP:'Presa',D:'Debavurare',G:'Generator'};
const FORJA_POST=[[/FORJOR|CIOCAN/i,'Ciocanar'],[/DEBAVUR/i,'Debavurare'],[/CALIBR/i,'Calibrare'],[/ALTI/i,'Altii']];
let api=null,lastSig='',info={};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
function num(v){const m=String(v??'').replace(/\s/g,'').match(/-?\d+(?:[.,]\d+)?/g);if(!m)return 0;const x=Number(m[m.length-1].replace(',','.'));return isFinite(x)?x:0;}
const dmy=iso=>/^\d{4}-\d{2}-\d{2}$/.test(iso||'')?iso.split('-').reverse().join('.'):'';
function utilajOf(t){if(!t)return '';if(root.RS_GROUP==='forja')return FORJA_UTILAJ[t.id]||'';return t.id==='DD-51'?'MP':'';}
function isTarget(t){return !!utilajOf(t);}

/* ---- citire foaie ---- */
function sheetLines(t,v){const u=utilajOf(t);if(u==='MP'){const out=[];for(let r=9;r<=26;r++){const rep=clean(v['B'+r]);if(!rep)continue;const d=num(v['D'+r]),e=num(v['E'+r]),f=num(v['F'+r]);const buc=d||(e+f);if(!(buc>0)&&!d&&!e)continue;out.push({row:r,reper:rep.toUpperCase(),buc,rebut:f});}return out;}
 const rep=clean(v.B8);return rep?[{row:8,reper:rep.toUpperCase(),buc:num(v.D9),rebut:num(v.D11)}]:[];}
function sheetHead(t,v){const u=utilajOf(t);if(u==='MP'){let sef=clean(v.B5);if(!sef||sef[0]==='=')sef=clean(v.H9);return {schimb:clean(v.B4)||'1',sef,portmatrita:clean(v.F5).toUpperCase()};}return {schimb:clean(v.C3)||'1',sef:clean(v.C4),portmatrita:''};}
function sheetTeam(t,v){const u=utilajOf(t),out=[];if(u==='MP'){/* fiecare om ocupă 3 rânduri (H9-11, H12-14 …): pe fiecare rând J = utilajul (LM / MP / D), K = orele lui acolo */let slot=0;for(let r=9;r<=24;r+=3){const n=clean(v['H'+r]).replace(/^\d+:\s*/,'');if(!n)continue;slot++;let any=false;for(let k=r;k<r+3;k++){const h=num(v['K'+k]);if(h>0){any=true;out.push({post:MP_POST[clean(v['J'+k]).toUpperCase()]||'Presa',slot,name:n,hours:h});}}if(!any)out.push({post:'Presa',slot,name:n,hours:8});}return out;}
 const heads=[];for(let r=1;r<=t.rows;r++){const h=clean(t.cells['H'+r]&&t.cells['H'+r].v);const m=FORJA_POST.find(([re])=>re.test(h));if(m&&/:$/.test(h))heads.push([r,m[1]]);}
 heads.forEach(([r0,post])=>{let slot=0;for(let r=r0+1;r<=r0+3;r++){const hv=clean(t.cells['H'+r]&&t.cells['H'+r].v);if(hv&&!/^\d+:$/.test(hv))break;const n=clean(v['H'+r]).replace(/^\d+:\s*/,'');if(!n)continue;slot++;out.push({post,slot,name:n,hours:num(v['L'+r])});}});
 const groups={};out.forEach(o=>{(groups[o.post]=groups[o.post]||[]).push(o);});Object.values(groups).forEach(g=>g.forEach(o=>{if(!(o.hours>0))o.hours=Math.round(800/g.length)/100;}));return out;}
/* fișa de verificare DD-51 (litere A., B … cu numerele dedesubt și bifele pe rândul următor) → mp_dd51 ca în RAPORT FORJĂ */
function sheetChecklist(t,v){const out=[];const cell=a=>clean(t.cells[a]&&t.cells[a].v);const L=n=>String.fromCharCode(64+n);
 for(let r=1;r<=t.rows-2;r++){const lets=[];for(let c=1;c<=t.cols;c++){const x=cell(L(c)+r);if(/^[A-H]\.?$/.test(x))lets.push([c,x[0]]);}if(!lets.length)continue;
  if(!/^\d+$/.test(cell(L(lets[0][0])+(r+1))))continue;
  lets.forEach(([c0,g],i)=>{const c1=i+1<lets.length?lets[i+1][0]-1:t.cols;for(let c=c0;c<=c1;c++){const nr=cell(L(c)+(r+1));if(!/^\d+$/.test(nr))continue;const val=clean(v[L(c)+(r+2)]);const ok=!!val&&!/^(nu|nok|0|-|✗)$/i.test(val);out.push({group:g,nr:+nr,checked:ok,bifat:ok,status:ok?'OK':(val?'NOK':''),observatii:ok?'':val});}});}
 return out;}

/* ---- panoul „Date pentru Forjate” ---- */
function state(){const ch=api.changes;if(!ch.__rf||typeof ch.__rf!=='object')ch.__rf={lines:[],comp:[]};if(!Array.isArray(ch.__rf.lines))ch.__rf.lines=[];if(!Array.isArray(ch.__rf.comp))ch.__rf.comp=[];return ch.__rf;}
function lineState(i){const s=state();if(!s.lines[i])s.lines[i]={};const L=s.lines[i];if(!L.tl)L.tl={};if(L.ore==null)L.ore='8';C().TIME_LOSS_DEFS.forEach(d=>{if(!L.tl[d.key])L.tl[d.key]={min:d.defaultMinute===''?'':String(d.defaultMinute),op:d.op,dep:d.dep,obs:''};});return L;}
function compList(u){const c=C();return (u==='MP'?c.COMPRESOARE_MAXIPRESA:c.COMPRESOARE_SALA).concat(c.COMPRESOARE_PRELUCRARI);}
function render(){const p=$('rfPanel');if(!p)return;const t=api.t;if(!t||!isTarget(t)||!C()){p.hidden=true;p.innerHTML='';lastSig='';return;}
 const v=api.current(),lines=sheetLines(t,v),u=utilajOf(t);const sig=t.id+'|'+(api.key||'')+'|'+api.date()+'|'+lines.map(l=>l.reper).join(',');if(sig===lastSig&&p.innerHTML)return refreshInfo(lines,u);lastSig=sig;
 const s=state(),ro=!api.canWrite()?' disabled':'';const c=C();
 let h=`<h2>Date pentru Forjate <small>(ce cerea RAPORT FORJĂ — la „Salvează în cloud” raportul trece automat în Forjate, Probleme raportate și Program utilaje)</small></h2>`;
 h+=`<div class="rfComp"><b>Compresoare folosite *</b> ${compList(u).map(x=>`<label><input type="checkbox" data-comp="${esc(x.id)}"${s.comp.includes(x.id)?' checked':''}${ro}> ${esc(x.label)} <small>${esc(x.group)}</small></label>`).join('')}</div>`;
 if(!lines.length)h+=`<p class="rfEmpty">Scrie reperul${u==='MP'?' și cantitatea pe un rând':''} pe foaie, apoi completează aici.</p>`;
 lines.forEach((ln,i)=>{const L=lineState(i);const f=(k,lab,ph,w)=>`<label class="rfF"${w?` style="flex:${w}"`:''}>${lab}<input data-i="${i}" data-k="${k}" value="${esc(L[k]||'')}" placeholder="${esc(ph||'')}"${ro}></label>`;
  h+=`<section class="rfLine"><h3>${esc(ln.reper)} · ${esc(u)} <small>${ln.buc?ln.buc+' buc':''}${ln.rebut?' · rebut '+ln.rebut:''}</small></h3>
  <div class="rfRow">${f('marcaj','Marcaj matriță *','ex. MR PT DAM',2)}${f('codcat','Cod KAT / CAT *','ex. DEM')}${f('msup','Matriță sup. *','literă')}${f('hsup','H sup. (mm) *','')}${f('minf','Matriță inf. *','literă')}${f('hinf','H inf. (mm) *','')}${f('ore','Total ore lucrate *','8')}</div>
  <div class="rfInfo" id="rfInfo${i}">Oțel / tact / kg din Helper: …</div>
  <table class="rfTl"><thead><tr><th>Timp pierdut</th><th>Minute</th><th>Operațiune</th><th>Departament</th><th>Observații</th></tr></thead><tbody>${c.TIME_LOSS_DEFS.map(d=>{const x=L.tl[d.key];
   const op=d.fixedOp?`<input value="${esc(x.op)}" readonly>`:`<select data-i="${i}" data-tl="${d.key}" data-f="op"${ro}>${['',...new Set([...c.DEFAULT_OPERATIUNI,x.op])].filter((o,j)=>o||j===0).map(o=>`<option${o===x.op?' selected':''}>${esc(o)}</option>`).join('')}</select>`;
   const dep=d.fixedDep?`<input value="${esc(x.dep)}" readonly>`:`<select data-i="${i}" data-tl="${d.key}" data-f="dep"${ro}>${['',...c.OPRIRI_DEPARTAMENTE].map(o=>`<option${o===x.dep?' selected':''}>${esc(o)}</option>`).join('')}</select>`;
   return `<tr><td>${esc(d.title)}${d.required?' *':''}</td><td><input data-i="${i}" data-tl="${d.key}" data-f="min" inputmode="numeric" value="${esc(x.min)}"${ro}></td><td>${op}</td><td>${dep}</td><td>${d.obs?`<input data-i="${i}" data-tl="${d.key}" data-f="obs" value="${esc(x.obs)}"${ro}>`:'—'}</td></tr>`;}).join('')}</tbody></table></section>`;});
 h+=`<div class="rfMsg" id="rfMsg"></div>`;p.innerHTML=h;p.hidden=false;refreshInfo(lines,u);}
async function refreshInfo(lines,u){for(let i=0;i<lines.length;i++){const el=$('rfInfo'+i);if(!el)continue;const k=u+'|'+lines[i].reper;try{if(!info[k])info[k]=await C().helperInfo(api.sb(),api.user(),u,lines[i].reper);const r=info[k];el.innerHTML=`Din Helper: oțel <b>${esc(r.diametru||'—')}</b> · calitate <b>${esc(r.calitate||'—')}</b> · tact <b>${r.tact_sec||'—'}</b> s · kg/buc forjat <b>${r.kg_buc_forjat||'—'}</b>`+((!r.diametru||!r.tact_sec)?' <span class="rfBad">— lipsește în Helper Data; raportul nu poate trece în Forjate până nu se completează acolo</span>':'');}catch(e){el.textContent='';}}}
function onInput(e){const x=e.target;if(!x.closest('#rfPanel')||!api.canWrite())return;const s=state();
 if(x.dataset.comp){const id=x.dataset.comp;s.comp=s.comp.filter(y=>y!==id);if(x.checked)s.comp.push(id);}
 else if(x.dataset.tl){const L=lineState(+x.dataset.i);L.tl[x.dataset.tl][x.dataset.f]=x.value;}
 else if(x.dataset.k){const L=lineState(+x.dataset.i);L[x.dataset.k]=x.dataset.k==='marcaj'||x.dataset.k==='codcat'||x.dataset.k==='msup'||x.dataset.k==='minf'?x.value.toUpperCase():x.value;}
 else return;api.changed();}

/* ---- salvare în Forjate ---- */
const idBase=docKey=>'rs-'+String(docKey).split(':').pop()+'-';
async function sync(docKey,content){const t=content.templateSnapshot,u=utilajOf(t);if(!u||!C())return null;
 const v=api.valuesOf(t,content.changes,content.date),lines=sheetLines(t,v),head=sheetHead(t,v),team=sheetTeam(t,v),chk=sheetChecklist(t,v);const rf=content.changes.__rf||{lines:[],comp:[]};const c=C();
 const sefs=head.sef?[{post:'Sef echipa',slot:1,name:head.sef,hours:''}]:[];const totOre=lines.reduce((a,_,i)=>a+(num((rf.lines[i]||{}).ore)||8),0)||8;
 const res={ok:[],bad:[]};const base=idBase(docKey);const keep=new Set();
 for(let i=0;i<lines.length;i++){const ln=lines[i],L=rf.lines[i]||{},ore=num(L.ore)||8,share=lines.length>1?ore/totOre:1;const id=base+i;keep.add(id);
  const tl=c.TIME_LOSS_DEFS.map(d=>{const x=(L.tl||{})[d.key]||{min:d.defaultMinute===''?'':String(d.defaultMinute),op:d.op,dep:d.dep,obs:''};return {key:d.key,title:d.title,minute:num(x.min),rawMinute:clean(x.min),operatiune:c.canonicalOperation(x.op||d.op),departament:c.canonicalDepartment(x.dep||''),observatii:d.obs?clean(x.obs):'',required:d.required,altele:!!d.altele};});
  const input={id,created_at:new Date().toISOString(),data:dmy(content.date),schimb:head.schimb,ciocan:u,reper:ln.reper,diametru:'',calitate:'',marcaj:clean(L.marcaj).toUpperCase(),cod_cat_dk:clean(L.codcat).toUpperCase(),cod_cat_marc:'',matrita_sup:clean(L.msup).toUpperCase(),inaltime_sup:num(L.hsup),matrita_inf:clean(L.minf).toUpperCase(),inaltime_inf:num(L.hinf),portmatrita:u==='MP'?head.portmatrita:'',total_ore_lucrate:ore,buc_realizate:ln.buc,rebut:ln.rebut,compresoare:rf.comp||[],time_loss:tl,mp_dd51:chk,source:'rapoarte-sectie',rs_doc:docKey};
  const ops=[...sefs,...team.map(o=>({...o,hours:Math.round(o.hours*share*100)/100}))];
  try{const r=await c.save(api.sb(),api.user(),input,ops);if(r.ok)res.ok.push(ln.reper);else res.bad.push(ln.reper+': '+r.miss.join(', '));}catch(e){res.bad.push(ln.reper+': eroare '+(e.message||e));}}
 try{const old=await c.idsWithPrefix(api.sb(),api.user(),base);for(const id of old)if(!keep.has(id))await c.remove(api.sb(),api.user(),id);}catch(e){}
 return res;}
async function removeDoc(docKey){if(!C())return;try{const ids=await C().idsWithPrefix(api.sb(),api.user(),idBase(docKey));for(const id of ids)await C().remove(api.sb(),api.user(),id);}catch(e){console.warn(e);}}
function report(res){const el=$('rfMsg');if(!res)return '';let m='';if(res.ok.length)m+='Trecut în Forjate: '+res.ok.join(', ')+'. ';if(res.bad.length)m+='NU a trecut în Forjate — '+res.bad.join(' | ');if(el){el.textContent=m;el.className='rfMsg '+(res.bad.length?'bad':'ok');}return m;}

root.RSRF={_t:{sheetLines,sheetTeam,sheetHead,sheetChecklist},attach(a){api=a;document.addEventListener('input',onInput);document.addEventListener('change',onInput);},render(){if(api)render();},isTarget,sync,removeDoc,report};
})(window);
