/* KAD · nucleul de salvare RAPORT FORJĂ, folosit de Rapoarte secție (Forjă + Maxipresa).
   Funcțiile de mai jos sunt copiate din raport-forja.html, ca un raport salvat din Rapoarte secție
   să scrie EXACT aceleași date: rând în Forjate (cu OEE), Probleme raportate, Program/Urmărire utilaje,
   compresoare, ore operatori (raport-forja-operatori) și arhiva digitală. */
(function(root){
'use strict';
const PAGE_KEY='raport-forja',DOC_TABLE='rf_documents',FORJATE_INDEX='forjate:index',FORJATE_PREFIX='forjate:',OPS_DOC='raport-forja-operatori',PROBLEME_DOC='probleme-raportate',PROGRAM_UTILAJE_DOC='program-utilaje';
const MONTHS=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
let sb=null,USER=null,DOC_COLS=null,REPORTS=[],HELPERS={repere_debitare:[],repere_forjate:[],tacturi:[],probleme_operatiuni:[],probleme_departamente:[],operatori_forja:[],sefi_echipa:[]},helpersLoaded=0;
const $=()=>null;const document={querySelectorAll:()=>[],getElementById:()=>null};
const upper=v=>String(v??'').trim().toUpperCase();const clean=v=>String(v??'').replace(/\s+/g,' ').trim();const nowIso=()=>new Date().toISOString();const uuid=()=>root.crypto&&root.crypto.randomUUID?root.crypto.randomUUID():(Date.now()+'-'+Math.random());
const COMPRESOARE_MAXIPRESA=[
  {id:'ga-55-vsd',label:'GA 55 VSD',group:'Maxipresa 2500'}
];
const COMPRESOARE_SALA=[
  {id:'ga-250-1',label:'GA-250 1',group:'Sala compresoare'},
  {id:'ga-250-2',label:'GA-250 2',group:'Sala compresoare'},
  {id:'marathon-300',label:'Marathon 300',group:'Sala compresoare'},
  {id:'siroko',label:'Siroko',group:'Sala compresoare'}
];
const COMPRESOARE_PRELUCRARI=[
  {id:'ga-250-prelucrari',label:'GA-250',group:'Compres.Prelucrari'},
  {id:'ga-160-prelucrari',label:'GA-160',group:'Compres.Prelucrari'}
];
const ALL_COMPRESOARE=[...COMPRESOARE_MAXIPRESA,...COMPRESOARE_SALA,...COMPRESOARE_PRELUCRARI];
const ALL_COMPRESOARE_IDS=ALL_COMPRESOARE.map(c=>c.id);
const COMPRESOR_BY_ID=new Map(ALL_COMPRESOARE.map(c=>[c.id,c]));


const DEFAULT_OPERATIUNI=['Incalzire SDV [Min]','Pauza de masa [Min]','Schimbare reper [Min]','Reglaj [Min]','Opriri neplanificate [Min]'];
const DEFAULT_DEPARTAMENTE=['Mecanic','Electric','Productie','Sculărie','Tehnic','Administrativ','Aprovizionare'];
const OPRIRI_DEPARTAMENTE=['Mecanic','Electric','Productie','Sculărie','Tehnic','Administrativ','Aprovizionare'];
const TIME_LOSS_DEFS=[
  {key:'pauza',title:'Pauză de masă',op:'Pauza de masa [Min]',dep:'',defaultMinute:30,required:true,fixedOp:true,fixedDep:true,obs:false},
  {key:'incalzire',title:'Încălzire SDV',op:'Incalzire SDV [Min]',dep:'Tehnologia Procesului',defaultMinute:45,required:true,fixedOp:true,fixedDep:true,obs:false},
  {key:'schimbare',title:'Schimbare reper',op:'Schimbare reper [Min]',dep:'Productie',defaultMinute:'',required:false,fixedOp:true,fixedDep:true,obs:true},
  {key:'reglaj',title:'Reglaj',op:'Reglaj [Min]',dep:'Productie',defaultMinute:'',required:false,fixedOp:true,fixedDep:true,obs:true},
  {key:'oprire1',title:'Opriri neplanificate [Min] 1',op:'Opriri neplanificate [Min]',dep:'',defaultMinute:'',required:false,fixedOp:false,fixedDep:false,obs:true,altele:true},
  {key:'oprire2',title:'Opriri neplanificate [Min] 2',op:'Opriri neplanificate [Min]',dep:'',defaultMinute:'',required:false,fixedOp:false,fixedDep:false,obs:true,altele:true},
  {key:'oprire3',title:'Opriri neplanificate [Min] 3',op:'Opriri neplanificate [Min]',dep:'',defaultMinute:'',required:false,fixedOp:false,fixedDep:false,obs:true,altele:true},
  {key:'oprire4',title:'Opriri neplanificate [Min] 4',op:'Opriri neplanificate [Min]',dep:'',defaultMinute:'',required:false,fixedOp:false,fixedDep:false,obs:true,altele:true}
];

function toNum(v){if(v==null)return 0;let s=String(v).trim().replace(/\s/g,'');if(!s)return 0;if(s.includes(',')&&s.includes('.'))s=s.replace(/\./g,'').replace(',','.');else if(s.includes(','))s=s.replace(',','.');const n=Number(s);return isFinite(n)?n:0}
function fmt(n,d=0){return Number(n||0).toLocaleString('ro-RO',{maximumFractionDigits:d,minimumFractionDigits:d})}
function dateToDMY(v){if(!v)return''; if(/^\d{4}-\d{2}-\d{2}$/.test(v)){const[a,b,c]=v.split('-');return `${c}.${b}.${a}`} return String(v).replace(/-/g,'.').replace(/\//g,'.')}
function dmyToInput(v){const m=String(v||'').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);return m?`${m[3]}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}`:''}
function yearFromDMY(v){const m=String(v||'').match(/(19|20)\d{2}$/);return m?m[0]:String(new Date().getFullYear())}
function monthNameFromDMY(v){const m=String(v||'').match(/^\d{1,2}\.(\d{1,2})\./);return m?MONTHS[Number(m[1])-1]||'':''}
function norm(s){return upper(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[,]/g,'.').replace(/[^A-Z0-9]+/g,' ').replace(/\s+/g,' ').trim()}
function nospace(s){return norm(s).replace(/\s+/g,'')}
function pick(o,ks){for(const k of ks){if(o&&o[k]!=null&&String(o[k]).trim()!=='')return o[k]}if(!o)return'';const nk=Object.keys(o);for(const key of nk){const a=norm(key);for(const k of ks){if(a===norm(k)&&String(o[key]).trim()!=='')return o[key]}}return''}
function extractArray(doc,keys){for(const key of keys){const value=doc?.[key];if(Array.isArray(value))return value.map(v=>String(v??'').trim()).filter(Boolean);if(Array.isArray(value?.items))return value.items.map(v=>String(v??'').trim()).filter(Boolean)}return[]}
function uniqueSorted(arr){return[...new Set((arr||[]).map(v=>clean(v)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ro'))}
function canonicalDepartment(value){const raw=String(value??'').trim();const n=norm(raw);const map={'PRODUCTIE':'Productie','TEHNOLOGIA PROCESULUI':'Tehnologia Procesului','MENTENANTA':'Mecanic','MECANIC':'Mecanic','ELECTRIC':'Electric','SCULARIE':'Sculărie','TEHNIC':'Tehnic'};return map[n]||raw}
function canonicalOperation(value){const raw=String(value??'').trim();const n=norm(raw);const map={'INCALZIRE SDV MIN':'Incalzire SDV [Min]','PAUZA DE MASA MIN':'Pauza de masa [Min]','SCHIMBARE REPER MIN':'Schimbare reper [Min]','REGLAJ MIN':'Reglaj [Min]','OPRIRI NEPLANIFICATE MIN':'Opriri neplanificate [Min]','ALTELE MIN':'Opriri neplanificate [Min]'};return map[n]||raw}
function helperItemSection(r){return clean(pick(r,['section_key','sectionKey','section_id','sectionId','CHEIE_SECTIUNE','CHEIE_SECȚIUNE','cheie_sectiune','cheie_secțiune','cheie','CHEIE','key','KEY','helper_key','item_key','section','sectiune','secțiune','categorie','category']));}
function helperItemModule(r){return clean(pick(r,['modul','MODUL','module','MODULE']));}
function helperItemValue(r){return clean(pick(r,['label','LABEL','valoare','VALOARE','value','VALUE','item_value','ITEM_VALUE','nume','NUME','operator','OPERATOR','name','NAME','text','TEXT']));}
function helperItemOrder(r){return toNum(pick(r,['ordine','ORDINE','order','ORDER','sort','SORT','position','pozitie','POZITIE']))||0;}
function helperItemActive(r){const v=pick(r,['activ','ACTIV','active','ACTIVE','is_active','IS_ACTIVE']);if(v===null||v===undefined||String(v).trim()==='')return true;return !['0','false','nu','no','inactiv','inactive'].includes(String(v).toLowerCase().trim());}
async function detectCols(){const out=[];for(const c of ['content','data']){try{const{error}=await sb.from(DOC_TABLE).select(c).limit(1);if(!error)out.push(c)}catch(e){}}return out.length?out:['content']}
async function readDoc(k){DOC_COLS=DOC_COLS||await detectCols();const{data,error}=await sb.from(DOC_TABLE).select([...DOC_COLS,'updated_at'].join(',')).eq('doc_key',k).maybeSingle();if(error)throw error;return{payload:data?(data.content??data.data??null):null,updated_at:data?.updated_at||null}}
async function writeDoc(k,p){DOC_COLS=DOC_COLS||await detectCols();const up={doc_key:k,updated_at:p.updated_at||nowIso()};if(DOC_COLS.includes('content'))up.content=p;else if(DOC_COLS.includes('data'))up.data=p;const{error}=await sb.from(DOC_TABLE).upsert(up,{onConflict:'doc_key'});if(error)throw error}
async function loadHelpers(){try{const [d,f,t]=await Promise.all([sb.from('rf_helper_repere_debitare').select('*').limit(5000),sb.from('rf_helper_repere_forjate').select('*').limit(5000),sb.from('rf_helper_tacturi').select('*').limit(5000)]);HELPERS={...HELPERS,repere_debitare:d.data||[],repere_forjate:f.data||[],tacturi:t.data||[]};}catch(e){HELPERS={...HELPERS,repere_debitare:[],repere_forjate:[],tacturi:[]}}try{const hd=await readDoc('helper-data');const raw=hd.payload||{};HELPERS.probleme_operatiuni=uniqueSorted(extractArray(raw,['probleme_operatiuni','operatiuni_probleme','operatiuni'])).map(canonicalOperation);HELPERS.probleme_departamente=uniqueSorted(extractArray(raw,['probleme_departamente','departamente','departamente_probleme']).map(canonicalDepartment));}catch(e){}}
function isActive(r){const v=r?.is_active??r?.IS_ACTIVE??r?.activ??r?.ACTIV;if(v==null||v==='')return true;return !['0','false','nu','inactiv','inactive'].includes(String(v).toLowerCase())}
function addVar(map,code,row){[norm(code),nospace(code)].forEach(k=>{if(k&&!map.has(k))map.set(k,row)})}
function maps(){const repD=new Map(),repDVariants=new Map(),repF=new Map(),tact=new Map();function addDVariant(code,row){[norm(code),nospace(code)].forEach(k=>{if(!k)return;const list=repDVariants.get(k)||[];const d=nospace(pick(row,['DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru'])),c=nospace(pick(row,['CALITATE_OTEL','calitate_otel','CALITATE','calitate']));const key=d+'|'+c;const idx=list.findIndex(x=>nospace(pick(x,['DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru']))+'|'+nospace(pick(x,['CALITATE_OTEL','calitate_otel','CALITATE','calitate']))===key);if(idx>=0)list[idx]=row;else list.push(row);repDVariants.set(k,list)})}(HELPERS.repere_debitare||[]).forEach(r=>{if(isActive(r)){const c=pick(r,['REPER_DEBITARE','reper_debitare','REPER','reper','COD']);addVar(repD,c,r);addDVariant(c,r)}});(HELPERS.repere_forjate||[]).forEach(r=>{if(isActive(r))addVar(repF,pick(r,['REPER_FORJAT','reper_forjat','REPER_FORJATE','REPER','reper']),r)});function addT(a,b,v){[norm(a),nospace(a)].forEach(aa=>[norm(b),nospace(b)].forEach(bb=>{if(aa&&bb&&v>0){if(!tact.has(aa+'|'+bb))tact.set(aa+'|'+bb,v);if(!tact.has('*|'+bb))tact.set('*|'+bb,v)}}))}(HELPERS.tacturi||[]).forEach(r=>{if(!isActive(r))return;const v=toNum(pick(r,['TACT_SEC','tact_sec','TACT','Tact (sec)','TactSec']));addT(pick(r,['CIOCAN','UTILAJ','utilaj','Linie']),pick(r,['REPER','reper','REPER_FORJAT','reper_forjat']),v)});return{repD,repDVariants,repF,tact}}
function addDVariant(code,row){[norm(code),nospace(code)].forEach(k=>{if(!k)return;const list=repDVariants.get(k)||[];const d=nospace(pick(row,['DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru'])),c=nospace(pick(row,['CALITATE_OTEL','calitate_otel','CALITATE','calitate']));const key=d+'|'+c;const idx=list.findIndex(x=>nospace(pick(x,['DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru']))+'|'+nospace(pick(x,['CALITATE_OTEL','calitate_otel','CALITATE','calitate']))===key);if(idx>=0)list[idx]=row;else list.push(row);repDVariants.set(k,list)})}
function addT(a,b,v){[norm(a),nospace(a)].forEach(aa=>[norm(b),nospace(b)].forEach(bb=>{if(aa&&bb&&v>0){if(!tact.has(aa+'|'+bb))tact.set(aa+'|'+bb,v);if(!tact.has('*|'+bb))tact.set('*|'+bb,v)}}))}
function kgDeb(d){return toNum(pick(d,['KG_BUC_DEBITAT','KG_BUC','KG_BUC_DEBITARE','KGBUC']))}
function kgFor(f){return toNum(pick(f,['KG_BUC_FORJAT','KG_BUC_FORJ','KG_BUC','KG_BUC_FORJAT_KG']))}
function findDebitVariant(m,code,f){const keys=[norm(code),nospace(code)].filter(Boolean);const fd=nospace(pick(f||{},['DIMENSIUNE_OTEL','dimensiune_otel','DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru']));const fc=nospace(pick(f||{},['CALITATE_OTEL','calitate_otel','CALITATE','calitate']));for(const k of keys){const list=(m.repDVariants&&m.repDVariants.get(k))||[];if(list.length){if(fd&&fc){const exact=list.find(x=>nospace(pick(x,['DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru']))===fd&&nospace(pick(x,['CALITATE_OTEL','calitate_otel','CALITATE','calitate']))===fc);if(exact)return exact}if(fd){const byD=list.find(x=>nospace(pick(x,['DIAMETRU_OTEL','diametru_otel','DIAMETRU','diametru']))===fd);if(byD)return byD}return list[0]}}return null}
function fillAuto(row){const m=maps();const rk=norm(row.reper),rn=nospace(row.reper);const f=m.repF.get(rk)||m.repF.get(rn)||null;let d=findDebitVariant(m,row.reper,f)||m.repD.get(rk)||m.repD.get(rn)||null;if(f&&!d){const org=pick(f,['REPER_DEBITARE_ORIGINE','REPER_DEBITARE','REPER_DEBITAT','ORIGINE','REPER_ORIGINE']);d=findDebitVariant(m,org,f)||m.repD.get(norm(org))||m.repD.get(nospace(org))||null}if(d){const dia=pick(d,['DIAMETRU_OTEL','DIAMETRU']);row.diametru=dia?('ø '+String(dia).replace(/^ø\s*/i,'')):row.diametru;row.calitate=pick(d,['CALITATE_OTEL','CALITATE'])||row.calitate;row.kg_buc_debitat=kgDeb(d)||0}else if(f){const dia=pick(f,['DIAMETRU_OTEL','DIAMETRU']);row.diametru=dia?('ø '+String(dia).replace(/^ø\s*/i,'')):row.diametru;row.calitate=pick(f,['CALITATE_OTEL','CALITATE'])||row.calitate}if(f)row.kg_buc_forjat=kgFor(f)||0;row.tact_sec=m.tact.get(norm(row.ciocan)+'|'+norm(row.reper))||m.tact.get(nospace(row.ciocan)+'|'+nospace(row.reper))||m.tact.get('*|'+norm(row.reper))||0;return row}
function recalc(row){fillAuto(row);const buc=toNum(row.buc_realizate),rebut=toNum(row.rebut),tact=toNum(row.tact_sec),inc=toNum(row.incalzire_sdv_min),pauza=toNum(row.pauza_masa_min),sch=toNum(row.schimbare_reper_min),reg=toNum(row.reglaj_min),opr=toNum(row.opriri_min);const totalOre=toNum(row.total_ore_lucrate)||8,totalMinute=Math.max(0,totalOre*60);const baseline=Math.max(0,totalMinute-inc-pauza),runtime=Math.max(0,baseline-(sch+reg+opr));row.total_minute_lucrate=totalMinute;row.timp_dispon_min=baseline;row.disponibilitate=baseline?runtime/baseline:0;row.planificat=tact?Math.round(runtime*60/tact):0;row.performanta=(runtime&&tact)?(buc*tact)/(runtime*60):0;row.procent_calitate=buc?(buc-rebut)/buc:0;row.oee=row.disponibilitate*row.performanta*row.procent_calitate;row.kg_semif_debit=buc*toNum(row.kg_buc_debitat);row.kg_forj=buc*toNum(row.kg_buc_forjat);row.combinare_matrite='';return row}
function extractRowsFromPayload(p){if(Array.isArray(p))return p;if(Array.isArray(p?.rows))return p.rows;if(Array.isArray(p?.content?.rows))return p.content.rows;if(Array.isArray(p?.data?.rows))return p.data.rows;return[]}
async function readProblemeRows(keys){const wanted=Array.isArray(keys)&&keys.length?keys:['probleme-raportate','probleme_raportate','Probleme Raportate'];const rows=[];const seen=new Set();for(const k of wanted){try{const d=await readDoc(k);extractRowsFromPayload(d.payload).forEach(r=>{let sig='';try{sig=JSON.stringify(r)}catch(e){sig=String(Math.random())}if(!seen.has(sig)){seen.add(sig);rows.push(r)}})}catch(e){}}return rows}
async function writeProblemeDoc(key,rows){await writeDoc(key,{app:'PROBLEME_RAPORTATE',version:1,year:key.includes(':')?key.split(':').pop():'',updated_at:nowIso(),rows})}
function problemRowYear(r){const y=String(r?.an||r?.ANUL||'').trim();if(y)return y;const d=String(r?.data||r?.DATA||'');const m=d.match(/(19|20)\d{2}/);return m?m[0]:''}
function problemSig(r){return String(r.report_id||'')+'|'+String(r.id||'')+'|'+String(r.DATA||r.data||'')+'|'+String(r.UTILAJ||r.utilaj||'')+'|'+String(r.SCHIMBUL||r.schimbul||'')+'|'+String(r['Denumire operațiune']||r.operatiune||'')+'|'+String(r['Timp Minute Pierdute']||r.timp_minute||'')+'|'+String(r['Observații']||r.observatii||'')+'|'+String(r.Departament||r.departament||'')}
function dedupeProblemRows(rows){const seen=new Set();return(rows||[]).filter(r=>{const sig=problemSig(r);if(seen.has(sig))return false;seen.add(sig);return true})}
function makeProblemRows(row,timeLoss){return(timeLoss||[]).filter(t=>t.minute>0&&t.operatiune&&(!t.altele||(t.departament&&t.observatii))).map(t=>{const plan=t.operatiune==='Opriri neplanificate [Min]'?'NU':'DA';return{id:'rf-'+row.id+'-'+t.key,report_id:row.id,an:row.an,luna:row.luna,data:row.data,schimbul:row.schimb,utilaj:row.ciocan,reper:row.reper,timp_minute:String(t.minute),observatii:t.observatii||'',operatiune:t.operatiune,departament:t.departament,planificat:plan,ANUL:row.an,LUNA:row.luna,DATA:row.data,SCHIMBUL:row.schimb,UTILAJ:row.ciocan,REPER:row.reper,'Timp Minute Pierdute':String(t.minute),'Observații':t.observatii||'','Denumire operațiune':t.operatiune,Departament:t.departament,'Planificat (DA/NU)':plan,updated_at:nowIso(),source:'raport-forja'}})}
async function saveProblemeForReport(row,timeLoss){const add=makeProblemRows(row,timeLoss);const yearKey=PROBLEME_DOC+':'+row.an;let baseRows=await readProblemeRows([PROBLEME_DOC,'probleme_raportate','Probleme Raportate']);baseRows=baseRows.filter(r=>String(r.report_id||'')!==String(row.id));baseRows=dedupeProblemRows([...baseRows,...add]);let yearRows=await readProblemeRows([yearKey]);yearRows=yearRows.filter(r=>String(r.report_id||'')!==String(row.id));yearRows=dedupeProblemRows([...yearRows,...baseRows.filter(r=>String(problemRowYear(r))===String(row.an))]);await writeProblemeDoc(PROBLEME_DOC,baseRows);await writeProblemeDoc(yearKey,yearRows)}
function programUtilajeId(row){return `${row.data}|${row.schimb}|${row.ciocan}`}
function normalizeProgramUtilajePayload(payload){const list=extractRowsFromPayload(payload).map(r=>({
  id:String(r.id||`${r.data||r.DATA||''}|${r.schimbul||r.SCHIMBUL||r.schimb||''}|${r.utilaj||r.UTILAJ||r.ciocan||''}`),
  an:String(r.an||r.ANUL||yearFromDMY(r.data||r.DATA||'')),
  luna:String(r.luna||r.LUNA||monthNameFromDMY(r.data||r.DATA||'')),
  data:dateToDMY(r.data||r.DATA||''),
  schimbul:String(r.schimbul||r.SCHIMBUL||r.schimb||''),
  utilaj:String(r.utilaj||r.UTILAJ||r.ciocan||''),
  ore_lucrate:toNum(r.ore_lucrate||r.ORE_LUCRATE||r.ore||r.hours),
  observatii:String(r.observatii||r.OBSERVATII||''),
  source:r.source||'',
  report_id:r.report_id||''
})).filter(r=>r.data&&r.utilaj&&r.ore_lucrate>0);return list}
async function syncProgramUtilajeFromReport(row){
  const totalOre=toNum(row.total_ore_lucrate);
  if(!(totalOre>0))return false;
  const doc=await readDoc(PROGRAM_UTILAJE_DOC);
  const payload=doc.payload||{rows:[]};
  let programRows=normalizeProgramUtilajePayload(payload);
  const id=programUtilajeId(row);
  const ix=programRows.findIndex(r=>r.id===id || (r.data===row.data&&String(r.schimbul)===String(row.schimb)&&String(r.utilaj)===String(row.ciocan)));
  const obs=`Automat din Raport Forjă • ${fmt(totalOre,2)} ore • ${row.reper} • ${fmt(row.buc_realizate,0)} buc`;
  const programRow={id,an:String(row.an),luna:row.luna,data:row.data,schimbul:String(row.schimb),utilaj:row.ciocan,ore_lucrate:totalOre,observatii:obs,source:'raport-forja',report_id:row.id,updated_at:nowIso()};
  if(ix>=0)programRows[ix]={...programRows[ix],...programRow}; else programRows.push(programRow);
  const nextPayload=(payload&&typeof payload==='object'&&!Array.isArray(payload))?{...payload}:{app:'PROGRAM_UTILAJE'};
  nextPayload.rows=programRows;nextPayload.updated_at=nowIso();
  await writeDoc(PROGRAM_UTILAJE_DOC,nextPayload);
  return true;
}
function normalizeCompresorId(raw,utilajHint){
  const s=clean(raw);if(!s)return'';
  const low=s.toLowerCase();
  if(COMPRESOR_BY_ID.has(low))return low;
  const n=nospace(s);
  if(n==='GA55VSD'||n==='GA55')return'ga-55-vsd';
  if(n==='GA2501')return'ga-250-1';
  if(n==='GA2502')return'ga-250-2';
  if(n==='MARATHON300'||n==='MARATHON')return'marathon-300';
  if(n==='SIROKO')return'siroko';
  if(n==='GA250PRELUCRARI'||n==='GA250')return'ga-250-prelucrari';
  if(n==='GA160PRELUCRARI'||n==='GA160')return'ga-160-prelucrari';
  return'';
}
function normalizeCompresoareArray(raw,utilajHint){
  if(!raw)return[];
  const arr=Array.isArray(raw)?raw:String(raw).split(/[,;|]+/);
  const isMP=norm(utilajHint||$('utilaj')?.value||'')==='MP';
  const allowedForjaIds=new Set((isMP?COMPRESOARE_MAXIPRESA:COMPRESOARE_SALA).map(c=>c.id));
  const allowedPrelIds=new Set(COMPRESOARE_PRELUCRARI.map(c=>c.id));
  const out=[];
  arr.forEach(item=>{
    const id=normalizeCompresorId(typeof item==='object'?(item.id||item.key||item.label):item,utilajHint);
    if(!id||out.includes(id))return;
    if(allowedForjaIds.has(id)||allowedPrelIds.has(id))out.push(id);
  });
  return out;
}
function formatCompresoareText(list){
  const ids=Array.isArray(list)?list:normalizeCompresoareArray(list);
  return ids.map(id=>{
    const c=COMPRESOR_BY_ID.get(id);
    if(!c)return id;
    return c.group==='Compres.Prelucrari'?`${c.label} (Prelucrări)`:c.label;
  }).filter(Boolean).join(', ');
}
function urmarireUtilajeManualDocKey(year,month){
  return 'urmarire-utilaje:manual:'+year+'-'+String(month).padStart(2,'0');
}
async function syncUrmarireUtilajeCompressorsForDate(dmyDate,forjateYearRows,extra){
  const m=String(dmyDate||'').trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if(!m)return false;
  const day=Number(m[1]),month=Number(m[2]),year=Number(m[3]);
  if(!(day>=1&&day<=31&&month>=1&&month<=12&&year>=2000))return false;
  const docKey=urmarireUtilajeManualDocKey(year,month);
  let existingValues={};
  try{
    const doc=await readDoc(docKey);
    if(doc.payload&&doc.payload.values&&typeof doc.payload.values==='object'){
      existingValues={...doc.payload.values};
    }
  }catch(e){}
  const shiftsByComp=new Map();
  ALL_COMPRESOARE_IDS.forEach(id=>shiftsByComp.set(id,new Set()));
  const sourceRows=Array.isArray(forjateYearRows)?forjateYearRows:REPORTS;
  sourceRows.forEach(r=>{
    if(dateToDMY(r.data||r.DATA||'')!==dmyDate)return;
    const sh=Number(String(r.schimb||r.schimbul||r.SCHIMB||'').trim());
    if(!(sh>=1&&sh<=3))return;
    const comps=normalizeCompresoareArray(r.compresoare||r.compressors||r.compresoare_folosite,r.ciocan||r.utilaj);
    comps.forEach(id=>{
      if(shiftsByComp.has(id))shiftsByComp.get(id).add(sh);
    });
  });
  /* bifele din Rapoarte secție (DD-51 Forjă + Maxipresa) pentru ziua respectivă */
  (Array.isArray(extra)?extra:[]).forEach(x=>{const sh=Number(x&&x.shift)||1;if(x&&shiftsByComp.has(x.id))shiftsByComp.get(x.id).add(sh);});
  ALL_COMPRESOARE_IDS.forEach(id=>{
    const hours=(shiftsByComp.get(id)?.size||0)*8;
    const rowObj=(existingValues[id]&&typeof existingValues[id]==='object')?{...existingValues[id]}:{};
    rowObj[String(day)]=hours;
    existingValues[id]=rowObj;
  });
  const ts=nowIso();
  await writeDoc(docKey,{app:'URMARIRE_UTILAJE',version:1,year,month,updated_at:ts,values:existingValues});
  return true;
}
async function deleteProgramUtilajeForReport(row){
  try{const doc=await readDoc(PROGRAM_UTILAJE_DOC);const payload=doc.payload||{rows:[]};let programRows=normalizeProgramUtilajePayload(payload);const before=programRows.length;programRows=programRows.filter(r=>!(String(r.source||'')==='raport-forja'&&String(r.report_id||'')===String(row.id)));if(programRows.length!==before){const nextPayload=(payload&&typeof payload==='object'&&!Array.isArray(payload))?{...payload}:{app:'PROGRAM_UTILAJE'};nextPayload.rows=programRows;nextPayload.updated_at=nowIso();await writeDoc(PROGRAM_UTILAJE_DOC,nextPayload)}}catch(e){console.warn('Nu am putut șterge program utilaje automat',e)}
}
async function deleteProblemeForReport(reportId,year){let baseRows=await readProblemeRows([PROBLEME_DOC,'probleme_raportate','Probleme Raportate']);baseRows=baseRows.filter(r=>String(r.report_id||'')!==String(reportId));baseRows=dedupeProblemRows(baseRows);await writeProblemeDoc(PROBLEME_DOC,baseRows);if(year){const yearKey=PROBLEME_DOC+':'+year;let yearRows=await readProblemeRows([yearKey]);yearRows=yearRows.filter(r=>String(r.report_id||'')!==String(reportId));yearRows=dedupeProblemRows([...yearRows,...baseRows.filter(r=>String(problemRowYear(r))===String(year))]);await writeProblemeDoc(yearKey,yearRows)}}
async function loadOps(){const d=await readDoc(OPS_DOC);REPORTS=(d.payload&&Array.isArray(d.payload.rows))?d.payload.rows:[]}
async function saveOps(){await writeDoc(OPS_DOC,{app:'RAPORT_FORJA_OPERATORI',version:1,updated_at:nowIso(),rows:REPORTS})}
async function loadForjateYear(y){const d=await readDoc(FORJATE_PREFIX+y);return(d.payload&&Array.isArray(d.payload.rows))?d.payload.rows:[]}
async function saveForjateYear(y,rows){const ts=nowIso();await writeDoc(FORJATE_PREFIX+y,{app:'FORJATE',version:1,year:y,updated_at:ts,rows});let idx={years:[],updatedAtByYear:{}};try{const d=await readDoc(FORJATE_INDEX);if(d.payload){idx.years=Array.isArray(d.payload.years)?d.payload.years:[];idx.updatedAtByYear=d.payload.updatedAtByYear||{}}}catch(e){}if(!idx.years.includes(y))idx.years.push(y);idx.updatedAtByYear[y]=ts;await writeDoc(FORJATE_INDEX,{app:'FORJATE_INDEX',version:1,years:idx.years.sort(),currentYear:String(new Date().getFullYear()),updatedAtByYear:idx.updatedAtByYear,savedAt:ts,updated_at:ts})}
async function prepareRaportForjaArchiveRow(row,old,ops){
  try{
    if(window.KADDigitalArchive&&typeof window.KADDigitalArchive.prepareDocumentRow==='function'){
      return await window.KADDigitalArchive.prepareDocumentRow({
        sb:sb,
        user:USER,
        pageKey:PAGE_KEY,
        documentType:'raport-forja',
        documentPrefix:'RF',
        row:row,
        oldData:old||null
      });
    }
  }catch(e){console.warn('Arhiva digitală: nu am putut pregăti metadatele raportului',e)}
  return row;
}
async function recordRaportForjaArchiveChange(oldData,newData,action,reason){
  try{
    if(window.KADDigitalArchive&&typeof window.KADDigitalArchive.recordChange==='function'){
      await window.KADDigitalArchive.recordChange({
        sb:sb,
        user:USER,
        pageKey:PAGE_KEY,
        documentType:'raport-forja',
        documentPrefix:'RF',
        action:action,
        oldData:oldData||null,
        newData:newData||null,
        documentId:(newData&&newData.document_id)||(oldData&&oldData.document_id)||(newData&&newData.id)||(oldData&&oldData.id)||'',
        documentNo:(newData&&newData.document_no)||(oldData&&oldData.document_no)||'',
        versionNo:(newData&&newData.version_no)||(newData&&newData.audit_version)||null,
        status:(newData&&newData.document_status)||(newData&&newData.status)||'',
        reason:reason||''
      });
    }
  }catch(e){console.warn('Arhiva digitală: nu am putut salva auditul raportului',e)}
}

/* ---- API ---- */
async function ensure(client,user){sb=client;USER=user||USER;if(Date.now()-helpersLoaded>10*60*1000){await loadHelpers();helpersLoaded=Date.now();}}
/* row: câmpurile din readForm(); ops: [{post,slot,name,hours}]; timeLoss: ca collectTimeLoss() */
function buildRow(input){const r=Object.assign({},input);r.an=yearFromDMY(r.data);r.luna=monthNameFromDMY(r.data);r.compresoare=normalizeCompresoareArray(r.compresoare||[],r.ciocan);r.compresoare_text=formatCompresoareText(r.compresoare);
 const tl=r.time_loss||[];const m=k=>{const t=tl.find(x=>x.key===k);return t?toNum(t.minute):0;};r.schimbare_reper_min=m('schimbare');r.reglaj_min=m('reglaj');r.opriri_min=m('oprire1')+m('oprire2')+m('oprire3')+m('oprire4');r.incalzire_sdv_min=m('incalzire');r.pauza_masa_min=m('pauza');r.kg_buc_debitat=0;r.kg_buc_forjat=0;recalc(r);const ms=upper(r.matrita_sup),mi=upper(r.matrita_inf);r.combinare_matrite=ms&&mi?ms+'+'+mi:'';return r;}
function validateRow(row,timeLoss){const miss=[];if(!row.data)miss.push('Data');if(!row.schimb)miss.push('Schimbul');if(!row.ciocan)miss.push('Utilaj');if(!(row.compresoare||[]).length)miss.push('Compresoare folosite');if(!row.reper)miss.push('Reper');if(!(row.buc_realizate>0))miss.push('Cantitate produsă (BUNE)');if(row.rebut<0)miss.push('Rebut corect');if(!row.marcaj)miss.push('Marcaj matriță');if(!row.matrita_sup)miss.push('Matriță superioară');if(!(row.inaltime_sup>0))miss.push('Înălțime superioară');if(!row.matrita_inf)miss.push('Matriță inferioară');if(!(row.inaltime_inf>0))miss.push('Înălțime inferioară');if(norm(row.ciocan)==='MP'&&!row.portmatrita)miss.push('Denumire portmatriță');if(!(toNum(row.total_ore_lucrate)>0))miss.push('Total ore lucrate');
 (timeLoss||[]).forEach(t=>{const hasMin=!!t.rawMinute,hasDep=!!clean(t.departament),hasObs=!!clean(t.observatii),hasOp=!!clean(t.operatiune);if(t.required&&!hasMin)miss.push(t.title+' minute');if(hasMin&&t.minute<0)miss.push(t.title+' minute corecte');if(hasObs){if(!hasOp)miss.push(t.title+' denumire operațiune');if(!hasMin||!(t.minute>0))miss.push(t.title+' minute');if(!hasDep)miss.push(t.title+' departament');}});
 if(!row.diametru)miss.push('Dimensiune oțel (nu e în Helper pentru reper)');if(!row.calitate)miss.push('Calitate oțel (nu e în Helper pentru reper)');if(!row.tact_sec)miss.push('Tact (nu e în Helper pentru utilaj + reper)');return miss;}
/* rând existent pus din RAPORT FORJĂ pentru aceeași zi/schimb/utilaj/reper (ca să nu dublăm) */
async function findDuplicate(row){const rows=await loadForjateYear(row.an);return rows.find(r=>r.id!==row.id&&r.source!=='rapoarte-sectie'&&r.data===row.data&&String(r.schimb)===String(row.schimb)&&norm(r.ciocan)===norm(row.ciocan)&&norm(r.reper)===norm(row.reper))||null;}
/* Cod KAT/CAT nu e pe fișe: îl iau din ultimul rând din Forjate cu același reper și același marcaj (altfel același reper + utilaj) */
async function codCatFromHistory(row){const y=+row.an;let rows=[];for(const yy of [y,y-1]){try{rows=rows.concat(await loadForjateYear(yy));}catch(e){}}
 const ok=r=>r&&r.id!==row.id&&clean(r.cod_cat_dk)&&norm(r.reper)===norm(row.reper);const byDate=(a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''));
 const c=rows.filter(r=>ok(r)&&norm(r.marcaj)===norm(row.marcaj)).sort(byDate)[0]||rows.filter(r=>ok(r)&&norm(r.ciocan)===norm(row.ciocan)).sort(byDate)[0];return c?upper(c.cod_cat_dk):'';}
async function save(client,user,input,ops){await ensure(client,user);const timeLoss=input.time_loss||[];let row=buildRow(input);if(!row.cod_cat_dk&&row.reper){try{row.cod_cat_dk=await codCatFromHistory(row);}catch(e){}}const miss=validateRow(row,timeLoss);if(miss.length)return {ok:false,miss,row};
 const dup=await findDuplicate(row);if(dup)return {ok:false,dup:true,miss:['Există deja un raport în RAPORT FORJĂ pentru '+row.data+' · schimb '+row.schimb+' · '+row.ciocan+' · '+row.reper+'. Nu l-am dublat.'],row};
 await loadOps();const old=REPORTS.find(r=>r.id===row.id)||null;if(old){row.created_at=old.created_at||row.created_at;}
 row=await prepareRaportForjaArchiveRow(row,old,ops);
 if(old&&String(old.an)!==String(row.an)){let oldRows=await loadForjateYear(old.an);oldRows=oldRows.filter(r=>r.id!==row.id);await saveForjateYear(old.an,oldRows);await deleteProblemeForReport(row.id,old.an);}
 if(old)await deleteProgramUtilajeForReport(old);
 const y=row.an;let rows=await loadForjateYear(y);const ix=rows.findIndex(r=>r.id===row.id);if(ix>=0)rows[ix]=row;else rows.push(row);
 const savedReport={...row,operatori:ops,saved_at:nowIso()};const rix=REPORTS.findIndex(r=>r.id===row.id);if(rix>=0)REPORTS[rix]=savedReport;else REPORTS.push(savedReport);
 /* ordinea contează: Forjate + operatorii (Bonus lunar) se scriu primii, apoi restul */
 await saveForjateYear(y,rows);await saveOps();await saveProblemeForReport(row,timeLoss);
 try{if(old&&old.data&&old.data!==row.data){const oy=(String(old.an)===String(y))?rows:await loadForjateYear(old.an);await syncUrmarireUtilajeCompressorsForDate(old.data,oy);}await syncUrmarireUtilajeCompressorsForDate(row.data,rows);}catch(ce){console.warn('Urmărire utilaje compresoare',ce);}
 let program=true;try{await syncProgramUtilajeFromReport(row);}catch(pe){program=false;console.warn('Program utilaje',pe);}
 await recordRaportForjaArchiveChange(old,savedReport,old?'UPDATE':'CREATE',old?'Corectare raport (Rapoarte secție)':'Salvare raport (Rapoarte secție)');
 return {ok:true,row,program};}
async function remove(client,user,id){await ensure(client,user);await loadOps();const old=REPORTS.find(r=>r.id===id);const an=old?old.an:null;if(!old)return false;let rows=await loadForjateYear(an);rows=rows.filter(r=>r.id!==id);await saveForjateYear(an,rows);await deleteProblemeForReport(id,an);await deleteProgramUtilajeForReport(old);REPORTS=REPORTS.filter(r=>r.id!==id);await saveOps();try{await syncUrmarireUtilajeCompressorsForDate(old.data,rows);}catch(e){}await recordRaportForjaArchiveChange(old,null,'DELETE','Ștergere raport (Rapoarte secție)');return true;}
async function idsWithPrefix(client,user,prefix){await ensure(client,user);await loadOps();return REPORTS.filter(r=>String(r.id||'').startsWith(prefix)).map(r=>r.id);}
async function syncCompresoareZi(client,user,dmyDate,extra){await ensure(client,user);const y=String(dmyDate).slice(-4);const rows=await loadForjateYear(y);return syncUrmarireUtilajeCompressorsForDate(dmyDate,rows,extra);}
async function saveProbleme(client,user,row,timeLoss){await ensure(client,user);row.an=yearFromDMY(row.data);row.luna=monthNameFromDMY(row.data);await saveProblemeForReport(row,timeLoss);}
async function deleteProbleme(client,user,id,year){await ensure(client,user);const base=await readProblemeRows([PROBLEME_DOC,'probleme_raportate','Probleme Raportate']);const yr=year?await readProblemeRows([PROBLEME_DOC+':'+year]):[];if(!base.concat(yr).some(r=>String(r.report_id||'')===String(id)))return;await deleteProblemeForReport(id,year);}
async function helperInfo(client,user,utilaj,reper){await ensure(client,user);return recalc({ciocan:utilaj,reper,buc_realizate:0,rebut:0});}
root.KADRaportForjaCore={save,remove,syncCompresoareZi,saveProbleme,deleteProbleme,helperInfo,idsWithPrefix,DEFAULT_OPERATIUNI,canonicalOperation:v=>canonicalOperation(v),TIME_LOSS_DEFS,COMPRESOARE_MAXIPRESA,COMPRESOARE_SALA,COMPRESOARE_PRELUCRARI,OPRIRI_DEPARTAMENTE,canonicalDepartment:v=>canonicalDepartment(v),norm:v=>norm(v),toNum:v=>toNum(v)};
})(typeof window!=='undefined'?window:globalThis);
