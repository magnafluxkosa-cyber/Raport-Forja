/* Generare automată inventar (oțel / debitat / forjat) din stocul real al unei predări din Predări Forjă.
   Inventarul poartă luna predării (ex. predarea Noiembrie → inventar Noiembrie). Stoc rămas teoretic îl folosește
   ca stoc real al lunii și ca stoc inițial pentru luna următoare (inventarul cu luna < luna aleasă). */
(function(){
  'use strict';
  const LUNI=['','Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];
  const CFG={
    otel:{label:'oțel',docKey:()=> 'inventar-otel',pageKey:'inventar-otel',yearDocs:false},
    debitat:{label:'debitat',docKey:y=>'inventar-debitat:'+y,indexKey:'inventar-debitat:index',pageKey:'inventar-debitat',yearDocs:true},
    forjat:{label:'forjat',docKey:y=>'inventar-forjat:'+y,indexKey:'inventar-forjat:index',pageKey:'inventar-forjat',yearDocs:true}
  };
  const num=v=>{const x=typeof v==='number'?v:parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?x:0;};
  const txt=v=>String(v??'').trim();
  const nk=v=>txt(v).toUpperCase().replace(/\s+/g,'');
  const isMat=r=>'D' in r||(r.B!=null&&r.B!=='')||(r.C!=null&&r.C!=='');
  const isDeb=r=>'K' in r||(r.J!=null&&r.J!=='');
  const isFor=r=>r.Q!=null&&txt(r.Q)!=='';
  const nextLuna=k=>{let [y,m]=k.split('-').map(Number);m++;if(m>12){m=1;y++;}return y+'-'+String(m).padStart(2,'0');};
  const lunaTxt=k=>{const [y,m]=k.split('-');return LUNI[+m]+' '+y;};
  const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  /* paginile de inventar nu încarcă auth-common: folosim clientul comun din rf-config (aceeași sesiune) */
  function client(){try{if(window.__RF_SUPABASE_SINGLETON__&&window.__RF_SUPABASE_SINGLETON__.client)return window.__RF_SUPABASE_SINGLETON__.client;}catch(_){}
    try{if(window.ERPAuth&&ERPAuth.getSupabaseClient){const c=ERPAuth.getSupabaseClient();if(c)return c;}}catch(_){}
    try{if(window.createRfSupabaseClient)return window.createRfSupabaseClient();}catch(_){}return null;}
  async function getDoc(sb,k){const {data,error}=await sb.from('rf_documents').select('content').eq('doc_key',k).maybeSingle();if(error)throw error;return data?.content||null;}
  async function putDoc(sb,k,c){const {error}=await sb.from('rf_documents').upsert({doc_key:k,content:c,updated_at:new Date().toISOString()},{onConflict:'doc_key'});if(error)throw error;}
  function rowsOf(doc){if(!doc)return [];if(Array.isArray(doc))return doc;if(Array.isArray(doc.rows))return doc.rows;if(doc.payload&&Array.isArray(doc.payload.rows))return doc.payload.rows;return [];}
  /* luna (YYYY-MM) a unui rând de inventar, din câmpul data (zz.ll.aaaa sau aaaa-ll-zz) */
  function rowMonth(r){const ln0=LUNI.findIndex(x=>x&&x.toUpperCase()===txt(r.luna).toUpperCase());if(ln0>0&&/^\d{4}$/.test(txt(r.an)))return txt(r.an)+'-'+String(ln0).padStart(2,'0');
    const d=txt(r.data);let m=d.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0');m=d.match(/^(\d{4})-(\d{2})/);if(m)return m[1]+'-'+m[2];
    const ln=LUNI.findIndex(x=>x&&x.toUpperCase()===txt(r.luna).toUpperCase());if(ln>0&&r.an)return txt(r.an)+'-'+String(ln).padStart(2,'0');return '';}

  /* rândurile de inventar din stocul real al predării */
  function build(kind,P,target){
    const [ty,tm]=target.split('-');const data='01.'+tm+'.'+ty,luna=LUNI[+tm],an=ty,obs='Generat din predarea '+lunaTxt(P.luna);
    const out=[];let B='',C='';const seenQ=new Set();
    const analiza=new Map();(P.zale||[]).forEach(z=>{if(z.C&&num(z.H))analiza.set(nk(z.C),num(z.H));});
    (P.stoc||[]).forEach(r=>{
      if(isMat(r)){B=txt(r.B);C=txt(r.C);}
      if(kind==='otel'&&isMat(r)&&num(r.H)>0&&(B||C))out.push({an,id:uid(),data,luna,diametru:B,calitate:C,cantitateKg:Math.round(num(r.H)*100)/100,codIntern:'',furnizor:'',sarjaMaterial:'',pretest:'',observatii:obs,generat:P.luna});
      if(kind==='debitat'&&isDeb(r)&&r.J&&num(r.O)>0)out.push({an,id:uid(),data,luna,reper:txt(r.J),diametru:B,calitate:C,cantitateBuc:num(r.O),kgBuc:0,lungime:0,totalKg:0,sarja:'',observatii:obs,generat:P.luna});
      if(kind==='forjat'&&isFor(r)&&!seenQ.has(nk(r.Q))){seenQ.add(nk(r.Q));if(num(r.AA)>0)out.push({an,id:uid(),data,luna,reper:txt(r.Q),dimensiune:B,calitate:C,stocFinal:num(r.AA),rebutAnaliza:analiza.get(nk(r.Q))||0,observatii:obs,generat:P.luna});}
    });
    return out;}

  async function run(kind,btn){
    const cfg=CFG[kind];const sb=client();if(!sb){alert('Nu există conexiune la baza de date.');return;}
    btn.disabled=true;const old=btn.textContent;btn.textContent='Se generează…';
    try{
      const idx=await getDoc(sb,'predari-forja:index');const luni=((idx&&idx.luni)||[]).slice().sort();
      if(!luni.length){alert('Nu există nicio predare în Predări Forjă.');return;}
      let pick=luni[luni.length-1];
      if(luni.length>1){const ans=prompt('Din ce predare generez inventarul de '+cfg.label+'?\n'+luni.map((l,i)=>(i+1)+'. '+lunaTxt(l)).join('\n')+'\n\nScrie numărul:',String(luni.length));if(ans===null)return;const i=parseInt(ans,10);if(!(i>=1&&i<=luni.length)){alert('Număr invalid.');return;}pick=luni[i-1];}
      const P=await getDoc(sb,'predari-forja:'+pick);if(!P){alert('Predarea '+lunaTxt(pick)+' nu a fost găsită.');return;}
      const target=pick,[ty,tm]=target.split('-');
      const rows=build(kind,P,target);
      const key=cfg.docKey(ty);const doc=await getDoc(sb,key);const all=rowsOf(doc);
      const existing=all.filter(r=>rowMonth(r)===target);
      let msg='Generez inventarul de '+cfg.label+' pe '+lunaTxt(target)+' din stocul real al predării '+lunaTxt(pick)+(P.status==='blocat'?' (blocată)':' (încă în lucru)')+':\n'+rows.length+' rânduri.';
      if(existing.length)msg+='\n\nÎn '+lunaTxt(target)+' există deja '+existing.length+' rânduri de inventar '+cfg.label+'. Vor fi ÎNLOCUITE cu cele generate.';
      if(!confirm(msg+'\n\nContinui?'))return;
      const keep=all.filter(r=>rowMonth(r)!==target);
      const payload=Object.assign({},(doc&&!Array.isArray(doc))?doc:{},{page_key:cfg.pageKey,updatedAt:new Date().toISOString(),rows:keep.concat(rows)});
      if(cfg.yearDocs)payload.year=ty;delete payload.payload;
      await putDoc(sb,key,payload);
      if(cfg.indexKey){const ix=(await getDoc(sb,cfg.indexKey))||{page_key:cfg.pageKey};const years=new Set((ix.years||[]).map(String));years.add(ty);ix.years=Array.from(years).sort();ix.updatedAt=payload.updatedAt;ix.updatedAtByYear=Object.assign({},ix.updatedAtByYear||{},{[ty]:payload.updatedAt});await putDoc(sb,cfg.indexKey,ix);}
      alert('Gata: '+rows.length+' rânduri de inventar '+cfg.label+' pe '+lunaTxt(target)+(existing.length?' (au înlocuit '+existing.length+' rânduri vechi)':'')+'. Pagina se reîncarcă.');
      location.reload();
    }catch(e){console.error(e);alert('Nu s-a putut genera inventarul: '+(e.message||e));}
    finally{btn.disabled=false;btn.textContent=old;}
  }
  window.KADInventarGenerare={install(kind,anchorId){const a=document.getElementById(anchorId);if(!a||document.getElementById('btnGenInv'))return;
    const b=document.createElement('button');b.id='btnGenInv';b.type='button';b.textContent='⚙ Generează din predare';b.title='Creează inventarul de '+CFG[kind].label+' pe luna predării, din stocul real al unei predări din Predări Forjă';
    a.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>run(kind,b));
    /* apare doar pentru cine poate adăuga în inventar (la fel ca butonul „Adaugă”) */
    const add=document.getElementById('btnOpenModal');const sync=()=>{if(!add)return;const cs=getComputedStyle(add);b.style.display=cs.display==='none'||add.hidden?'none':'';b.disabled=!!add.disabled;};
    if(add){sync();new MutationObserver(sync).observe(add,{attributes:true});setTimeout(sync,1500);setTimeout(sync,4000);}},build,rowMonth};
})();
