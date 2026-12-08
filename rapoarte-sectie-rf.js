/* Rapoarte secție FORJA și MAXIPRESA → Forjate.
   La salvare, pentru fiecare DD-51 din zi (câte unul pe ciocan) se face un rând în Forjate, exact ca din RAPORT FORJĂ,
   luând datele DOAR din foi:
   - DD-51: reper, bune, rebut, schimb, șef de echipă, echipa pe posturi cu orele, compresoarele bifate, fișa de verificare;
   - Fișa de autocontrol a reperului (aceeași zi, același ciocan): marcaj, matriță sup./inf. + înălțimi, controlul pe flux;
   - DD-03 (dacă blocul „Raportare probleme” are scris utilajul): minutele de încălzire, pauză, bătut pene, reglaj, altele.
   Oțelul, calitatea, tactul, kg și planificatul se calculează din Helper Data ca în RAPORT FORJĂ (raport-forja-core.js). */
(function(root){
'use strict';
const C=()=>root.KADRaportForjaCore;
const FORJA_UTILAJ={'DD-51-2-5T':'2.5 T','DD-51-3TZR':'3 T ZR','DD-51-3-15TBR':'3 T BR','DD-51-5TCH':'5 T CHINA','DD-51-1-25T':'1.25 T'};
let api=null;
const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
const up=v=>clean(v).toUpperCase();
const nk=v=>up(v).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9]/g,'');
function num(v){const m=String(v??'').replace(/\s/g,'').match(/-?\d+(?:[.,]\d+)?/g);if(!m)return 0;const x=Number(m[m.length-1].replace(',','.'));return isFinite(x)?x:0;}
const dmy=iso=>/^\d{4}-\d{2}-\d{2}$/.test(iso||'')?iso.split('-').reverse().join('.'):'';
const titleCase=s=>clean(s).toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
/* „5T CH”, „3T-BR”, „1,25 T” … → numele utilajului din Forjate */
function canonUtilaj(x){const k=nk(x).replace(/,/g,'');if(!k)return '';if(/^MP|MAXI/.test(k))return 'MP';if(/125/.test(k))return '1.25 T';if(/ZR/.test(k))return '3 T ZR';if(/BR/.test(k)||/315/.test(k))return '3 T BR';if(/25T|^25/.test(k))return '2.5 T';if(/5T|CH/.test(k))return '5 T CHINA';return '';}
const GRP=()=>root.RS_GROUP==='forja'?'forja':'maxipresa';
const utilajOf=t=>!t?'':GRP()==='forja'?(FORJA_UTILAJ[t.id]||''):(t.id==='DD-51'?'MP':'');
const isDd51=t=>!!utilajOf(t);
const isAuto=t=>!!(t&&t.mat&&!/^DD-/.test(t.id||''));
const acReper=t=>clean(t.reper)||cellV(t,'C6')||String(t.id||'').replace(/^FC-/,'');
function isTarget(t){return isDd51(t)||isAuto(t)||!!(t&&t.id==='DD-03');}
const cellV=(t,a)=>clean(t.cells[a]&&t.cells[a].v);
const L=n=>String.fromCharCode(64+n);

/* ---- DD-51 ---- */
function team(t,v){const out=[];const HDR=/^(GENERATOR|APLATIZARE|CIOCANAR|AJUTOR CIOCANAR|MARCARE|LAMINOR|PRESA|FORJOR CIOCANAR|DEBAVURARE|CALIBRARE|ALTII|ALȚII):?$/i;
 for(let r=1;r<=t.rows;r++){const h=cellV(t,'H'+r);if(!HDR.test(h))continue;const post=/FORJOR/i.test(h)?'Ciocanar':titleCase(h.replace(/:$/,''));let slot=0;let oc='L';for(let c=9;c<=t.cols;c++){if(/^ORE:?$/i.test(cellV(t,L(c)+r))){oc=L(c);break;}}
  for(let k=r+1;k<=r+4;k++){const lab=cellV(t,'H'+k);if(lab&&!/^\d+:$/.test(lab))break;const name=clean(v['H'+k]).replace(/^\d+:\s*/,'');if(!name)continue;slot++;out.push({post,slot,name,hours:num(v[oc+k])});}}
 const g={};out.forEach(o=>(g[o.post]=g[o.post]||[]).push(o));Object.values(g).forEach(a=>a.forEach(o=>{if(!(o.hours>0))o.hours=Math.round(800/a.length)/100;}));return out;}
function checklist(t,v){const out=[];for(let r=1;r<=t.rows-2;r++){const lets=[];for(let c=1;c<=t.cols;c++){const x=cellV(t,L(c)+r);if(/^[A-H]\.?$/.test(x))lets.push([c,x[0]]);}if(!lets.length)continue;
 if(!/^\d+$/.test(cellV(t,L(lets[0][0])+(r+1))))continue;
 lets.forEach(([c0,g],i)=>{const c1=i+1<lets.length?lets[i+1][0]-1:t.cols;for(let c=c0;c<=c1;c++){const nr=cellV(t,L(c)+(r+1));if(!/^\d+$/.test(nr))continue;const val=clean(v[L(c)+(r+2)]);const ok=!!val&&!/^(nu|nok|0|-|✗)$/i.test(val);out.push({group:g,nr:+nr,checked:ok,bifat:ok,status:ok?'OK':(val?'NOK':''),observatii:ok?'':val});}});}return out;}
const COMP_BY_LABEL=[[/GA.?55/i,'ga-55-vsd'],[/GA.?250\s*1\b/i,'ga-250-1'],[/GA.?250\s*2\b/i,'ga-250-2'],[/MARATHON/i,'marathon-300'],[/SIROKO/i,'siroko'],[/GA.?250.*PRELUCR/i,'ga-250-prelucrari'],[/GA.?160/i,'ga-160-prelucrari']];
function compresoare(t,v,day){const ids=[];(t.checks||[]).forEach(a=>{const on=(day&&a in day)?!!day[a]:/^x$|✔|✓/i.test(clean(v[a]));if(!on)return;const p=a.match(/^([A-Z])(\d+)$/);let lab='';for(let c=p[1].charCodeAt(0)-65;c>=1&&!lab;c--)lab=cellV(t,L(c)+p[2]);const m=COMP_BY_LABEL.find(([re])=>re.test(lab));if(m&&!ids.includes(m[1]))ids.push(m[1]);});return ids;}

/* ---- Fișa de autocontrol ---- */
function autocontrol(t,v){const m=t.mat||{};const row0=Object.keys(t.cells).map(a=>a.match(/^A(\d+)$/)).filter(Boolean).map(x=>+x[1]).find(r=>/^(NR\.?|ORA)$/i.test(cellV(t,'A'+r)));
 /* MARCAJ de pe fișă: „RN-PT-DLN” = marcaj matriță RN · Cod KAT/CAT DLN */
 const mk=up(v.C14).replace(/\s+/g,''),mp=mk.match(/^([A-Z0-9]+)[-\/.]?PT[-\/.]?([A-Z0-9]+)$/);
 const sarja=up(v.C10).replace(/\s+/g,'');
 const res={marcaj:mp?mp[1]:(/^F[AĂ]R[AĂ]$/.test(mk)?'.':mk),codcat:mp?mp[2]:(/^[A-Z]{2,4}$/.test(sarja)&&/ȘARJ|SARJ/i.test(cellV(t,'A10'))?sarja:''),matrita_sup:up(v[m.sup]),inaltime_sup:num(v[m.hsup]),matrita_inf:up(v[m.inf]),inaltime_inf:num(v[m.hinf]),buc:num(v.C17),rebut:num(v.C18),plan:num(v.C16),fisa:null};
 if(row0){const cols=[];let tempC='',aspC='';for(let c=2;c<=t.cols;c++){const h=cellV(t,L(c)+row0);if(/TEMP/i.test(h))tempC=L(c);else if(/ASPECT/i.test(h))aspC=L(c);else if(h)cols.push([L(c),h]);}
  const rows=[];for(let r=row0+1;r<=row0+12;r++){if(!/^\d+$/.test(cellV(t,'A'+r)))break;const vals={};let any=false;cols.forEach(([c],i)=>{const x=clean(v[c+r]);vals['c'+i]=x;if(x)any=true;});const temp=clean(v[tempC+r]),asp=clean(v[aspC+r]);if(!any&&!temp&&!asp)continue;const o=cellV(t,'A'+r);rows.push({ora:/^ORA$/i.test(cellV(t,'A'+row0))&&/^\d{1,2}$/.test(o)?o+':00':o,temp:temp?temp+' ºC':'',aspect:asp,values:vals,fara_masuratori:!any,no_measurements:!any});}
  res.fisa={mode:'fisa_autocontrol',rows,cotes:cols.map(([,h])=>({name:h,label:h,tol:''})),reper:acReper(t),sheet:t.id,hasTemp:!!tempC,template_key:t.id};}
 return res;}

/* ---- DD-03: blocurile „Raportare probleme” (câte unul pe utilaj) ---- */
/* DD-03 Maxipresa: un singur bloc (utilaj în B5); A = operațiune, B = minute, C = observații, D = departament; „Atele” pe mai multe rânduri */
function dd03BlocksMP(t,v){const c=C();let r0=0;for(let r=1;r<=t.rows;r++)if(/Incalzire SDV/i.test(cellV(t,'A'+r))){r0=r;break;}if(!r0)return [];
 const hasDep=/^Departament$/i.test(cellV(t,'D'+(r0-1)));const mi=r=>clean(v['B'+r]),ob=r=>clean(v['C'+r]),dp=r=>{const x=hasDep?clean(v['D'+r]):'';return /^[-—–]?$/.test(x)?'':x;};
 const row=k=>{for(let r=r0;r<r0+6;r++)if(k.test(cellV(t,'A'+r)))return r;return 0;};const rI=row(/Incalzire/i),rP=row(/Pauza/i),rR=row(/Reglaj|Schimbare/i),rA=row(/^A[lt]?tele|Altele/i);
 let end=rA;if(rA){for(let r=rA+1;r<=t.rows;r++){if(cellV(t,'A'+r))break;end=r;}}
 const tl=defaults(),written=defaults().map(x=>Object.assign(x,{minute:0,rawMinute:''}));
 const set=(k,m,o,d)=>{for(const Lx of [tl,written]){const x=Lx.find(e=>e.key===k);x.rawMinute=m;x.minute=num(m);if(o!=null)x.observatii=o;if(d)x.departament=c.canonicalDepartment(d);}};
 if(mi(rI))set('incalzire',mi(rI));if(mi(rP))set('pauza',mi(rP));if(mi(rR))set(/schimb/i.test(ob(rR))?'schimbare':'reglaj',mi(rR),ob(rR),dp(rR)||null);
 const opr=[];if(rA)for(let r=rA;r<=end;r++){if(mi(r))opr.push([num(mi(r)),ob(r)||'Altele',dp(r)||'Productie']);}
 /* sunt doar 4 locuri de opriri: ce e în plus se adună în ultimul */
 while(opr.length>4){const x=opr.pop();const y=opr[3];y[0]+=x[0];y[1]+=' · '+x[1];}
 opr.forEach(([m,o,d],k)=>set('oprire'+(k+1),String(m),o,d));
 const name=clean(v.B5)||'MP-2500';return [{i:0,name,utilaj:canonUtilaj(name),tl,written,any:written.some(x=>x.minute>0)}];}
function dd03Blocks(t,v){if(cellV(t,'A9')&&/Incalzire SDV/i.test(cellV(t,'A9'))||(!Object.keys(t.cells).some(a=>/^B\d+$/.test(a)&&/Incalzire SDV/i.test(cellV(t,a)))))return dd03BlocksMP(t,v);const c=C();const out=[];let idx=0;for(let r0=1;r0<=t.rows;r0++){if(!/Incalzire SDV/i.test(cellV(t,'B'+r0)))continue;const name=clean(v['A'+r0]);const i=idx++;
  const row=k=>{for(let r=r0;r<r0+7;r++)if(k.test(cellV(t,'B'+r)))return r;return 0;};const mi=r=>r?clean(v['C'+r]):'';const ob=r=>r?clean(v['D'+r]):'';const hasDep=/^Departament$/i.test(cellV(t,'I19'));const dp=r=>{const x=r&&hasDep?clean(v['I'+r]):'';return /^[-—–]?$/.test(x)?'':x;};
  const rI=row(/Incalzire/i),rP=row(/Pauza/i),rB=row(/pene/i),rR=row(/Reglaj|Schimbare/i),rA=row(/^A[lt]?tele|Altele/i);
  /* tl = ce intră în Forjate (cu minutele standard dacă nu s-a scris nimic); written = doar ce e scris pe DD-03 */
  const tl=defaults(),written=defaults().map(x=>Object.assign(x,{minute:0,rawMinute:''}));
  const set=(k,m,o,d)=>{for(const L of [tl,written]){const x=L.find(e=>e.key===k);x.rawMinute=m;x.minute=num(m);if(o!=null)x.observatii=o;if(d)x.departament=c.canonicalDepartment(d);}};
  if(mi(rI))set('incalzire',mi(rI));if(mi(rP))set('pauza',mi(rP));if(mi(rR))set(/schimb/i.test(ob(rR))?'schimbare':'reglaj',mi(rR),ob(rR),dp(rR)||null);
  const opr=[];if(mi(rB))opr.push([mi(rB),'Bătut pene'+(ob(rB)?' · '+ob(rB):''),dp(rB)||'Productie']);if(rA)for(let r=rA;r<rA+3;r++){if(mi(r))opr.push([mi(r),ob(r)||'Altele',dp(r)||'Productie']);}
  opr.slice(0,4).forEach(([m,o,d],k)=>set('oprire'+(k+1),m,o,d));
  out.push({i,name,utilaj:canonUtilaj(name),tl,written,any:written.some(x=>x.minute>0)});}
 return out;}
function defaults(){const c=C();return c.TIME_LOSS_DEFS.map(d=>({key:d.key,title:d.title,minute:d.defaultMinute===''?0:d.defaultMinute,rawMinute:d.defaultMinute===''?'':String(d.defaultMinute),operatiune:c.canonicalOperation(d.op),departament:c.canonicalDepartment(d.dep||''),observatii:'',required:d.required,altele:!!d.altele}));}

/* fișa de autocontrol a reperului: „AT-355” ↔ „AT35501A”, „6I-8077” ↔ „FC-6I-8077”, „417-3595/96” ↔ „417-3595” */
function acMatch(at,reper){const rk=nk(String(reper).split('/')[0]);if(rk.length<4)return false;return [acReper(at),String(at.id||'').replace(/^FC-(FC-)?/i,'')].map(nk).some(ar=>{if(ar.length<4)return false;const n=Math.min(rk.length,ar.length);return n>=5&&rk.slice(0,n)===ar.slice(0,n);});}
/* numele din Pontaj Forja (Forja + Maxipresa): „gyerfi eugen” → „GYORFI EUGEN” */
async function pontajNames(){try{const r=await api.sb().from('rf_documents').select('content').eq('doc_key','pontaj-forja').maybeSingle();const ops=(r.data&&r.data.content&&r.data.content.operators)||[];return [...new Set(ops.map(o=>up(o&&o.name)).filter(Boolean))];}catch(e){return [];}}
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function canonName(x,names){const raw=clean(x);if(!raw||!names||!names.length)return up(raw);const k=nk(raw);const ex=names.find(n=>nk(n)===k);if(ex)return up(ex);
 const words=up(raw).normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/\s+/).sort().join(' ');const wx=names.find(n=>up(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/\s+/).sort().join(' ')===words);if(wx)return up(wx);
 const c=names.map(n=>[n,lev(k,nk(n))]).filter(([,d])=>d<=2).sort((a,b)=>a[1]-b[1]);if(c.length&&(c.length===1||c[0][1]<c[1][1]))return up(c[0][0]);return up(raw);}
/* ---- citire DD-51 ---- */
function lines(t,v){if(utilajOf(t)==='MP'){const out=[];for(const r of [9,10]){const rep=up(v['B'+r]);if(!rep)continue;const d=num(v['D'+r]),e=num(v['E'+r]),f=num(v['F'+r]);const buc=e||Math.max(0,d-f);out.push({row:r,reper:rep,buc,rebut:f});}return out;}
 const rep=up(v[(t.dd51&&t.dd51.reper)||'B8']);const b=t.dd51&&t.dd51.bune,r=t.dd51&&t.dd51.rebut;const out=rep?[{row:8,reper:rep,buc:num(b?v[b]:'')||num(v.D9),rebut:num(r?v[r]:'')||num(v.D11)}]:[];
 /* al doilea reper din aceeași zi (din Planificare): B10, bune E10, rebut E12 */
 const rep2=up(v.B10);if(rep&&rep2&&rep2!==rep)out.push({row:10,reper:rep2,buc:num(v.E10),rebut:num(v.E12)});return out;}
function head(t,v){if(utilajOf(t)==='MP'){const pm=clean(v.F5);return {schimb:clean(v.B4)||'1',sef:clean(v.B5),port:pm?(/^\d+$/.test(pm)?pm+' PMF':up(pm)):''};}return {schimb:clean(v.C3)||'1',sef:clean(v.C4),port:''};}

/* ---- sincronizare pe zi ---- */
async function loadDay(date){const sb=api.sb();const {data,error}=await sb.from('rf_documents').select('doc_key,content,updated_at').like('doc_key','rapoarte-sectie:'+GRP()+':'+date+':%');if(error)throw error;
 const docs=(data||[]).filter(d=>d.content&&d.content.templateSnapshot&&!/:draft:/.test(d.doc_key));
 let day=null;try{const r=await sb.from('rf_documents').select('content').eq('doc_key','rapoarte-sectie-compresoare:'+GRP()+':'+date).maybeSingle();day=r.data&&r.data.content&&r.data.content.checks||null;}catch(e){}
 return {docs,day};}
const idOf=(docKey,k)=>'rs-'+String(docKey).split(':').pop()+(k?'-'+k:'');
const zeroTl=()=>defaults().map(x=>Object.assign(x,{minute:0,rawMinute:x.required?'0':''}));
async function syncDate(date,onStep){if(!C()||!date)return null;const {docs,day}=await loadDay(date);const c=C(),sb=api.sb(),user=api.user();
 const V=d=>api.valuesOf(d.content.templateSnapshot,d.content.changes||{},d.content.date||date);
 const dd=docs.filter(d=>isDd51(d.content.templateSnapshot)),ac=docs.filter(d=>isAuto(d.content.templateSnapshot)),d03=docs.filter(d=>d.content.templateSnapshot.id==='DD-03');
 /* dacă pentru același utilaj există mai multe DD-03 în zi, contează doar cel mai nou (celelalte sunt dubluri) */
 const blocks=[],seenU=new Set();[...d03].sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||''))).forEach(x=>dd03Blocks(x.content.templateSnapshot,V(x)).forEach(B=>{B.doc=x;if(B.utilaj&&seenU.has(B.utilaj))B.dup=true;else if(B.utilaj)seenU.add(B.utilaj);blocks.push(B);}));
 /* reper pe utilaj din DD-51 (pentru problemele unui utilaj fără producție) */
 const repOf={};dd.forEach(d=>{const t=d.content.templateSnapshot;const l=lines(t,V(d));if(l[0])repOf[utilajOf(t)]=l[0].reper;});
 const res={ok:[],bad:[],skip:[],prob:[]};const names=await pontajNames();
 for(const d of dd){const t=d.content.templateSnapshot,v=V(d),u=utilajOf(t);const H=head(t,v);const ls=lines(t,v).filter(l=>l.buc>0);const all=lines(t,v);
  if(!ls.length){res.skip.push(u+(all[0]?' · '+all[0].reper:'')+' (fără reper sau fără bucăți bune)');}
  const totBuc=ls.reduce((a,l)=>a+l.buc,0)||1;const tm=team(t,v);const keepIds=new Set();
  for(let k=0;k<ls.length;k++){const ln=ls[k],reper=ln.reper;if(onStep)onStep(u+' · '+reper);const id=idOf(d.doc_key,u==='MP'?ln.row:(ln.row===10?10:0));/* Forjă: reperul 2 are rândul lui în Forjate (…-10), nu îl suprascrie pe primul */keepIds.add(id);
   /* fișa de autocontrol: legată de ciocan (__ciocan) sau, altfel, după reper */
   const cand=ac.filter(a=>acMatch(a.content.templateSnapshot,reper));
   const own=cand.find(a=>canonUtilaj((a.content.changes||{}).__ciocan)===u)||cand.find(a=>!(a.content.changes||{}).__ciocan)||cand[0];
   const A=own?autocontrol(own.content.templateSnapshot,V(own)):{marcaj:'',codcat:'',matrita_sup:'',inaltime_sup:0,matrita_inf:'',inaltime_inf:0,fisa:null};
   /* minutele din DD-03 merg pe primul reper al utilajului; la al doilea reper doar 0 (să nu se dubleze) */
   let tl=defaults(),tlFrom=false,blk=null;if(k===0){for(const B of blocks){if(!B.used&&!B.dup&&B.utilaj===u){blk=B;tl=B.tl;tlFrom=true;break;}}}else{tl=zeroTl();tlFrom=true;}
   const share=ls.length>1?ln.buc/totBuc:1;let sef=H.sef;if(!sef&&own){const av=V(own);sef=clean(av.C20)||clean(String(av.A47||'').split(':').slice(1).join(':'));}
   /* ca în RAPORT FORJĂ: șeful de echipă primul, cu 8 ore; numele scrise greșit se aliniază la Pontaj */
   const ops=[...(sef?[{post:'Sef echipa',slot:1,name:canonName(sef,names),hours:8}]:[]),...tm.map(o=>({...o,name:canonName(o.name,names),hours:Math.round(o.hours*share*100)/100}))];
   /* Maxipresa: în RAPORT FORJĂ nu există postul Generator; cine e și la Generator și la alt post apare o singură dată (orele se adună), altfel Bonus lunar îl numără de două ori */
   if(u==='MP'){for(let i=ops.length-1;i>=0;i--){const o=ops[i];if(o.post!=='Generator')continue;const j=ops.findIndex((x,k)=>k!==i&&x.post!=='Sef echipa'&&nk(x.name)===nk(o.name));if(j>=0){ops[j].hours=Math.round(((+ops[j].hours||0)+(+o.hours||0))*100)/100;ops.splice(i,1);}}}
   const input={id,created_at:new Date().toISOString(),data:dmy(date),schimb:H.schimb,ciocan:u,reper,diametru:'',calitate:'',marcaj:A.marcaj,cod_cat_dk:A.codcat||'',cod_cat_marc:'',matrita_sup:A.matrita_sup,inaltime_sup:A.inaltime_sup,matrita_inf:A.matrita_inf,inaltime_inf:A.inaltime_inf,portmatrita:H.port,total_ore_lucrate:Math.round(8*share*100)/100,buc_realizate:ln.buc,rebut:ln.rebut,compresoare:compresoare(t,v,day),time_loss:tl,mp_dd51:checklist(t,v),source:'rapoarte-sectie',rs_doc:d.doc_key,rs_autocontrol:own?own.doc_key:''};
   if(A.fisa)input.mp_autocontrol=A.fisa;
   try{const r=await c.save(sb,user,input,ops);if((r.ok||r.dup)&&blk){blk.used=true;}if(r.ok)res.ok.push(u+' · '+reper+(own?'':' (fără fișă de autocontrol)')+(tlFrom?'':' (minute standard 45+30)'));if(r.ok&&!tm.some(o=>clean(o.name)))res.bad.push(u+' · '+reper+': trecut FĂRĂ operatori (echipa e goală pe fișă) — ziua va apărea la Bonus lunar → Operatori lipsă');else res.bad.push('NU a trecut în Forjate '+u+' · '+reper+': '+(r.dup?r.miss.join(''):'lipsește '+r.miss.join(', ')));}catch(e){res.bad.push(u+' · '+reper+': eroare '+(e.message||e));}}
  /* MP: un reper scos de pe DD-51 → îi scot rândul din Forjate */
  if(u==='MP'){for(const r of [9,10]){const id=idOf(d.doc_key,r);if(!keepIds.has(id)){try{await c.remove(sb,user,id);}catch(e){}}}}
  else{const id2=idOf(d.doc_key,10);if(!keepIds.has(id2)){try{await c.remove(sb,user,id2);}catch(e){}}}}
 try{const ex=await dayCompressors(date);await c.syncCompresoareZi(sb,user,dmy(date),ex);res.comp=[...new Set(ex.map(x=>x.id))];}catch(e){res.bad.push('Urmărire utilaje (compresoare): '+(e.message||e));}
 /* DD-03: problemele utilajelor care NU au intrat în Forjate (fără producție / raport incomplet) merg direct în Probleme raportate */
 for(const B of blocks){const pid=dd03Id(B.doc.doc_key,B.i);const an=date.slice(0,4);
  try{if(B.used||B.dup||!B.any||!B.utilaj){await c.deleteProbleme(sb,user,pid,an);if(B.dup&&B.any)res.dup=(res.dup||0)+1;if(B.any&&!B.utilaj&&B.name)res.bad.push('DD-03: nu recunosc utilajul „'+B.name+'”');else if(B.any&&!B.name)res.bad.push('DD-03: scrie utilajul în blocul '+(B.i+1)+' ca problemele să ajungă la Probleme raportate');continue;}
   await c.saveProbleme(sb,user,{id:pid,data:dmy(date),schimb:'1',ciocan:B.utilaj,reper:repOf[B.utilaj]||''},B.written);res.prob.push(B.utilaj);}catch(e){res.bad.push('DD-03 '+B.utilaj+': '+(e.message||e));}}
 return res;}
/* compresoarele bifate în ziua respectivă pe toate DD-51 (Forjă și Maxipresa) → Urmărire utilaje */
async function dayCompressors(date){const sb=api.sb();const out=[];for(const g of ['forja','maxipresa']){let docs=[],day=null;try{const r=await sb.from('rf_documents').select('doc_key,content').like('doc_key','rapoarte-sectie:'+g+':'+date+':%');docs=(r.data||[]).filter(d=>d.content&&d.content.templateSnapshot&&!/:draft:/.test(d.doc_key));}catch(e){}
  try{const r=await sb.from('rf_documents').select('content').eq('doc_key','rapoarte-sectie-compresoare:'+g+':'+date).maybeSingle();day=r.data&&r.data.content&&r.data.content.checks||null;}catch(e){}
  for(const d of docs){const t=d.content.templateSnapshot;const isDD=g==='forja'?!!FORJA_UTILAJ[t.id]:t.id==='DD-51';if(!isDD)continue;const v=api.valuesOf(t,d.content.changes||{},d.content.date||date);const sh=Number(g==='forja'?clean(v.C3):clean(v.B4))||1;compresoare(t,v,day).forEach(id=>out.push({id,shift:sh}));}}
 return out;}
const dd03Id=(docKey,i)=>'rs-dd03-'+String(docKey).split(':').pop()+'-'+i;
async function removeDoc(docKey,content){if(!C()||!content)return;if(content.templateSnapshot&&content.templateSnapshot.id==='DD-03'){for(let i=0;i<6;i++){try{await C().deleteProbleme(api.sb(),api.user(),dd03Id(docKey,i),String(content.date||'').slice(0,4));}catch(e){}}return;}if(!isDd51(content.templateSnapshot))return;const ids=utilajOf(content.templateSnapshot)==='MP'?[idOf(docKey,9),idOf(docKey,10)]:[idOf(docKey,0),idOf(docKey,10)];for(const id of ids){try{await C().remove(api.sb(),api.user(),id);}catch(e){console.warn(e);}}}
function report(res){if(!res)return '';let m='';if(res.ok.length)m+='În Forjate și Bonus lunar: '+res.ok.join('; ')+'. ';if(res.comp)m+='Urmărire utilaje: compresoare '+(res.comp.length?res.comp.length+' bifate':'niciunul bifat')+'. ';if(res.dup)m+='DD-03 dublat în aceeași zi: am luat doar cel mai nou. ';if(res.prob&&res.prob.length)m+='Probleme raportate din DD-03 (fără rând în Forjate): '+res.prob.join(', ')+'. ';if(res.bad.length)m+='Atenție — '+res.bad.join(' | ')+'. ';if(res.skip.length&&!res.ok.length&&!res.bad.length&&!(res.prob&&res.prob.length))m+='Nimic de trecut în Forjate încă: '+res.skip.join('; ')+'.';return m;}

root.RSRF={_t:{lines,head,team,checklist,autocontrol,dd03Blocks,canonUtilaj,compresoare},attach(a){api=a;},isTarget,syncDate,removeDoc,report};
})(window);
