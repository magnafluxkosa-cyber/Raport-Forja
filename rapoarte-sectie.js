(function(root){
'use strict';
const GROUP=root.RS_GROUP||'maxipresa';
const col=n=>String.fromCharCode(64+n);
// Compact templates (format 2): styles are named once and cells refer to them by name.
function expandTemplate(t){
 if(!t||t.format!==2)return t;
 const cells={},styles=t.styles||{};
 for(let r=1;r<=t.rows;r++)for(let c=1;c<=t.cols;c++)cells[col(c)+r]={v:'',font:{size:9,bold:false,italic:false,color:'#000000'},fill:'#ffffff',align:'left',border:{top:false,bottom:false,left:false,right:false}};
 for(const [addr,spec] of Object.entries(t.cells||{})){const cell=cells[addr];if(!cell)continue;const [v,name,f]=Array.isArray(spec)?spec:[spec];cell.v=v==null?'':String(v);if(f)cell.formula=f;const s=styles[name];if(s){cell.font=Object.assign({size:9,bold:false,italic:false,color:'#000000'},s.font);cell.fill=s.fill;cell.align=s.align;cell.border=Object.assign({top:false,bottom:false,left:false,right:false},s.border);}}
 return Object.assign({},t,{cells,images:t.images||[]});
}
function pageParam(k){const sp=(root.location&&root.location.search)||'';const m=sp.match(new RegExp('[?&]'+k+'=([^&]*)'));return m?decodeURIComponent(m[1]):'';}
function values(t,changes,date){
 const result={},busy=new Set();
 function get(key){
  if(Object.hasOwn(result,key))return result[key];
  if(Object.hasOwn(changes,key))return result[key]=changes[key];
  if(key===t.dateCell)return result[key]=date.split('-').reverse().join('.');
  const cell=t.cells[key];if(!cell)return '';
  if(busy.has(key))throw Error('Referință circulară în model.');busy.add(key);
  let v=cell.v,f=cell.formula;
  if(f){
   f=f.replace(/^=/,'');let m;
   if(f==='SHIFT')v='MP-2500 SCH '+get('B4');
   else if((m=f.match(/^RIGHT\(([A-Z]+\d+),(\d+)\)$/)))v=String(get(m[1])).slice(-Number(m[2]));
   else if((m=f.match(/^SUM\(([A-Z]+)(\d+):\1(\d+)\)$/))) {v=0;for(let r=+m[2];r<=+m[3];r++)v+=Number(get(m[1]+r))||0;}
   else if(/^[A-Z]+\d+$/.test(f))v=get(f);
   else if(f.includes('&'))v=f.split('&').map(x=>x.startsWith('"')?x.slice(1,-1):get(x)).join('');
   else if(/^[A-Z]+\d+(\+[A-Z]+\d+)+$/.test(f))v=f.split('+').reduce((s,k)=>s+(Number(get(k))||0),0);
   else if(/^\d+$/.test(f))v=Number(f);
   else if(!/^TODAY\(\)/.test(f))throw Error('Calcul nesuportat în '+key);
  }
  busy.delete(key);return result[key]=v;
 }
 Object.keys(t.cells).forEach(get);return result;
}
async function workbook(ExcelJS,t,data){
 const wb=new ExcelJS.Workbook();wb.creator='K.A.D';const ws=wb.addWorksheet(t.id.replace(/[\\/?*\[\]:]/g,'-').slice(0,31),{pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:1,margins:{left:.35,right:.35,top:.35,bottom:.35,header:0,footer:0}}});
 t.widths.forEach((v,i)=>ws.getColumn(i+1).width=v);t.heights.forEach((v,i)=>ws.getRow(i+1).height=v);
 for(const [key,c] of Object.entries(t.cells)){
  const d=ws.getCell(key);d.value=data[key]??'';
  if((key===t.dateCell||(t.id==='DD-03'&&key==='G1'))&&/^\d{2}\.\d{2}\.\d{4}$/.test(String(d.value))){const [day,month,year]=d.value.split('.').map(Number);d.value=new Date(Date.UTC(year,month-1,day));d.numFmt='dd.mm.yyyy';}
  d.font={name:'Arial',size:c.font.size,bold:c.font.bold,italic:c.font.italic,color:{argb:'FF'+c.font.color.slice(1)}};
  d.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+c.fill.slice(1)}};d.alignment={horizontal:['left','center','right'].includes(c.align)?c.align:'left',vertical:'middle',wrapText:true};
  d.border=Object.fromEntries(Object.entries(c.border).filter(([,yes])=>yes).map(([side])=>[side,{style:'thin',color:{argb:'FF000000'}}]));
 }
 t.merges.forEach(m=>ws.mergeCells(...m));
 for(const img of t.images){const id=wb.addImage({base64:img.data,extension:img.data.includes('image/png')?'png':'jpeg'});ws.addImage(id,{tl:{col:img.col+img.colOff/(t.widths[img.col]*7+5),row:img.row+img.rowOff/(t.heights[img.row]*4/3)},ext:{width:img.width,height:img.height}});}
 ws.pageSetup.printArea='A1:'+col(t.cols)+t.rows;return wb;
}
if(typeof module!=='undefined'&&module.exports){module.exports={values,workbook,expandTemplate};return;}
const $=id=>document.getElementById(id);let templates,t,changes={},auth,perms,sb,key=null,version=null,dirty=false,busy=false,archiveRows=[],editKey;
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bucharest'}).format(new Date());
const canWrite=()=>!!(key?perms.can_edit:perms.can_add);
const message=text=>$('status').textContent=text;
const current=()=>values(t,changes,$('date').value);
let planRows=null;
/* Planificare Forjă poate avea mai multe rânduri pe aceeași zi (al doilea reper / alt utilaj pe rândul 2): le unesc pe zi, pe fiecare utilaj primul reper completat */
let _pmSrc=null,_pmOut=[];function planMergedRows(){if(_pmSrc===planRows)return _pmOut;_pmSrc=planRows;const by=new Map();for(const r of planRows||[]){if(!r||!r.data)continue;let m=by.get(r.data);if(!m){m={...r,slots:{}};by.set(r.data,m);}for(const [k,v] of Object.entries(r.slots||{})){const cur=m.slots[k];const has=x=>String(x?.reper||'').trim()!==''||Number(x?.planificat)>0;if(!cur||(!has(cur)&&has(v)))m.slots[k]=v;}}_pmOut=Array.from(by.values()).sort((a,b)=>a.data.localeCompare(b.data));return _pmOut;}
function nextMpReper(date){if(!planRows||!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return '';const d=Date.parse(date+'T00:00:00Z');for(let i=1;i<=14;i++){const x=new Date(d+i*864e5).toISOString().slice(0,10);const rep=String(planMergedRows().find(r=>r.data===x)?.slots?.MP?.reper??'').trim();if(rep)return rep;}return '';}
const DD03_SLOTS={'5T CH':'5 T CHINA','1,25 T':'1,25 T','2,5 T':'2,5 T','3T-BR':'3 T BR','3T ZR':'3 T ZR'};
const ZILE_RO=['Duminică','Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă'];
const DD03_HOLIDAYS=new Set(['2026-01-01','2026-01-02','2026-01-24','2026-04-10','2026-04-13','2026-05-01','2026-06-01','2026-08-15','2026-11-30','2026-12-01','2026-12-25','2026-12-26','2027-01-01','2027-01-02','2027-01-24','2027-04-30','2027-05-01','2027-05-03','2027-06-01','2027-06-20','2027-06-21','2027-08-15','2027-11-30','2027-12-01','2027-12-25','2027-12-26']);
const dd03Workday=iso=>{const wd=new Date(iso+'T12:00:00').getDay();return wd>0&&wd<6&&!DD03_HOLIDAYS.has(iso);};
const dd03SlotPlanned=(r,k)=>{const x=r?.slots?.[k];return String(x?.reper||'').trim()!==''||Number(x?.planificat)>0;};
const dd03Planned=r=>Object.values(DD03_SLOTS).some(k=>dd03SlotPlanned(r,k));
let dd03Meta={};
const isLineCell=addr=>!!(t&&t.line&&Object.values(t.line.cells).includes(addr));
const isDdLabel=addr=>isLineCell(addr)||!!(t&&t.id==='DD-03'&&addr[0]==='A'&&Object.keys(DD03_SLOTS).includes(String(t.cells?.[addr]?.v??'').trim()));
function dd03Fill(data){
 dd03Meta={};
 if(!planRows||!$('date').value)return;
 const dv=$('date').value;const iso=/^\d{4}-\d{2}-\d{2}$/.test(dv)?dv:dv.split('.').reverse().join('-');
 const rows=planMergedRows();
 
 const target=rows.find(r=>r.data>iso&&dd03Workday(r.data)&&dd03Planned(r))||null;
 const dayLine=target?ZILE_RO[new Date(target.data+'T12:00:00').getDay()]+' '+target.data.split('-').reverse().join('.'):'';
 for(const [label,slot] of Object.entries(DD03_SLOTS)){
  const found=Object.keys(t.cells).find(a=>a[0]==='A'&&String(t.cells[a]?.v??'').trim()===label);
  if(!found)continue;
  const r=found.slice(1);const labelAddr='A'+r,contentAddr='B'+r;
  data[labelAddr]=t.cells[labelAddr]?.v??label;
  const tgt=String(target?.slots?.[slot]?.reper||'').trim();
  let prev='';for(let i=rows.length-1;target&&i>=0;i--){if(rows[i].data>=target.data)continue;const v=String(rows[i].slots?.[slot]?.reper||'').trim();if(v){prev=v;break;}}
  const warn=tgt&&prev&&prev!==tgt?'ATENȚIE: urmează schimbare de reper':'';
  const day=dayLine;
  dd03Meta[contentAddr]={reper:tgt,warn,day};
  if(!(contentAddr in changes))data[contentAddr]=[tgt,warn].filter(Boolean).join('\n');
 }
 const todayRow=rows.find(r=>r.data===iso)||null;
 const working=Object.entries(DD03_SLOTS).filter(([label,slot])=>todayRow&&dd03SlotPlanned(todayRow,slot)).map(([label])=>label);
 ['A20','A27','A34'].forEach((addr,i)=>{if(!(addr in changes))data[addr]=working[i]||'';});
}
async function loadPlan(){try{const {data,error}=await sb.from('rf_documents').select('content').eq('doc_key','planificare-forja').maybeSingle();if(error)throw error;planRows=data?.content?.rows||null;if(t&&(t.id==='DD-51'||t.id==='DD-03'||t.line||t.dd51))render();}catch(e){planRows=null;message('Planificarea forja nu s-a putut încărca: '+(e?.message||e));}}
function controls(){for(const id of ['save','new','export','print','template','date','name'])$(id).disabled=busy||(['export','print'].includes(id)?!perms.can_export:id==='new'||id==='template'?!perms.can_add:!canWrite());}
function changed(){dirty=true;stashDraft();message('Modificări nesalvate.');}
const draftKey=(id,d)=>'rapoarte-sectie:'+GROUP+':draft:'+id+':'+d;
let draftTimer=null,curDate='';
function stashDraft(){if(!t||key||!canWrite())return;clearTimeout(draftTimer);const id=t.id,d=$('date').value,payload={changes:{...changes},name:$('name').value};draftTimer=setTimeout(()=>{writeDraft(id,d,payload).catch(()=>{});},600);}
async function writeDraft(id,d,payload){const doc_key=draftKey(id,d);const content={schema:'draft',template:id,date:d,changes:payload.changes||{},name:payload.name||''};const updated_at=new Date().toISOString();const {data,error}=await sb.from('rf_documents').update({content,updated_at}).eq('doc_key',doc_key).select('doc_key');if(error)throw error;if(!data?.length){const {error:insErr}=await sb.from('rf_documents').insert({doc_key,content,updated_at});if(insErr)throw insErr;}}
function clearDraft(){if(!t||!sb||!canWrite())return;clearTimeout(draftTimer);writeDraft(t.id,$('date').value,{changes:{},name:''}).catch(()=>{});}
async function loadDraft(){try{const {data}=await sb.from('rf_documents').select('content').eq('doc_key',draftKey(t.id,$('date').value)).maybeSingle();const c=data?.content;return Object.keys(c?.changes||{}).length?c:null;}catch(e){return null;}}
let cellEls={},editingAddr=null;
function parseAddr(a){const m=String(a).match(/^([A-Z])(\d+)$/);return m?{c:m[1].charCodeAt(0)-64,r:+m[2]}:null;}
function nextEditable(addr,dr,dc){const p=parseAddr(addr);if(!p)return null;let c=p.c,r=p.r;for(let i=0;i<400;i++){c+=dc;r+=dr;if(c<1||r<1||c>t.cols||r>t.rows)return null;const a=col(c)+r;if(cellEls[a])return a;}return null;}
function focusCell(addr){const el=addr&&cellEls[addr];if(el)el.focus();}
const fmtH=(addr,v)=>{if(!t||!t.mat||(addr!==t.mat.hsup&&addr!==t.mat.hinf))return v;const n=String(v).replace(/^\s*H\s*/i,'').replace(/\s*mm\s*$/i,'').trim();return /^\d+([.,]\d+)?$/.test(n)?'H '+n+' mm':v;};
function commitInline(addr,raw,next){if(editingAddr!==addr)return;editingAddr=null;const v=fmtH(addr,String(raw??'').trim());if(v!==String(current()[addr]??'')){if(v==='')delete changes[addr];else changes[addr]=/^-?\d+([.,]\d+)?$/.test(v)&&!/^0\d/.test(v)?Number(v.replace(',','.')):v;autoTeamOre(addr);changed();if(repCell(addr)){if(v==='')delete changes.E6;else fillNorma(v);}}render();focusCell(next||addr);}
function cancelInline(addr){if(editingAddr!==addr)return;editingAddr=null;render();focusCell(addr);}
let teamNames=[],teamNamesAt=0,reperNames=[],reperNamesAt=0;
async function fillNorma(reper){if(GROUP!=='forja'||!sb||!t)return;const utilaj=String(t.title||'').replace(/^DD-51\s*·\s*/,'').trim();try{const {data,error}=await sb.from('rf_norme_forja').select('norma').eq('utilaj',utilaj).eq('reper',reper).maybeSingle();if(error)throw error;if(!data||data.norma==null)return;if(String(changes.B8||'')!==reper)return;changes.E6=Number(data.norma);changed();if(!editingAddr)render();}catch(e){message('Norma nu s-a încărcat: '+(e.message||e));}}
function repCell(addr){return GROUP==='forja'&&addr==='B8'&&!!t&&t.id==='DD-51';}
async function loadReperNames(force){if(GROUP!=='forja'||!sb)return;if(!force&&reperNames.length&&Date.now()-reperNamesAt<60000)return;try{const {data,error}=await sb.from('rf_helper_repere_forjate').select('reper_forjat,is_active').eq('is_active',true);if(error)throw error;reperNames=[...new Set((data||[]).map(r=>String(r.reper_forjat||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ro',{numeric:true}));reperNamesAt=Date.now();}catch(e){message('Lista de repere nu s-a încărcat: '+(e.message||e));}}
const TEAM_HDR=/^(GENERATOR|APLATIZARE|CIOCANAR|AJUTOR CIOCANAR|MARCARE|LAMINOR|PRESA|FORJOR CIOCANAR|DEBAVURARE|CALIBRARE|ALTII|ALȚII):?$/i;let teamSetT=null,teamSet=new Set(),teamBlk={};
/* ORE automat pe echipă: 1 om = 8, 2 = 4, 3 = 8/3, 4 = 2 (se pot corecta de mână după) */
function autoTeamOre(addr){if(!teamCell(addr))return;const b=teamBlk[addr];if(!b||!b.oreCol)return;const d=current();const filled=b.rows.filter(r=>String(changes[b.col+r]??'').trim());const n=filled.length;b.rows.forEach(r=>{const oa=b.oreCol+r;if(filled.includes(r))changes[oa]=Math.round(800/n)/100;else delete changes[oa];});}
function teamCell(addr){if(!t||!t.cells[addr]||!/^DD-51/.test(t.id))return false;if(/^\d+:$/.test(String(t.cells[addr].v||'').trim()))return true;
 if(teamSetT!==t){teamSetT=t;teamSet=new Set();teamBlk={};for(const [a,c] of Object.entries(t.cells)){if(!TEAM_HDR.test(String(c.v||'').trim()))continue;const m=a.match(/^([A-Z]+)(\d+)$/);const blk=[];for(let r=+m[2]+1;r<=+m[2]+4;r++){const x=t.cells[m[1]+r];if(!x)break;const v=String(x.v||'').trim();if(v&&!/^\d+:$/.test(v))break;teamSet.add(m[1]+r);blk.push(r);}const oc=Object.keys(t.cells).find(k=>k.endsWith(m[2])&&/^ORE:?$/i.test(String(t.cells[k].v||'').trim()));const oreCol=oc?oc.replace(/\d+$/,''):'';blk.forEach(r=>teamBlk[m[1]+r]={col:m[1],rows:blk,oreCol});}}
 return teamSet.has(addr);}
/* căutare nume: fiecare cuvânt scris trebuie să fie începutul unui cuvânt din nume, în orice ordine (DANIEL → HORVATH DANIEL) */
function nameMatches(q){const ws=q.split(/[\s.\-]+/).filter(Boolean);if(!ws.length)return teamNames.slice();const hit=teamNames.filter(n=>{const parts=normName(n).split(/[\s.\-]+/);return ws.every(w=>parts.some(p=>p.startsWith(w)));});return hit.sort((a,b)=>(normName(b).startsWith(q)?1:0)-(normName(a).startsWith(q)?1:0)||a.localeCompare(b,'ro'));}
function normName(x){return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();}
async function loadTeamNames(force){if(!sb)return;if(!force&&teamNames.length&&Date.now()-teamNamesAt<60000)return;try{const {data,error}=await sb.from('rf_documents').select('content').eq('doc_key','pontaj-forja').maybeSingle();if(error)throw error;const ops=(data&&data.content&&data.content.operators)||[];teamNames=[...new Set(ops.filter(o=>o&&o.department===(GROUP==='forja'?'FORJA':'MAXIPRESA')&&!o.end_month&&o.name).map(o=>String(o.name).trim()))].sort((a,b)=>a.localeCompare(b,'ro'));teamNamesAt=Date.now();}catch(e){message('Lista de operatori nu s-a încărcat: '+(e.message||e));}}
async function startInline(addr,initial){if(editingAddr===addr||!canWrite()||reperAddr(addr))return;const td=cellEls[addr];if(!td)return;const team=teamCell(addr)||repCell(addr);editingAddr=addr;const div=td.querySelector('.text');if(div)div.style.display='none';const inp=document.createElement('input');inp.type='text';inp.className='cellInput';if(dd51Cfg()&&addr===dd51Cfg().reper){if(!forjRows)loadForjate();let dl=$('dd51Rep');if(!dl){dl=document.createElement('datalist');dl.id='dd51Rep';document.body.append(dl);}dl.replaceChildren(...dd51Repere().map(x=>new Option(x)));inp.setAttribute('list','dd51Rep');inp.autocomplete='off';}inp.value=initial!==undefined?initial:(team?(addr in changes?String(changes[addr]):''):String(current()[addr]??''));const align=t.cells[addr].align;inp.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;outline:2px solid #267eb6;outline-offset:-2px;margin:0;padding:0 3px;background:#fff;color:#1d4ed8;font:bold 16px "Segoe Print","Comic Sans MS",cursive;box-sizing:border-box;text-align:'+(align==='center'?'center':align==='right'?'right':'left')+';';let sug=null,items=[],idx=0;const closeList=()=>{if(sug){sug.remove();sug=null;}items=[];};const paint=()=>{if(!team)return;const q=normName(inp.value);items=repCell(addr)?reperNames.filter(n=>normName(n).startsWith(q)):nameMatches(q);if(idx>=items.length)idx=0;if(!items.length){closeList();return;}if(!sug){sug=document.createElement('div');sug.className='teamSug';sug.style.cssText='position:absolute;top:100%;left:0;min-width:100%;max-height:220px;overflow:auto;background:#fff;border:1px solid #267eb6;z-index:20;font:14px Arial,sans-serif;color:#000;box-shadow:0 4px 12px #0003;';td.append(sug);}sug.replaceChildren(...items.map((n,i)=>{const d=document.createElement('div');d.textContent=n;d.style.cssText='padding:4px 8px;cursor:pointer;background:'+(i===idx?'#dbeafe':'#fff')+';';d.onmousedown=e=>{e.preventDefault();commitInline(addr,n,addr);};return d;}));};inp.oninput=()=>{idx=0;paint();};inp.onkeydown=e=>{e.stopPropagation();const k=e.key;const open=!!(team&&sug&&items.length);if(open&&(k==='ArrowDown'||k==='ArrowUp')){e.preventDefault();idx=(idx+(k==='ArrowDown'?1:-1)+items.length)%items.length;paint();return;}if(open&&(k==='Enter'||k==='Tab')){e.preventDefault();const pick=items[idx];commitInline(addr,pick,k==='Tab'?nextEditable(addr,0,e.shiftKey?-1:1):nextEditable(addr,1,0));return;}if(open&&k==='Escape'){e.preventDefault();closeList();return;}if(k==='Enter'||k==='ArrowDown'){e.preventDefault();commitInline(addr,inp.value,nextEditable(addr,1,0));}else if(k==='ArrowUp'){e.preventDefault();commitInline(addr,inp.value,nextEditable(addr,-1,0));}else if(k==='Tab'){e.preventDefault();commitInline(addr,inp.value,nextEditable(addr,0,e.shiftKey?-1:1));}else if(k==='ArrowRight'&&inp.selectionStart===inp.value.length){e.preventDefault();commitInline(addr,inp.value,nextEditable(addr,0,1));}else if(k==='ArrowLeft'&&inp.selectionStart===0&&inp.selectionEnd===0){e.preventDefault();commitInline(addr,inp.value,nextEditable(addr,0,-1));}else if(k==='Escape'){e.preventDefault();cancelInline(addr);}};inp.onblur=()=>commitInline(addr,inp.value,null);td.append(inp);inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);if(team){await(repCell(addr)?loadReperNames(false):loadTeamNames(false));if(editingAddr===addr)paint();}}
function cellKey(e,addr){if(editingAddr===addr)return;const k=e.key;const dirs={ArrowDown:[1,0],ArrowUp:[-1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]};if(dirs[k]){e.preventDefault();focusCell(nextEditable(addr,dirs[k][0],dirs[k][1]));return;}if(k==='Enter'){e.preventDefault();if(reperAddr(addr)||depAddr(addr))edit(addr);else startInline(addr);return;}if(reperAddr(addr)||depAddr(addr))return;if(k==='Delete'||k==='Backspace'){if(addr in changes){e.preventDefault();delete changes[addr];autoTeamOre(addr);changed();render();focusCell(addr);}return;}if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();startInline(addr,k);}}

const LINE_OPT={
 '2,5 T':{label:'2,5 T Brăila',ciocan:'CM-2,5 T Brăila · 1200±30 °C',gen:'E1000',apl:'PKZ-400 III',deb:'IMV DFL40 · Temp. min. 950 °C',cal:'PKZ-400 II (rezervă J31-315) · Temp. min. 950 °C'},
 '3,15 T Br · Elind 900':{label:'3,15 T Brăila · Elind 900 kW',ciocan:'CM-3,15 T Brăila · 1200±30 °C',gen:'E900',apl:'VSS 250',deb:'Selini 400 · Temp. min. 950 °C',cal:'Selini 630 · Temp. min. 950 °C'},
 '3,15 T Br · Elind 1000':{label:'3,15 T Brăila · Elind 1000 kW',ciocan:'CM-3,15 T Brăila · 1200±30 °C',gen:'E1000BR',apl:'J31-250',deb:'Selini 400 · Temp. min. 950 °C',cal:'Selini 630 · Temp. min. 950 °C'},
 '3 T ZR':{label:'3 T ZR · Elind 900 kW',ciocan:'CM-3 T ZR · 1200±30 °C',gen:'E900',apl:'VSS 250',deb:'Selini 400 · Temp. min. 950 °C',cal:'Selini 630 · Temp. min. 950 °C'}};
const LINE_FAM={
 '65':{opts:['2,5 T','3,15 T Br · Elind 900','3,15 T Br · Elind 1000','3 T ZR'],gen:{E1000:['Elind 1000 kW (linia 2,5 T) · Ind Ø65/□60','Tact 16 s · Reglaj 615 V · Temp. 1230±30 °C'],E900:['Elind 900 kW · Ind Ø72','Tact 16 s · Reglaj 880 V · Temp. 1250±30 °C'],E1000BR:['Elind 1000 kW (linia 3,15 T Br) · Ind Ø65/□60','Tact 16 s · Reglaj 615 V · Temp. 1230±30 °C']}},
 '71':{opts:['2,5 T','3,15 T Br · Elind 900','3,15 T Br · Elind 1000','3 T ZR'],gen:{E1000:['Elind 1000 kW (linia 2,5 T) · Ind Ø72/□65','Tact 17 s · Reglaj 735 V · Temp. 1230±30 °C'],E900:['Elind 900 kW · Ind Ø72','Tact 17 s · Reglaj 890 V · Temp. 1250±30 °C'],E1000BR:['Elind 1000 kW (linia 3,15 T Br) · Ind Ø72/□65','Tact 17 s · Reglaj 735 V · Temp. 1230±30 °C']}},
 '80':{opts:['3,15 T Br · Elind 900','3,15 T Br · Elind 1000','3 T ZR'],gen:{E900:['Elind 900 kW · Ind Ø72','Tact 23 s · Reglaj 750 V · Temp. 1250±30 °C'],E1000BR:['Elind 1000 kW (linia 3,15 T Br) · Ind Ø80','Tact 25 s · Reglaj 850 V · Temp. 1200±30 °C']}}};
const PLAN_SLOT={'2,5 T':'2,5 T','3 T BR':'3,15 T Br · Elind 900','3 T ZR':'3 T ZR'};
const lOpt=(tt,k)=>tt&&tt.line&&tt.line.vars?tt.line.vars[k]:LINE_OPT[k];const lOpts=tt=>tt.line.vars?(tt.line.opts||Object.keys(tt.line.vars)):LINE_FAM[tt.line.fam].opts;
function lineValues(t,key){if(t.line.vars)return Object.assign({},(t.line.vars[key]||{}).vals);const o=LINE_OPT[key],fam=LINE_FAM[t.line.fam];const g=fam.gen[o.gen]||['',''];const c=t.line.cells;return {[c.inc]:g[0],[c.par]:g[1],[c.apl]:o.apl,[c.mat]:o.ciocan,[c.deb]:o.deb,[c.cal]:o.cal};}
function plannedLine(t){if(!planRows||!t.line||t.line.vars)return '';const d=$('date').value;const row=planMergedRows().find(r=>r.data===d);if(!row)return '';const base=String(t.line.reper||'').slice(0,8);for(const [slot,key] of Object.entries(PLAN_SLOT)){const rep=String(row.slots?.[slot]?.reper||'').replace(/\s/g,'');if(base&&rep.startsWith(base)&&lOpts(t).includes(key))return key;}return '';}
function setLine(key,mark){if(!t.line||!lOpt(t,key))return;Object.assign(changes,lineValues(t,key));changes.__ciocan=key;if(mark)changed();}
function syncLineUI(){let box=$('lineBox');if(!box){box=document.createElement('label');box.id='lineBox';box.style.cssText='display:flex;flex-direction:column;gap:4px;font-weight:600;font-size:13px;margin-left:8px';box.textContent='Ciocan / linie';const s=document.createElement('select');s.id='lineSel';s.style.cssText='padding:8px;min-width:230px;font:inherit;font-weight:600;border:2px solid #267eb6;border-radius:6px';box.append(s);$('date').closest('label')?.after(box)||$('date').after(box);s.onchange=()=>{if(!canWrite())return;setLine(s.value,true);render();message('Itinerarul a fost actualizat pentru '+lOpt(t,s.value).label+'.');};}
 const sel=$('lineSel');if(!t||!t.line){box.hidden=true;return;}box.hidden=false;sel.disabled=!canWrite();box.firstChild.nodeValue=t.line.vars?(t.line.title||'Variantă'):'Ciocan / linie';
 const opts=lOpts(t);if(sel.dataset.fam!==(t.line.fam||t.id)){sel.replaceChildren(...opts.map(k=>new Option(lOpt(t,k).label,k)));sel.dataset.fam=(t.line.fam||t.id);}
 if(!changes.__ciocan){const k=plannedLine(t)||t.line.def;if(k!==t.line.def)setLine(k,false);else changes.__ciocan=k;}
 sel.value=changes.__ciocan;}


let forjRows=null,forjLoading=null;
const CIOCAN_OF={'2,5 T':'2,5 T','3,15 T Br · Elind 900':'3 T BR','3,15 T Br · Elind 1000':'3 T BR','3 T ZR':'3 T ZR'};
const normRep=x=>String(x||'').toUpperCase().replace(/^SK-/,'').replace(/\s/g,'');
const pDate=x=>{const m=String(x||'').match(/^(\d{2})\.(\d{2})\.(\d{4})$/);return m?m[3]+'-'+m[2]+'-'+m[1]:String(x||'');};
function loadForjate(){if(forjRows||forjLoading)return forjLoading;forjLoading=(async()=>{try{const y=new Date().getFullYear();const {data,error}=await sb.from('rf_documents').select('content->rows').eq('doc_key','forjate:'+y).maybeSingle();if(error)throw error;forjRows=(data?.rows||[]).filter(r=>r&&r.reper&&(r.matrita_sup||r.matrita_inf));if(t&&(t.mat||t.dd51mat))render();}catch(e){forjRows=[];message('Matrițele din Forjate nu s-au încărcat: '+(e.message||e));}})();return forjLoading;}
function lastMat(tt){if(!forjRows)return null;const keys=(tt.repKeys&&tt.repKeys.length?tt.repKeys:[tt.reper]).filter(Boolean).map(normRep);if(!keys.length)return null;const cio=tt.line&&!tt.line.vars?CIOCAN_OF[changes.__ciocan||tt.line.def]:(tt.ciocan||'');let best=null;for(const r of forjRows){const rr=normRep(r.reper);if(!rr||!keys.some(rep=>rr===rep||rr.startsWith(rep)||rep.startsWith(rr)))continue;const score=(cio&&r.ciocan===cio?1:0);const d=pDate(r.data);if(!best||score>best.s||(score===best.s&&d>best.d))best={s:score,d,r};}return best&&best.r;}
let forjPrev=null;function loadPrevForjate(){if(forjPrev)return;forjPrev='loading';(async()=>{try{const y=new Date().getFullYear()-1;const {data}=await sb.from('rf_documents').select('content->rows').eq('doc_key','forjate:'+y).maybeSingle();forjRows=forjRows.concat((data?.rows||[]).filter(r=>r&&r.reper&&(r.matrita_sup||r.matrita_inf)));forjPrev='ok';if(t&&(t.mat||t.dd51mat))render();}catch(e){forjPrev='err';}})();}
let sclRows=null,sclLoading=null;
const normU=x=>String(x||'').toUpperCase().replace(/\./g,',').replace(/\s+/g,' ').trim();
const DD51_U={'DD-51-5TCH':'5 T CHINA','DD-51-3TZR':'3 T ZR','DD-51-2-5T':'2,5 T','DD-51-3-15TBR':'3 T BR','DD-51-1-25T':'1,25 T'};
/* matrițele în producție: întâi din „Pregătire SDV” (fișe intrate în producție sau bifate „Lucrează”, fără matrițele trimise la regravat), apoi din scl_v_scule */
function fiseSdvRows(docs,mat){const out=[];const all=[];docs.forEach(d=>Object.entries(d?.jobs||{}).forEach(([id,f])=>all.push([id,f])));
 const inv=(mat&&mat.st)||{};const fam=u=>u==='MP'?'MP':'C';const nR=r=>String(r||'').toUpperCase().replace(/\s+/g,'').trim();
 const on=f=>{const st=f?.st;if(!st||st.endAt||st.dest?.end)return false;return st.dest?.rol==='productie'||!!st.lucr||(!!st.lucrA&&st.dest?.rol!=='rezerva');};
 const since=f=>String(f.st.dest?.rol==='productie'?f.st.dest.d:(f.st.lucr?.d||f.st.lucrA||f.st.dest?.d||f.meta?.d1||''));
 all.filter(([,f])=>on(f)).sort((a,b)=>since(b[1]).localeCompare(since(a[1]))).forEach(([id,f])=>{
  const st=f.st,u=st.dest?.u||st.lucr?.u||f.meta?.u||'',v=st.DD121||{},rep=f.meta?.rep||'';
  const add=(r,p,l,h)=>{if(!l)return;const L=String(l).toUpperCase().trim();const k=fam(u)+'|'+nR(r)+'|'+(p==='sup'?'S':'I')+'|'+L;const s=inv[k];
   if(s&&(s.st==='trimis'||s.st==='cas'))return;const hh=(h&&String(h).trim())||(s&&s.h)||'';
   out.push({cod_unic:'fisa:'+id,reper:r,pozitie:p,litera:L,inaltime:hh?String(hh).replace(',','.'):null,locatie:u,stare:'montată',src:'pregatire-sdv',marcaj:String(st.marcaj||'').trim()});};
  if(u!=='MP'){add(rep,'sup',v.S_lit,v.S_h);add(rep,'inf',v.I_lit,v.I_h);return;}
  const n=(st.mahle?2:3)+(st.xf||0);const ph=k=>({S:v['F'+k+'S_lit'],I:v['F'+k+'I_lit'],hS:v['F'+k+'S_g']||v['F'+k+'S_c'],hI:v['F'+k+'I_g']||v['F'+k+'I_c']});
  let last=0;for(let k=n;k>=1;k--){const x=ph(k);if(x.S||x.I){last=k;break;}}
  if(!st.mahle&&(v.z2||v.z3)){[[2,v.z2],[3,v.z3]].forEach(([k,r])=>{if(!r)return;const x=ph(k);add(r,'sup',x.S,x.hS);add(r,'inf',x.I,x.hI);});}
  if(last){const x=ph(last);add(rep,'sup',x.S,x.hS);add(rep,'inf',x.I,x.hI);}});
 return out;}
function loadScl(){if(sclRows||sclLoading)return;sclLoading=(async()=>{let a=[],b=[];const y=new Date().getFullYear();
 try{const {data}=await sb.from('rf_documents').select('doc_key,content').in('doc_key',['scularie-sdv:fise:'+y,'scularie-sdv:fise:'+(y-1),'scularie-sdv:matrite']);const rows=data||[];const mat=rows.find(r=>r.doc_key==='scularie-sdv:matrite')?.content||null;a=fiseSdvRows(rows.filter(r=>r.doc_key!=='scularie-sdv:matrite').map(r=>r.content),mat);}catch(e){a=[];}
 try{const {data,error}=await sb.from('scl_v_scule').select('cod_unic,reper,pozitie,litera,inaltime,locatie,stare').eq('stare','montată');if(error)throw error;b=data||[];}catch(e){b=[];}
 sclRows=a.concat(b);if(t)render();})();}
// matrițele predate de sculărie pe un ciocan pentru un reper: {sup,inf} sau null
function sclMounted(keys,u){if(!sclRows)return null;const k=keys.map(normRep).filter(Boolean);if(!k.length)return null;if(!u&&GROUP==='maxipresa')u='MP';
 const ok=r=>{const rr=normRep(r.reper);return k.some(x=>rr===x||rr.startsWith(x)||x.startsWith(rr))&&(!u||normU(r.locatie)===normU(u));};
 const sup=sclRows.find(r=>ok(r)&&r.pozitie==='sup'),inf=sclRows.find(r=>ok(r)&&r.pozitie==='inf');return sup||inf?{sup,inf}:null;}
const hTxt=h=>h!=null&&h!==''?'H '+String(h).replace('.',',')+' mm':'';
function setAuto(want){const auto=changes.__auto||{};for(const [a,x] of Object.entries(want)){if(!(a in changes)||auto[a]===changes[a]){if(x){changes[a]=x;auto[a]=x;}else if(a in changes&&auto[a]===changes[a]){delete changes[a];delete auto[a];}}}changes.__auto=auto;}
const dd51Cfg=()=>t&&(t.dd51||(t.id==='DD-51'&&GROUP==='maxipresa'?{reper:'B9',slot:'MP',clear:true,plan:'C9'}:null));
/* DD-51 Forjă: „BUNE:” și „REBUT:” au acum căsuța lor; ce era scris peste etichetă („BUNE:430”) se mută în căsuța de cantitate */
function dd51BuneRebut(){const c=t&&t.dd51;if(GROUP!=='forja'||!c||!c.bune)return;[['D9',c.bune],['D11',c.rebut]].forEach(([old,nw])=>{if(!(old in changes))return;const m=String(changes[old]).match(/-?\d+(?:[.,]\d+)?/g);if(m&&!(nw in changes))changes[nw]=m[m.length-1].replace(',','.');delete changes[old];});}
/* rebutul scris de operator: roșu (Forjă și Maxipresa) */
const isRebutAddr=a=>!!t&&((GROUP==='forja'&&/^DD-51-/.test(t.id||'')&&t.dd51&&(a===t.dd51.rebut||(t.__l2on&&a==='E12')))||(GROUP==='maxipresa'&&t.id==='DD-51'&&/^F(9|10)$/.test(a)));
/* reperele din Planificare forjă pentru ziua și utilajul raportului — pot fi 2 (rânduri separate în planificare) */
function dd51PlanItems(cfg){const d=$('date').value;const iso=/^\d{4}-\d{2}-\d{2}$/.test(d)?d:d.split('.').reverse().join('-');const out=[];
 for(const r of planRows||[]){if(!r||r.data!==iso)continue;const x=r.slots?.[cfg.slot];const rep=String(x?.reper||'').trim();if(!rep)continue;const pl=Number(x?.planificat)||0;const ex=out.find(o=>o.rep===rep);if(ex)ex.pl+=pl;else out.push({rep,pl});}
 return out;}
/* al doilea reper: Maxipresa are deja rândul 10; la Forjă se scrie sub primul, cu planificat / bune / rebut separate („2:”) */
const DD51_2ND=cfg=>GROUP==='maxipresa'?{reper:'B10',plan:'C10'}:{reper:'B10',plan:'E7'};
/* Forjă: când sunt 2 repere, foaia DD-51 primește căsuțe separate: REPER 2, PLANIF. 2, BUNE 1/2, REBUT 1/2 */
function dd51Layout2(on){if(GROUP==='maxipresa')return dd51Layout2Mp(on);if(GROUP!=='forja'||!t||!t.dd51||!/^DD-51-/.test(t.id||''))return;
 if(!t.__l1)t.__l1={merges:JSON.parse(JSON.stringify(t.merges||[])),cells:{}};const L=t.__l1;
 const SET={A10:['REPER 2','s14'],B10:[null,'s15'],D6:['PLANIF. 1:','s11'],D7:['PLANIF. 2:','s11'],E7:[null,'s12'],D9:['BUNE 1:','s16'],D10:['BUNE 2:','s16'],E10:[null,'sBuneV'],D11:['REBUT 1:','s11'],D12:['REBUT 2:','s11'],E12:[null,'sRebutV']};
 const UNM=[[9,4,10,4],[9,5,10,5],[11,4,12,4],[11,5,12,5]];const isOn=!!t.__l2on;if(on===isOn)return;
 if(on){const st=t.styles||{};Object.keys(SET).forEach(a=>{if(!(a in L.cells))L.cells[a]=t.cells[a]?JSON.parse(JSON.stringify(t.cells[a])):null;const c=Object.assign({v:''},t.cells[a]?JSON.parse(JSON.stringify(t.cells[a])):{});if(SET[a][0]!=null)c.v=SET[a][0];const y=st[SET[a][1]];if(y){c.font=Object.assign({size:9,bold:false,italic:false,color:'#000000'},y.font);c.fill=y.fill;c.align=y.align;c.border=Object.assign({top:false,bottom:false,left:false,right:false},y.border);}t.cells[a]=c;});
  t.merges=(t.merges||[]).filter(m=>!UNM.some(u=>u.join()===m.join()));}
 else{Object.entries(L.cells).forEach(([a,c])=>{if(c)t.cells[a]=JSON.parse(JSON.stringify(c));else delete t.cells[a];});t.merges=JSON.parse(JSON.stringify(L.merges));}
 t.__l2on=on;}
/* Maxipresa: rândul 10 devine un rând complet, la fel ca rândul 9 (utilaj · reper · planificat · realizat · conforme · rebut · în analiză) */
function dd51Layout2Mp(on){if(!t||t.id!=='DD-51')return;if(!t.__l1)t.__l1={merges:JSON.parse(JSON.stringify(t.merges||[])),cells:{}};const L=t.__l1;const isOn=!!t.__l2on;if(on===isOn)return;
 const cols=['A','B','C','D','E','F','G'];
 if(on){cols.forEach(c=>{const a=c+'10';if(!(a in L.cells))L.cells[a]=t.cells[a]?JSON.parse(JSON.stringify(t.cells[a])):null;const src=t.cells[c+'9'];if(!src)return;const x=JSON.parse(JSON.stringify(src));x.v=c==='A'?src.v:'';delete x.formula;t.cells[a]=x;});}
 else{Object.entries(L.cells).forEach(([a,c])=>{if(c)t.cells[a]=JSON.parse(JSON.stringify(c));else delete t.cells[a];});}
 t.__l2on=on;}
/* al doilea reper al zilei pe un utilaj: din DD-51 deschis (rândul 10 / REPER 2) sau din Planificare */
function dayReper2(slot){if(t&&/^DD-51/.test(t.id)&&(!slot||(dd51Cfg()||{}).slot===slot)){const v=String(current()['B10']??'').trim();if(v)return v;}
 const cfg=slot?{slot}:dd51Cfg()||{slot:GROUP==='maxipresa'?'MP':''};const it=dd51PlanItems(cfg);return it[1]?it[1].rep:'';}
function dd51Plan(){const cfg=dd51Cfg();if(!cfg||!planRows)return;const items=dd51PlanItems(cfg);const a=cfg.reper;const two=DD51_2ND(cfg);
 const want={};const first=items[0],second=items[1];
 if(cfg.clear&&!first){want[a]='';}else if(first){want[a]=first.rep;if(cfg.plan)want[cfg.plan]=first.pl>0?first.pl:'';}
 want[two.reper]=second?second.rep:'';want[two.plan]=second&&second.pl>0?second.pl:'';
 dd51Layout2(!!second||!!String(changes[two.reper]||'').trim());
 const auto=changes.__auto||{};for(const [k,x] of Object.entries(want)){if(!(k in changes)||auto[k]===changes[k]){if(x!==''&&x!=null){changes[k]=x;auto[k]=x;}else if(k in changes&&auto[k]===changes[k]){if(k===a&&cfg.clear){changes[k]='';auto[k]='';}else{delete changes[k];delete auto[k];}}}}changes.__auto=auto;}
/* DD-03 Forjă: în fiecare bloc „Raportare probleme” se scrie singur utilajul (ciocanele care lucrează în zi, în ordine), ca problemele să ajungă la utilajul corect */
function dd03Utilaje(){if(GROUP!=='forja'||!t||t.id!=='DD-03')return;const hs=dayItems().filter(x=>/^DD-51/.test(x.id)).map(x=>x.label.replace(/^DD-51\s*·\s*/,''));let i=0;const want={};
 for(let r=1;r<=t.rows;r++){if(!/Incalzire SDV/i.test(String(t.cells['B'+r]?.v||'')))continue;const a='A'+r;want[a]=hs[i++]||'';}
 const auto=changes.__auto||{};for(const [a,x] of Object.entries(want)){if(!(a in changes)||auto[a]===changes[a]){changes[a]=x;auto[a]=x;}}changes.__auto=auto;}
function dd51Repere(){const set=new Set();for(const r of planRows||[])for(const v of Object.values(r?.slots||{}))if(v?.reper)set.add(String(v.reper).trim());for(const r of forjRows||[])if(r.reper)set.add(String(r.reper).trim());return [...set].filter(Boolean).sort();}
function syncDd51(){if(!t||!t.dd51mat)return;if(!sclRows){loadScl();return;}if(!forjRows)loadForjate();
 const rep=String(changes[t.dd51mat.reper]??t.cells?.[t.dd51mat.reper]?.v??'').trim();const u=DD51_U[t.id]||'';
 let sup='',inf='';if(rep){const m=sclMounted([rep],u);
  if(m){sup=m.sup?m.sup.litera+(m.sup.inaltime!=null?' · '+hTxt(m.sup.inaltime):''):'';inf=m.inf?m.inf.litera+(m.inf.inaltime!=null?' · '+hTxt(m.inf.inaltime):''):'';}
  else if(forjRows){const r=lastMat({reper:rep,ciocan:u.replace('2,5 T','2.5 T')});if(r){sup=(r.matrita_sup||'')+(r.inaltime_sup?' · '+hTxt(r.inaltime_sup):'');inf=(r.matrita_inf||'')+(r.inaltime_inf?' · '+hTxt(r.inaltime_inf):'');}}}
 setAuto({[t.dd51mat.sup]:sup,[t.dd51mat.inf]:inf});}
/* căsuța de lângă eticheta „MARCAJ” de pe fișa de autocontrol */
function marcajAddr(){if(!t||!t.cells)return '';const la=Object.keys(t.cells).find(a=>String(t.cells[a]?.v??'').trim().toUpperCase()==='MARCAJ');if(!la)return '';const r=la.replace(/^[A-Z]+/,'');return t.cells['C'+r]?'C'+r:'';}
function syncMat(){if(!t||!t.mat)return;if(!sclRows)loadScl();
 {const u=t.line&&!t.line.vars?CIOCAN_OF[changes.__ciocan||t.line.def]:(t.ciocan||'');const m=sclMounted(t.repKeys&&t.repKeys.length?t.repKeys:[t.reper],u);
  if(m){const mk=(m.sup&&m.sup.marcaj)||(m.inf&&m.inf.marcaj)||'';const ma=marcajAddr();const w={[t.mat.sup]:m.sup?.litera||'',[t.mat.hsup]:hTxt(m.sup?.inaltime),[t.mat.inf]:m.inf?.litera||'',[t.mat.hinf]:hTxt(m.inf?.inaltime)};if(ma&&mk)w[ma]=mk;setAuto(w);return;}}
 if(!forjRows){loadForjate();return;}const m=lastMat(t);if(!m&&!forjPrev)loadPrevForjate();const auto=changes.__auto||{};const want=m?{[t.mat.sup]:m.matrita_sup||'',[t.mat.hsup]:m.inaltime_sup?('H '+m.inaltime_sup+' mm'):'',[t.mat.inf]:m.matrita_inf||'',[t.mat.hinf]:m.inaltime_inf?('H '+m.inaltime_inf+' mm'):''}:{};
 for(const [a,x] of Object.entries(want)){if(!x)continue;if(!(a in changes)||auto[a]===changes[a]){changes[a]=x;auto[a]=x;}}changes.__auto=auto;}
const isHandZone=addr=>!(t&&Array.isArray(t.hand))||t.hand.includes(addr);
const isAuto=addr=>!isHandZone(addr)||!!(changes&&changes.__auto&&addr in changes&&changes.__auto[addr]===changes[addr]);


function sheetLineSelect(){const td=document.querySelector('#sheet td[data-addr="'+(t.line.sel||t.line.cells.mat)+'"]');if(!td)return;td.style.position='relative';td.style.outline='2px solid #267eb6';td.style.outlineOffset='-2px';td.title=t.line.vars?'Alege varianta':'Alege ciocanul / linia';
 const arrow=document.createElement('span');arrow.className='noPrint';arrow.textContent='▾';arrow.style.cssText='position:absolute;right:3px;top:50%;transform:translateY(-50%);color:#267eb6;font:bold 13px Arial;pointer-events:none';td.append(arrow);
 const s=document.createElement('select');s.className='noPrint';s.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer';s.disabled=!canWrite();
 for(const k of lOpts(t))s.append(new Option(lOpt(t,k).label,k));s.value=changes.__ciocan||t.line.def;
 s.onchange=()=>{setLine(s.value,true);render();message('Itinerarul a fost actualizat pentru '+lOpt(t,s.value).label+'.');};td.append(s);
 if(!document.getElementById('noPrintCss')){const st=document.createElement('style');st.id='noPrintCss';st.textContent='@media print{.noPrint{display:none!important}#sheet td{outline:none!important}}';document.head.append(st);}}


/* ---- Raport de zi: DD-51 + DD-03 + autocontrolul reperului = o singură zi în dosar (comutare, salvare și imprimare împreună) ---- */
let lastDd51='',lastRep='',lastRepDate='';
const normK=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function dayDd51Id(){if(t&&/^DD-51/.test(t.id))lastDd51=t.id;return lastDd51||(templates.find(x=>/^DD-51/.test(x.id))||{}).id||'';}
function dayReper(){const d=$('date').value;if(lastRepDate!==d){lastRep='';lastRepDate=d;}
 if(t&&/^DD-51/.test(t.id)){const c=dd51Cfg();const r=String(current()[c?c.reper:'B9']??'').trim();if(r){lastRep=r;return r;}}
 if(lastRep)return lastRep;const tp=templates.find(x=>x.id===dayDd51Id());const slot=(tp&&tp.dd51&&tp.dd51.slot)||(GROUP==='maxipresa'?'MP':'');const row=planMergedRows().find(r=>r&&r.data===d);return String(row?.slots?.[slot]?.reper||'').trim();}
function acTemplateFor(rep){const k=normK(rep);if(!k)return null;const ac=templates.filter(x=>!/^DD-/.test(x.id));return ac.find(x=>normK(x.id)===k)||ac.find(x=>normK(x.id)==='FC'+k)||ac.find(x=>normK(x.id).endsWith(k))||ac.find(x=>normK(x.id).includes(k))||null;}
const NOT_REP=/^(CONCEDIU|MENTENAN|REGLAJ|CFS|REVIZI|DEFECT|INVENTAR|PROB)/i;
/* Forjă: DD-03 + pentru fiecare ciocan care lucrează în ziua respectivă (din Planificare Forjă) DD-51 + autocontrolul reperului lui */
function dayItems(){const out=[],seen=new Set();const add=(id,label)=>{if(id&&!seen.has(id)&&templates.some(x=>x.id===id)){seen.add(id);out.push({id,label});}};
 if(GROUP==='forja'){add('DD-03','DD-03');const d=$('date').value;const row=planMergedRows().find(r=>r&&r.data===d);const dd=templates.filter(x=>/^DD-51/.test(x.id)&&x.dd51&&x.dd51.slot);
  let work=dd.filter(x=>{const rp=String(row?.slots?.[x.dd51.slot]?.reper||'').trim();return rp&&!NOT_REP.test(rp);});if(t&&/^DD-51/.test(t.id)&&!work.some(x=>x.id===t.id))work.push(templates.find(x=>x.id===t.id));if(!work.length&&dayDd51Id())work=[templates.find(x=>x.id===dayDd51Id())];
  for(const x of work){const u=x.title.replace(/^DD-51\s*·\s*/,'');let rp=String(row?.slots?.[x.dd51.slot]?.reper||'').trim();if(t&&t.id===x.id){const v=String(current()[x.dd51.reper]??'').trim();if(v)rp=v;}add(x.id,'DD-51 · '+u);const ac=acTemplateFor(rp);if(ac)add(ac.id,'Autocontrol '+rp+' · '+u);const rp2=dayReper2(x.dd51.slot);if(rp2&&rp2!==rp&&!NOT_REP.test(rp2)){const ac2=acTemplateFor(rp2);if(ac2)add(ac2.id,'Autocontrol '+rp2+' · '+u);}}
  return out;}
 add(dayDd51Id(),'DD-51');add('DD-03','DD-03');const rp=dayReper();const ac=acTemplateFor(rp);if(ac)add(ac.id,'Autocontrol '+rp);const rp2=dayReper2();if(rp2&&rp2!==rp){const ac2=acTemplateFor(rp2);if(ac2)add(ac2.id,'Autocontrol '+rp2);}return out;}
function dayIds(){return dayItems().map(x=>x.id);}
async function switchTo(id){if(t&&t.id===id)return;if(dirty){if(key)await save();else{clearTimeout(draftTimer);await writeDraft(t.id,$('date').value,{changes:{...changes},name:$('name').value});}}dirty=false;$('template').value=id;await fresh();}
function dayLabel(id){const it=dayItems().find(x=>x.id===id);return it?it.label:id;}
function renderDayBar(){let bar=$('dayBar');if(!bar){bar=document.createElement('aside');bar.id='dayBar';bar.className='noPrint';const ps=document.querySelector('.paper-scroll');if(ps)ps.after(bar);else document.body.append(bar);
  const st=document.createElement('style');st.textContent='#dayBar{position:sticky;top:12px;margin-top:16px;z-index:5;flex:0 0 auto;display:flex;flex-direction:column;gap:8px;width:190px;background:#fff;border:2px solid #1f5f99;border-radius:12px;padding:10px;box-shadow:0 6px 22px #1f5f9933;font:14px system-ui}#dayBar b{font-size:13px;color:#1f3b5c}#dayBar button{font:600 14px system-ui;padding:10px;border-radius:8px;border:1px solid #9db2cc;background:#f3f7fb;cursor:pointer;text-align:left}#dayBar button.on{background:#1f5f99;color:#fff;border-color:#1f5f99}#dayBar button.act{background:#2f7a35;color:#fff;border-color:#2f7a35;text-align:center}#dayBar small{color:#5b6f86}#printAll{display:none}@media(max-width:1000px){#dayBar{position:static;width:auto;flex-direction:row;flex-wrap:wrap}}@media print{#dayBar{display:none!important}html:has(body.printAll),body.printAll{background:#fff!important;background-image:none!important;margin:0!important;padding:0!important}body.printAll>*:not(#printAll){display:none!important}body.printAll>#printAll{display:block!important;position:static;margin:0;padding:0}#printAll .pc{width:190mm!important;height:276mm!important;min-height:0!important;overflow:hidden;position:relative;margin:0!important;padding:0!important;border:0!important;break-after:page;page-break-after:always;background:#fff!important;box-shadow:none!important}#printAll .pc:last-child{break-after:auto;page-break-after:auto}#printAll .sh{position:absolute;transform:none!important}}';document.head.append(st);}
 const items=dayItems(),ids=items.map(x=>x.id);bar.innerHTML='<b>Raportul zilei</b><small>'+(($('date').value||'').split('-').reverse().join('.'))+' · '+ids.length+' foi</small>';
 for(const {id,label} of items){const b=document.createElement('button');b.textContent=label;if(t&&t.id===id)b.className='on';b.onclick=action(()=>switchTo(id));bar.append(b);}
 if(GROUP!=='forja'&&!acTemplateFor(dayReper())){const m=document.createElement('small');m.textContent=dayReper()?'Nu există autocontrol pentru '+dayReper():'Scrie reperul pe DD-51 ca să apară autocontrolul.';bar.append(m);}
 if(canWrite()){const sv=document.createElement('button');sv.className='act';sv.textContent='Salvează toate '+ids.length;sv.onclick=action(saveDay);bar.append(sv);}
 if(perms.can_export){const pr=document.createElement('button');pr.className='act';pr.textContent='Imprimă toate '+ids.length;pr.onclick=action(printDay);bar.append(pr);}}
let inDay=false;
/* trecerea în Forjate / Bonus lunar / Probleme raportate durează câteva secunde pe utilaj: nu lăsăm pagina închisă la jumătate */
let syncing=0;root.addEventListener('beforeunload',e=>{if(syncing){e.preventDefault();e.returnValue='Se trec rapoartele în Forjate. Așteaptă să termine.';return e.returnValue;}});
async function toForjate(date){syncing++;message('Raport salvat în cloud. Se trece în Forjate, Bonus lunar și Probleme raportate… NU închide pagina.');try{const r=await root.RSRF.syncDate(date,x=>message('Se trece în Forjate, Bonus lunar și Probleme raportate: '+x+'… NU închide pagina.'));message('Raport salvat în cloud. '+root.RSRF.report(r));return r;}catch(e){message('Raport salvat în cloud, dar nu a trecut în Forjate: '+(e.message||e));}finally{syncing--;}}
async function saveDay(){const items=dayItems(),back=t.id;inDay=true;try{for(const {id} of items){await switchTo(id);await save();}}finally{inDay=false;}await switchTo(back);const msg='Raportul zilei salvat ('+items.length+' foi): '+items.map(x=>x.label).join(' + ')+'.';message(msg);if(root.RSRF){const r=await toForjate($('date').value);if(r)message(msg+' '+root.RSRF.report(r));}}
function printBox(){let box=$('printAll');if(!box){box=document.createElement('div');box.id='printAll';}document.body.append(box);box.replaceChildren();return box;}
/* copie a foii curente, centrată pe A4 (190 × 276 mm utili) */
function cloneSheet(box){render();const c=$('paper').cloneNode(true);c.removeAttribute('id');c.className='pc';c.removeAttribute('style');const sh=c.querySelector('#sheet');const W=t.widths.reduce((s,w)=>s+w*7+5,0),H=t.heights.reduce((s,h)=>s+h*4/3,0),PW=718,PH=1043,k=Math.min(PW/W,PH/H);if(sh){sh.removeAttribute('id');sh.className='sh';/* zoom (nu transform), ca foaia să nu depășească pagina la imprimare */sh.style.zoom=String(k);sh.style.left=(Math.max(0,(PW-W*k)/2)/k)+'px';sh.style.top=(Math.max(0,(PH-H*k)/2)/k)+'px';}c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));box.append(c);}
function doPrint(){document.body.classList.add('printAll');const off=()=>{document.body.classList.remove('printAll');root.removeEventListener('afterprint',off);};root.addEventListener('afterprint',off);root.print();setTimeout(off,60000);}
async function printDay(){const ids=dayIds(),back=t.id;const box=printBox();for(const id of ids){await switchTo(id);cloneSheet(box);}await switchTo(back);doPrint();}

/* DD-51: textul fiecărei verificări (IL-100) apare când treci cu mouse-ul peste literă / număr / bifă — ca în RAPORT FORJĂ */
const MP_DD51_GROUPS=[
  {key:'A',title:'A. Instalația de încălzire',items:['Funcționarea pirometrului de proces și a sistemelor de avertizare luminoase și sonore','Parametrii de proces programați: tact de lucru, temperatură, presiune apă de răcire','Integritatea inductorului']},
  {key:'B',title:'B. Laminor',items:['Funcționarea sistemului de reglaj și de comandă','Integritatea utilajului și a valțurilor','Fixarea valțurilor','Gradul de uzură a suprafețelor de lucru','Existența accesoriilor de curățire']},
  {key:'C',title:'C. MP-2500 și matrița de forjare',items:['Funcționarea sistemului de comandă','Fixarea penelor de reglare montanți','Jocul berbecului în ghidaje','Integritatea presei','Etanșeitatea / pierderi de aer','Starea penelor și fixarea MF în portmatriță','Starea închizătoarelor: uzură, lovitură, fisură','Temperatura MF','Starea zonelor active','Funcționarea sistemului de suflare țunder și poziționarea lui','Existența lichidului de ungere: amestec grafit + apă']},
  {key:'D',title:'D. Presă de debavurare și ștanța de debavurare',items:['Funcționarea sistemului de reglaj, comandă și protecție','Integritatea presei și a tabloului de comandă','Fixarea în berbec și pe masa presei','Starea elementelor active: portpiesă, placă de debavurare, arcuri extractor bavură','Existența și funcționarea sistemelor de răcire și ungere, lichidul de ungere']},
  {key:'E',title:'E. Transportoare',items:['Integritatea și funcționarea transportoarelor','Integritatea conductorilor și a conexiunilor electrice','Starea de întindere a lanțurilor','Starea jgheaburilor și a elementelor de alunecare']},
  {key:'F',title:'F. Instrumente de manipulare / reglare',items:['Clește de mână cu vârfuri rotunjite','Dispozitiv de batere pană']},
  {key:'G',title:'G. Forța de muncă',items:['Starea fiziologică: oboseală, consum alcool','Purtarea echipamentului de protecție']}
];
const FORJA_DD51_GROUPS=[
  {key:'A',title:'A. Instalația de încălzire',items:['Funcționarea pirometrului de proces și a sistemelor de avertizare luminoase și sonore','Parametrii de proces programați: tact de lucru, temperatură, presiune apă de răcire','Integritatea inductorului']},
  {key:'B',title:'B. Presa de preforjare și matrița de preforjare',items:['Funcționarea sistemului de reglaj și de comandă','Integritatea presei','Fixarea în berbec și pe masa presei','Gradul de uzură a suprafețelor de lucru','Existența accesoriilor de curățire a matriței: mătură, rașchetă']},
  {key:'C',title:'C. Ciocan matrițor și matrița de forjare',items:['Funcționarea sistemului de comandă','Fixarea penelor de reglare montanți','Jocul berbecului în ghidaje / verificare strângere șuruburi montanți','Integritatea ciocanului: fisuri în berbec, portmatriță, montanți, sabotă, traversă, lipsă elemente de fixare','Etanșeitatea / pierderi de aer','Starea penelor și fixarea MF în berbec și în portmatriță','Starea închizătoarelor: uzură, lovitură, fisură','Temperatura MF','Starea zonelor active / lubrifierea elementelor active, ghidaje, berbec','Funcționarea sistemului de suflare țunder și poziționarea lui','Existența lichidului de ungere: amestec grafit + apă','Verificarea și asigurarea reglajului MF conform tehnologiei / confruntare piesă etalon cu piesă nouă']},
  {key:'D',title:'D. Presă de debavurare și ștanța de debavurare',items:['Funcționarea sistemului de reglaj, comandă și protecție','Integritatea presei și a tabloului de comandă','Fixarea în berbec și pe masa presei','Starea elementelor active: portpiesă, placă de debavurare, arcuri extractor bavură','Existența și funcționarea sistemelor de răcire și ungere, lichidul de ungere','Verificarea lămpilor de iluminat zonal']},
  {key:'E',title:'E. Presa de calibrare și ștanța de calibrare',items:['Funcționarea sistemului de reglaj, comandă și protecție','Integritatea presei și a tabloului de comandă','Fixarea în berbec și pe masa presei','Starea elementelor active și starea marcatoarelor','Existența și funcționarea sistemelor de răcire și ungere, lichidul de ungere']},
  {key:'F',title:'F. Transportoare',items:['Integritatea și funcționarea transportoarelor','Integritatea conductorilor și a conexiunilor electrice','Starea de întindere a lanțurilor','Starea jgheaburilor și a elementelor de alunecare']},
  {key:'G',title:'G. Instrumente de manipulare / reglare',items:['Clește de mână cu vârfuri rotunjite','Dispozitiv de batere pană']},
  {key:'H',title:'H. Forța de muncă',items:['Starea fiziologică: oboseală, consum alcool','Purtarea echipamentului de protecție']}
];
function dd51Tips(){if(!t||!(t.id==='DD-51'||/^DD-51-/.test(t.id)))return;const G=GROUP==='forja'?FORJA_DD51_GROUPS:MP_DD51_GROUPS;const cv=a=>String(t.cells[a]?.v??'').trim();const L=n=>col(n);
 for(let r=1;r<=t.rows-2;r++){const lets=[];for(let c=1;c<=t.cols;c++){const x=cv(L(c)+r);if(/^[A-H]\.?$/.test(x))lets.push([c,x[0]]);}if(!lets.length||!/^\d+$/.test(cv(L(lets[0][0])+(r+1))))continue;
  lets.forEach(([c0,g],i)=>{const grp=G.find(x=>x.key===g);if(!grp)return;const c1=i+1<lets.length?lets[i+1][0]-1:t.cols;const lt=cellEls[L(c0)+r];if(lt)lt.title=grp.title;
   for(let c=c0;c<=c1;c++){const nr=cv(L(c)+(r+1));if(!/^\d+$/.test(nr))continue;const txt=grp.items[+nr-1];if(!txt)continue;const tip=grp.title+'\n'+nr+'. '+txt;[L(c)+(r+1),L(c)+(r+2)].forEach(a=>{const el=cellEls[a];if(el){el.title=tip+(a===L(c)+(r+2)?'\n(clic: bifează / debifează)':'');el.classList.add('dd51tip');}});}});}}
function render(){_render0();dd51Tips();}
function _render0(){cellEls={};editingAddr=null;syncLineUI();syncMat();dd51BuneRebut();dd51Plan();dd03Utilaje();applyDayComp();try{renderDayBar();}catch(e){console.warn('dayBar',e);}
 const data=current();if(t.id==='DD-51'){const pa=String(t.cells.C53&&t.cells.C53.v||'').includes('URMĂTOAREA')?'C54':'C52';if(!(pa in changes)){const a=nextMpReper($('date').value);if(a)data[pa]=a;}}if(t.id==='DD-03'&&GROUP==='forja')dd03Fill(data);const width=t.widths.reduce((s,w)=>s+w*7+5,0),height=t.heights.reduce((s,h)=>s+h*4/3,0),scale=Math.min(724/width,1052/height),printScale=Math.min(718/width,1044/height);
 $('sheet').replaceChildren();$('sheet').style.width=width+'px';$('sheet').style.left=(18+Math.max(0,(724-width*scale)/2))+'px';$('sheet').style.zoom=scale;$('paper').style.height=(height*scale+36)+'px';$('paper').style.setProperty('--print-scale',printScale);$('sheet').style.setProperty('--print-left',Math.max(0,(718-width*printScale)/2)+'px');
 const table=document.createElement('table');table.className='report';table.style.width=width+'px';const cg=document.createElement('colgroup');t.widths.forEach(w=>{const c=document.createElement('col');c.style.width=(w*7+5)+'px';cg.append(c);});table.append(cg);
 const hidden=new Set(),spans={};for(const [r,c,er,ec] of t.merges){spans[col(c)+r]=[er-r+1,ec-c+1];for(let y=r;y<=er;y++)for(let x=c;x<=ec;x++)if(x!==c||y!==r)hidden.add(col(x)+y);}
 for(let r=1;r<=t.rows;r++)for(let c=t.cols;c>=1;c--){const addr=col(c)+r;if(hidden.has(addr)||spans[addr]||addr===t.dateCell)continue;if(String(data[addr]??'').trim().length<=25)continue;let last=c;while(last<t.cols){const nx=col(last+1)+r;if(hidden.has(nx)||spans[nx]||String(data[nx]??'')!==''||t.cells[nx]?.formula||t.cells[col(last)+r]?.border?.right||t.cells[nx]?.border?.left)break;last++;}if(last>c){spans[addr]=[1,last-c+1];for(let x=c+1;x<=last;x++)hidden.add(col(x)+r);}}
 for(let r=1;r<=t.rows;r++){const tr=document.createElement('tr');tr.style.height=t.heights[r-1]*4/3+'px';for(let c=1;c<=t.cols;c++){const addr=col(c)+r;if(hidden.has(addr))continue;const cell=t.cells[addr],td=document.createElement('td');td.dataset.addr=addr;if(spans[addr])[td.rowSpan,td.colSpan]=spans[addr];td.style.background=isDdLabel(addr)?'#FFFFFF':cell.fill;if(t.id==='DD-03'&&dd03Meta[addr]){const shown=(addr in changes)?String(changes[addr]??'').trim():String(dd03Meta[addr].reper||'').trim();td.style.background=shown?'#FFE699':'#FFFFFF';}const span=spans[addr]||[1,1];const eb={};for(const side of Object.keys(cell.border)){let on=!!cell.border[side];for(let y=r;y<r+span[0];y++)for(let x=c;x<c+span[1];x++){const edge=side==='right'?x===c+span[1]-1:side==='bottom'?y===r+span[0]-1:side==='left'?x===c:y===r;if(edge&&t.cells[col(x)+y]?.border?.[side])on=true;}eb[side]=on;}for(const side of Object.keys(eb))td.style['border'+side[0].toUpperCase()+side.slice(1)]=eb[side]?'1px solid #222':'none';const div=document.createElement('div');div.className='text';const isX=/^x$/i.test(String(data[addr]??'').trim());const isUtilajOre=t.id==='DD-51'&&/^K(9|1\d|2[0-8])$/.test(addr)&&!/^ORE/i.test(String(cell.v||''));const typed=(addr in changes)&&!reperAddr(addr)&&!isDdLabel(addr)&&!isAuto(addr);const big=isX||isUtilajOre||typed;div.textContent=(teamCell(addr)&&(addr in changes))?String(t.cells[addr].v).trim()+' '+changes[addr]:data[addr];Object.assign(div.style,{fontSize:isX?'18px':(typed&&t.dd51&&(addr===t.dd51.bune||addr===t.dd51.rebut))?'26px':(isUtilajOre||typed)?'16px':cell.font.size*4/3+'px',fontWeight:(big||cell.font.bold)?'bold':'normal',fontStyle:cell.font.italic?'italic':'normal',color:(addr in changes&&!reperAddr(addr)&&!isDdLabel(addr)&&!isAuto(addr))?(isRebutAddr(addr)?'#c0261c':'#1d4ed8'):String(data[addr]??'').includes('ATENȚIE')?'#c00000':cell.font.color,fontFamily:(addr in changes&&!reperAddr(addr)&&!isDdLabel(addr)&&!isAuto(addr))?"'Segoe Print','Comic Sans MS',cursive":'',justifyContent:(isX||cell.align==='center')?'center':cell.align==='right'?'flex-end':'flex-start'});if((t.checks||[]).includes(addr)){const on=/^x$/i.test(String(data[addr]??'').trim());div.textContent='';if(on)div.innerHTML='<svg viewBox="0 0 24 24" style="height:100%;width:auto;max-width:100%;display:block"><path d="M3.5 12.5l5.5 5.5L20.5 5.5" fill="none" stroke="#0a7a2a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';td.style.position='relative';Object.assign(div.style,{cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',position:'absolute',inset:'2px',overflow:'hidden'});td.style.cursor='pointer';td.title=on?'Compresorul a lucrat (clic pentru a scoate bifa)':'Clic pentru a bifa';}if(typed&&!(t.checks||[]).includes(addr)&&String(data[addr]??'').length){const hAlign=(isX||cell.align==='center')?'center':cell.align==='right'?'flex-end':'flex-start';Object.assign(div.style,{position:'static',inset:'',height:'auto',minHeight:'100%',overflow:'visible',padding:'1px 2px',boxSizing:'border-box',flexDirection:'column',justifyContent:'center',alignItems:hAlign});}if(t.id==='DD-03'&&dd03Meta[addr]&&!(addr in changes)&&(dd03Meta[addr].reper||dd03Meta[addr].warn||dd03Meta[addr].day)){const m=dd03Meta[addr];div.textContent='';Object.assign(div.style,{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'8px',padding:'2px 6px',boxSizing:'border-box'});const left=document.createElement('div');left.style.cssText='display:flex;flex-direction:column;';const r1=document.createElement('span');r1.textContent=m.reper;r1.style.cssText='font:bold 16px Arial,sans-serif;color:#000;';left.append(r1);if(m.warn){const w=document.createElement('span');w.textContent=m.warn;w.style.cssText='font:bold 11px Arial,sans-serif;color:#c00000;';left.append(w);}div.append(left);if(m.day){const right=document.createElement('span');right.textContent=m.day;right.style.cssText='font:bold 12px Arial,sans-serif;color:#000;white-space:nowrap;';div.append(right);}}td.append(div);if(canWrite()&&addr!==t.dateCell&&!isDdLabel(addr)){td.className='editable';td.tabIndex=0;td.setAttribute('aria-label','Completează '+(String(data[addr]||'câmp gol')));td.onclick=()=>{if((t.checks||[]).includes(addr)){/* bifă: un clic pune / scoate X; se ține pe zi pentru toate fișele */const on=!/^x$/i.test(String(current()[addr]??'').trim());changes[addr]=on?'X':'';if(dayComp.date!==$('date').value||!dayComp.map)dayComp={date:$('date').value,map:{}};for(const a of t.checks)dayComp.map[a]=/^x$/i.test(String(current()[a]??'').trim());dayComp.map[addr]=on;saveDayComp().catch(e=>message('Bifa compresorului nu s-a salvat: '+(e.message||e)));changed();render();focusCell(addr);return;}if(reperAddr(addr)||depAddr(addr))edit(addr);else startInline(addr);};td.onkeydown=e=>cellKey(e,addr);cellEls[addr]=td;}tr.append(td);}table.append(tr);}
 $('sheet').append(table);
 if(t.line)sheetLineSelect();
 if(GROUP==='forja'){
  for(const [addr,el] of Object.entries(cellEls)){
   const row=parseInt(addr.replace(/[A-Z]+/,''),10);
   if(row>8||!data[addr]||(addr in changes))continue;
   const txt=el.querySelector('.text');if(!txt)continue;
   txt.style.whiteSpace='nowrap';
   let fs=parseFloat(getComputedStyle(txt).fontSize);
   while(txt.scrollWidth>txt.clientWidth+1&&fs>7){fs-=0.5;txt.style.fontSize=fs+'px';}
  }
 }
 for(const txt of table.querySelectorAll('td .text')){
  if(txt.scrollHeight<=txt.clientHeight+1)continue;
  let fs=parseFloat(getComputedStyle(txt).fontSize);
  while(txt.scrollHeight>txt.clientHeight+1&&fs>6){fs-=0.5;txt.style.fontSize=fs+'px';}
 }
 $('paper').style.setProperty('--print-height','1044px');$('sheet').style.setProperty('--print-top',Math.max(0,(1044-height*printScale)/2)+'px');
 for(const im of t.images){const img=document.createElement('img');img.className='drawing';img.alt='Desen reper';img.src=im.data;Object.assign(img.style,{left:(t.widths.slice(0,im.col).reduce((s,w)=>s+w*7+5,0)+im.colOff)+'px',top:(t.heights.slice(0,im.row).reduce((s,h)=>s+h*4/3,0)+im.rowOff)+'px',width:im.width+'px',height:im.height+'px'});$('sheet').append(img);}
 controls();
}
function reperName(id){return String(id??'').trim().replace(/^FC-(FR-)?/,'');}
const DEPARTAMENTE=['Productie','Mecanic','Electric','Sculărie','Tehnologia Procesului','Tehnic','Aprovizionare','Administrativ'];
/* DD-03 Forjă: coloana „Departament” se alege din listă */
function depAddr(addr){if(!t||t.id!=='DD-03')return false;if(GROUP==='forja')return /^I(2\d|3\d|40)$/.test(addr)&&String(t.cells.I19?.v||'').trim()==='Departament';return /^D(9|1\d|2[0-5])$/.test(addr)&&String(t.cells.D8?.v||'').trim()==='Departament';}
function reperAddr(addr){return t.id==='DD-51'&&/^B(9|1\d|2[0-6])$/.test(addr);}
function autocontrolFor(reper){const v=String(reper??'').trim();if(!v)return null;return templates.find(x=>x.id===v)||templates.find(x=>x.id.endsWith('-'+v))||null;}
function edit(addr){if(!canWrite()||busy)return;editKey=addr;$('value').value=current()[addr];$('computed').textContent=t.cells[addr].formula?'Acest câmp este calculat. Dacă îl completezi manual, valoarea introdusă va fi folosită în acest raport.':'';const depMode=depAddr(addr),reperMode=reperAddr(addr)||depMode;let sel=$('reperSel');if(!sel){sel=document.createElement('select');sel.id='reperSel';sel.style.cssText='width:100%;padding:8px;font:inherit;margin-top:6px';$('value').before(sel);}sel.hidden=!reperMode;$('value').hidden=reperMode;if(depMode){sel.innerHTML='';sel.append(new Option('— alege departamentul —',''));for(const n of DEPARTAMENTE)sel.append(new Option(n,n));const cur=String(current()[addr]??'').trim();sel.value=DEPARTAMENTE.includes(cur)?cur:'';sel.onchange=()=>{$('value').value=sel.value;};$('value').value=sel.value;}else if(reperMode){sel.innerHTML='';sel.append(new Option('— alege reperul —',''));for(const x of templates.filter(x=>x.id!=='DD-51')){const n=reperName(x.id);sel.append(new Option(n,n));}const cur=reperName(current()[addr]);sel.value=[...sel.options].some(o=>o.value===cur)?cur:'';sel.onchange=()=>{$('value').value=sel.value;};$('value').value=sel.value;}$('editor').showModal();if(reperMode)sel.focus();else $('value').focus();}
/* raport salvat cu o versiune mai veche a foii DD-03 (fără coloana „Departament”) → se deschide pe foaia nouă, cu tot ce era completat */
const hasDepCol=x=>!!x&&x.id==='DD-03'&&Object.values(x.cells||{}).some(c=>String(c&&c.v||'').trim()==='Departament');
function snapFor(d){const cur=templates.find(x=>x.id===d.template);const s=d.templateSnapshot;if(cur&&s&&s.id==='DD-03'&&!hasDepCol(s)&&hasDepCol(cur))return cur;
 /* DD-51 Forjă salvat cu „NORMA:” → foaia nouă cu „PLANIFICAT:” din Planificare Forja */
 if(cur&&s&&/^DD-51-/.test(s.id||'')&&((String(s.cells?.D6?.v||'').trim()==='NORMA:'&&String(cur.cells?.D6?.v||'').trim()==='PLANIFICAT:')||(!(s.dd51&&s.dd51.bune)&&cur.dd51&&cur.dd51.bune)))return cur;return s||cur;}
function discard(){return !dirty||confirm('Există modificări nesalvate. Continui fără să le salvezi?');}
async function loadSaved(tid,day){try{const {data}=await sb.from('rf_documents').select('doc_key,content,updated_at').like('doc_key','rapoarte-sectie:'+GROUP+':'+day+':%').eq('content->>template',tid).order('updated_at',{ascending:false}).limit(1);return (data&&data[0]&&data[0].content&&data[0].content.schema===1)?data[0]:null;}catch(e){return null;}}
/* deschide raportul salvat (ultimul din zi) pentru șablonul ales, ca foaia să rămână completată după salvare */
function openSaved(row){const d=row.content;t=snapFor(d);changes={...d.changes};key=row.doc_key;version=row.updated_at;$('template').value=t.id;$('date').value=d.date;curDate=d.date;$('name').value=d.name;dirty=false;render();message('Raportul salvat azi pe acest șablon ('+new Date(row.updated_at).toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'})+(d.author?' · '+d.author:'')+'). Pentru încă unul pe aceeași zi apasă „Raport nou”.');}
/* compresoarele se bifează pe ZI: o bifă pusă pe o fișă apare pe toate fișele din ziua respectivă (nu se dublează pe utilaje) */
let dayComp={date:'',map:null};const dayCompKey=d=>'rapoarte-sectie-compresoare:'+GROUP+':'+d;
async function loadDayComp(d){if(!sb||!d)return;if(dayComp.date===d&&dayComp.map)return;try{const {data}=await sb.from('rf_documents').select('content').eq('doc_key',dayCompKey(d)).maybeSingle();dayComp={date:d,map:(data&&data.content&&data.content.checks)||{}};}catch(e){dayComp={date:d,map:{}};}}
function applyDayComp(){if(!t||!t.checks||!dayComp.map||dayComp.date!==$('date').value)return;for(const a of t.checks){if(!(a in dayComp.map))continue;const want=dayComp.map[a]?'X':'';if(String(changes[a]??'')!==want)changes[a]=want;}}
async function saveDayComp(){const d=dayComp.date;const doc_key=dayCompKey(d);const content={date:d,checks:dayComp.map,updated_by:auth&&auth.user&&auth.user.email};const updated_at=new Date().toISOString();const {data,error}=await sb.from('rf_documents').update({content,updated_at}).eq('doc_key',doc_key).select('doc_key');if(error)throw error;if(!data?.length){const {error:e2}=await sb.from('rf_documents').insert({doc_key,content,updated_at});if(e2)throw e2;}}
async function fresh(blank){await loadDayComp($('date').value||today());t=templates.find(x=>x.id===$('template').value);key=null;version=null;dirty=false;if(!$('date').value)$('date').value=today();curDate=$('date').value;const dr=await loadDraft();if(!dr&&blank!==true){const sv=await loadSaved(t.id,curDate);if(sv){openSaved(sv);return;}}changes=dr?.changes||{};$('name').value=dr?.name||t.title;render();message(dr?'Am reluat modificările nesalvate pentru acest șablon.':'Raport nou. Completează și salvează pentru a-l păstra.');}
async function list(){const day=$('archiveDate').value;if(!day)return;const {data,error}=await sb.from('rf_documents').select('doc_key,content,updated_at').like('doc_key','rapoarte-sectie:'+GROUP+':%').not('doc_key','like','rapoarte-sectie:'+GROUP+':draft:%').eq('content->>date',day).order('updated_at',{ascending:false}).limit(200);if(error)throw error;archiveRows=data||[];$('archive').replaceChildren();archiveRows.forEach((row,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(row.content.name||row.content.template)+' · '+new Date(row.updated_at).toLocaleTimeString('ro-RO')+' · '+(row.content.author||'');$('archive').append(o);});if(!archiveRows.length)$('archive').append(new Option('Niciun raport salvat în această zi',''));}
async function save(){if(!canWrite()||busy)return;if(!$('date').value)throw Error('Completează data raportului.');busy=true;controls();try{const content={schema:1,template:t.id,date:$('date').value,name:$('name').value.trim()||t.title,changes,author:auth.user.email,templateSnapshot:t};const updated_at=new Date().toISOString();let q;
 if(key)q=sb.from('rf_documents').update({content,updated_at}).eq('doc_key',key).eq('updated_at',version).select('doc_key,updated_at');
 else q=sb.from('rf_documents').insert({doc_key:'rapoarte-sectie:'+GROUP+':'+content.date+':'+crypto.randomUUID(),content,updated_at}).select('doc_key,updated_at');
 const {data,error}=await q;if(error)throw error;if(!data?.length)throw Error('Raportul a fost modificat între timp sau nu ai drept de salvare. Redeschide-l din arhivă.');key=data[0].doc_key;version=data[0].updated_at;clearDraft();dirty=false;message('Raport salvat în cloud.');$('archiveDate').value=content.date;await list();
 if(!inDay&&root.RSRF&&root.RSRF.isTarget(t))await toForjate(content.date);
 }finally{busy=false;controls();}}
function action(fn){return async()=>{try{await fn();}catch(e){message('Nu s-a finalizat: '+(e.message||e));}};}
async function init(){
 auth=await root.ERPAuth.requireAuth({redirectToLogin:true,next:GROUP==='forja'?'rapoarte-sectie-forja.html':'rapoarte-sectie.html'});if(!auth)return;const access=await root.ERPAuth.getPageAccess(GROUP==='forja'?'rapoarte-sectie-forja':'rapoarte-sectie',{user:auth.user,role:auth.role});if(!access?.allowed)throw Error(access?.message||'Nu ai acces la această pagină.');perms=access.permissions;sb=root.ERPAuth.getSupabaseClient();
 if(root.RSRF)root.RSRF.attach({valuesOf:(tt,ch,d)=>values(tt,ch,d),sb:()=>sb,user:()=>auth&&auth.user});
 let modelContents;if(GROUP==='forja'){const resp=await fetch('rapoarte-sectie-forja-modele.json?v=15',{cache:'no-cache'});if(!resp.ok)throw Error('Modelele Forja nu s-au încărcat.');modelContents=await resp.json();const respFc=await fetch('rapoarte-sectie-forja-autocontrol.json?v=5',{cache:'no-cache'});if(respFc.ok)modelContents=modelContents.concat(await respFc.json());}if(GROUP==='forja'){/* 417-3595/96 și 7G-0521-22 sunt acum în rapoarte-sectie-forja-autocontrol.json (model unic) */}else{const {data:modelRows,error:modelError}=await sb.from('rf_documents').select('content').like('doc_key','rapoarte-sectie:'+GROUP+':template:v1:%');if(modelError)throw modelError;modelContents=(modelRows||[]).map(row=>row.content);}templates=modelContents.map(c=>expandTemplate(c)).sort((a,b)=>(a.order??99)-(b.order??99));if(!templates.length)throw Error('Modelele de raport nu sunt disponibile.');for(const x of templates)$('template').append(new Option(x.title,x.id));if(pageParam('embed'))document.body.classList.add('embed');if(pageParam('template')&&templates.some(x=>x.id===pageParam('template')))$('template').value=pageParam('template');$('archiveDate').value=today();$('app').hidden=false;if(!perms.can_edit)$('delete').hidden=true;$('loading').hidden=true;if(/^\d{4}-\d{2}-\d{2}$/.test(pageParam('date')))$('date').value=pageParam('date');fresh();loadPlan();loadTeamNames(true);loadReperNames(true);
 $('template').onchange=()=>{if(!key||discard())fresh();else $('template').value=t.id;};$('new').onclick=()=>{if(discard())fresh(true);};$('date').onchange=action(async()=>{if(!$('date').value){$('date').value=today();}const nd=$('date').value,od=curDate;if(nd===od)return;
  if(key){if(dirty&&!discard()){$('date').value=od;return;}key=null;version=null;}
  else if(canWrite()&&t){clearTimeout(draftTimer);const au=changes.__auto||{};if(Object.keys(changes).filter(k=>!k.startsWith('__')&&au[k]!==changes[k]).length)await writeDraft(t.id,od,{changes:{...changes},name:$('name').value});}
  curDate=nd;await loadDayComp(nd);const dr=await loadDraft();if(!dr){const sv=await loadSaved(t.id,nd);if(sv){openSaved(sv);return;}}changes=dr?.changes||{};$('name').value=dr?.name||t.title;dirty=false;render();
  message(dr?'Foaia din '+nd.split('-').reverse().join('.')+' (completată anterior).':'Foaie nouă pentru '+nd.split('-').reverse().join('.')+'. Foaia din '+od.split('-').reverse().join('.')+' a rămas salvată pe data ei.');});$('name').oninput=changed;
 $('apply').onclick=e=>{e.preventDefault();if(!canWrite())return;const v=fmtH(editKey,$('value').value.trim());changes[editKey]=/^-?\d+([.,]\d+)?$/.test(v)&&!/^0\d/.test(v)?Number(v.replace(',','.')):v;changed();$('editor').close();render();};
 $('save').onclick=action(save);$('reload').onclick=action(list);$('delete').onclick=action(async()=>{const row=archiveRows[Number($('archive').value)];if(!row)throw Error('Alege un raport salvat.');if(!perms.can_edit)throw Error('Nu ai drept să ștergi rapoarte.');if(!confirm('Ștergi raportul „'+(row.content.name||row.content.template)+'”? Nu poate fi recuperat.'))return;const {error}=await sb.from('rf_documents').delete().eq('doc_key',row.doc_key);if(error)throw error;if(key===row.doc_key){key=null;version=null;changes={};dirty=false;fresh();}if(root.RSRF)await root.RSRF.removeDoc(row.doc_key,row.content);await list();message('Raport șters din cloud.');});
 $('open').onclick=action(()=>{const row=archiveRows[Number($('archive').value)];if(!row||!discard())return;const d=row.content;if(d.schema!==1)throw Error('Versiune de raport necunoscută.');t=snapFor(d);changes={...d.changes};key=row.doc_key;version=row.updated_at;$('template').value=t.id;$('date').value=d.date;curDate=d.date;$('name').value=d.name;dirty=false;render();message('Raport încărcat din cloud.');});
 $('print').onclick=()=>{if(!perms.can_export)return;renderDayBar();cloneSheet(printBox());doPrint();};$('export').onclick=action(async()=>{if(!perms.can_export)return;if(!root.ExcelJS)throw Error('Exportul Excel nu s-a încărcat. Reîncarcă pagina.');const wb=await workbook(root.ExcelJS,t,current()),buf=await wb.xlsx.writeBuffer(),url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const a=document.createElement('a');a.href=url;a.download=('Maxipresa-'+t.id+'-'+$('date').value).replace(/[\\/:*?"<>|]/g,'-')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Fișier Excel exportat.');});
 root.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});await list();
}
if(pageParam('embed')){const note=document.createElement('p');note.setAttribute('role','status');const info=()=>{if(!perms)return;const b=document.createElement('p');b.style.cssText='color:#b00020;font-weight:bold;margin:6px 0';b.textContent=canWrite()?'':'Fără drept de completare pe această fișă (can_add='+perms.can_add+', can_edit='+perms.can_edit+', key='+(key?'da':'nu')+')';if(b.textContent)$('app').prepend(b);};setTimeout(info,1500);}
init().catch(e=>{$('loading').hidden=false;$('loading').textContent=e.message||String(e);});
})(typeof window!=='undefined'?window:globalThis);
