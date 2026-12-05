/* Livrările din MRC (Cerere piese), pe zile — aceeași logică ca în MRC (comenzi-otel.html):
   data din Plan livrări → data din exportul MRC → luni (restul săptămânii); mutările de mână din MRC rămân. */
window.MRCLivrari = (function(){
  const nk = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const isoOf = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y = t.getUTCFullYear(); const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7); return { y, w }; };
  const wkKey = (y, w) => y + '-W' + String(w).padStart(2, '0');
  const mondayOf = (y, w) => { const j4 = new Date(Date.UTC(y, 0, 4)); const dn = j4.getUTCDay() || 7; const m = new Date(j4); m.setUTCDate(j4.getUTCDate() - dn + 1 + (w - 1) * 7); return m; };
  const weeksIn = y => isoOf(new Date(y, 11, 28)).w;
  const isoD = d => d.toISOString().slice(0, 10);
  function weekList(years){ const out = []; years.forEach(y => { for(let w = 1; w <= weeksIn(y); w++) out.push({ k: wkKey(y, w), y, w, mo: mondayOf(y, w) }); }); return out; }
  function daysOf(w){ return [0,1,2,3,4,5,6].map(i => { const d = new Date(w.mo); d.setUTCDate(d.getUTCDate() + i); return isoD(d); }); }
  function evalF(s){ s = String(s ?? '').trim().replace(/^=/, '').replace(/\s+/g, ''); if(!s) return null; s = s.replace(/\d{1,3}(?:\.\d{3})+(?![\d.])/g, m => m.replace(/\./g, '')); if(/^-?\d+([.,]\d+)?$/.test(s)) return parseFloat(s.replace(',', '.')); s = s.replace(/(\d),(\d)/g, '$1.$2'); if(!/^[\d.+\-*/()]+$/.test(s)) return NaN; try{ const v = Function('return (' + s + ')')(); return isFinite(v) ? v : NaN; }catch(_){ return NaN; } }

  let CFG = null, CER = null, PLV = null;
  async function load(sb, readDoc){
    const [cfg, cer] = await Promise.all([readDoc('comenzi-otel:config'), readDoc('comenzi-otel:cerere')]);
    CFG = cfg && cfg.repere ? cfg : { repere: [] };
    CER = cer && cer.cells ? cer : { cells: {} };
    let all = [], from = 0;
    for(;;){ const { data, error } = await sb.from('plan_livrari_cells').select('row_id,col_key,value').range(from, from + 999); if(error) break; all = all.concat(data || []); if(!data || data.length < 1000) break; from += 1000; }
    const model = {}; all.forEach(c => { if(c.col_key === 'model') model[c.row_id] = c.value; });
    const M = new Map();
    all.forEach(c => { if(!/^\d{4}-\d{2}-\d{2}$/.test(c.col_key)) return; const v = evalF(c.value); if(!v || !isFinite(v)) return; const k = nk(model[c.row_id]); if(!k) return; const o = M.get(k) || { __n: model[c.row_id] }; o[c.col_key] = (o[c.col_key] || 0) + v; M.set(k, o); });
    PLV = M;
    return { repere: CFG.repere.length, plan: M.size };
  }
  const PLC = new Map();
  function plFor(r){
    if(!PLV) return null; if(PLC.has(r.item)) return PLC.get(r.item);
    const raw = [r.item, ...(r.alias || [])], names = raw.map(nk); const K = [...PLV.keys()];
    let hits = K.filter(k => names.includes(k));
    if(!hits.length){ const b = n => /^\d{7}/.test(n) ? n.slice(0, 7) : ''; const bs = names.map(b).filter(Boolean); if(bs.length) hits = K.filter(k => bs.includes(b(k))); }
    if(!hits.length){ const sl = x => { const p = String(x || '').split('/')[1]; return p ? nk(p.trim().split(/\s+/)[0]) : ''; }; const ss = raw.map(sl).filter(x => x.length >= 6); if(ss.length) hits = K.filter(k => ss.includes(sl(PLV.get(k).__n))); }
    let res = null; if(hits.length){ res = {}; hits.forEach(k => Object.entries(PLV.get(k)).forEach(([d, v]) => { if(d === '__n') return; res[d] = (res[d] || 0) + v; })); }
    PLC.set(r.item, res); return res;
  }
  const pcs = (it, k) => { const c = CER.cells[it] && CER.cells[it][k]; if(!c) return 0; return c.m != null ? +c.m : (+c.i || 0); };
  function dayPlace(r, w){
    const tot = pcs(r.item, w.k), ds = daysOf(w), out = {}; let src = ''; const c = CER.cells[r.item] && CER.cells[r.item][w.k] || {};
    const Z = CER.zile && CER.zile[r.item]; const zz = Z ? ds.filter(d => Z[d] != null) : [];
    if(zz.length){ zz.forEach(d => { if(+Z[d]) out[d] = { v: +Z[d], src: 'man' }; }); src = 'man'; }
    else{
      const P = plFor(r); const pp = P ? ds.filter(d => P[d]) : [];
      if(pp.length){ pp.forEach(d => out[d] = { v: P[d], src: 'plan' }); src = 'plan'; }
      else{ const dl = CER.dates && CER.dates[r.item] && CER.dates[r.item][w.k]; const sm = dl ? dl.reduce((a, x) => a + (+x[1] || 0), 0) : 0;
        if(dl && dl.length && c.m == null && Math.abs(sm - tot) < .001){ dl.forEach(([t, q]) => { const d = t.split('.').reverse().join('-'); out[d] = { v: (out[d] ? out[d].v : 0) + (+q || 0), src: 'mrc' }; }); src = 'mrc'; } }
    }
    const sum = Object.values(out).reduce((a, x) => a + x.v, 0);
    if(src !== 'man' && tot > sum + .001){ const d = ds[0]; const e = out[d] || { v: 0, src: 'rest' }; e.v += tot - sum; out[d] = e; }
    return out;
  }
  /* numele reperului așa cum se scrie în Planificare forjă (forjatul): din MRC → Repere & grupe → „Forjat”;
     perechile cu forjat comun (7G-0521/22, 358-5253/55) primesc numele comun; Mahle fără forjat → codul de după „/” */
  function planName(r){
    const f = String(r.forj || '').trim(); if(f) return f;
    const n = nk(r.item);
    for(const o of CFG.repere){ const of = String(o.forj || '').trim(); const m = of.match(/^(.*?)(\d+)\/(\d+)$/); if(!m) continue;
      const a = nk(m[1] + m[2]), b = nk(m[1] + m[2].slice(0, m[2].length - m[3].length) + m[3]); if(n.startsWith(a) || n.startsWith(b)) return of; }
    if(String(r.item).includes('/')){ const t = String(r.item).split('/')[1].trim().split(/\s+/).pop(); if(t) return t.toUpperCase(); }
    const d = String(r.item).replace(/[^0-9]/g, ''); if(/^\d{7}/.test(String(r.item).replace(/[-\s]/g, ''))) return d.slice(0, 3) + '-' + d.slice(3, 7);
    return String(r.item).toUpperCase();
  }
  /* toate livrările din MRC de la fromIso încolo: [{item, client, d, v, src}] */
  /* planFirst: reperele care apar în Plan livrări se iau exact din Plan livrări (dată + cantitate) până la ultima lor dată de acolo;
     după ultima dată din Plan livrări (sau dacă reperul nu e deloc în Plan livrări) se iau din MRC */
  function planHits(r){
    if(!PLV) return [];
    const raw = [r.item, ...(r.alias || [])], names = raw.map(nk); const K = [...PLV.keys()];
    let hits = K.filter(k => names.includes(k));
    if(!hits.length){ const b = n => /^\d{7}/.test(n) ? n.slice(0, 7) : ''; const bs = names.map(b).filter(Boolean); if(bs.length) hits = K.filter(k => bs.includes(b(k))); }
    if(!hits.length){ const sl = x => { const p = String(x || '').split('/')[1]; return p ? nk(p.trim().split(/\s+/)[0]) : ''; }; const ss = raw.map(sl).filter(x => x.length >= 6); if(ss.length) hits = K.filter(k => ss.includes(sl(PLV.get(k).__n))); }
    return hits;
  }
  function deliveries(fromIso, opt){
    const y0 = Number(String(fromIso).slice(0, 4)) || new Date().getFullYear();
    const years = [y0, y0 + 1]; const W = weekList(years).filter(w => daysOf(w)[6] >= fromIso);
    const out = [];
    if(opt && opt.planFirst){
      const used = new Set();
      CFG.repere.forEach(r => {
        const hits = planHits(r).filter(k => !used.has(k)); hits.forEach(k => used.add(k));
        const P = {}; hits.forEach(k => Object.entries(PLV.get(k)).forEach(([d, v]) => { if(d === '__n') return; P[d] = (P[d] || 0) + v; }));
        const pd = Object.keys(P).sort(); const lastP = pd.length ? pd[pd.length - 1] : '';
        pd.forEach(d => { if(d < fromIso || !(P[d] > 0)) return; out.push({ item: r.item, client: r.client || '', alias: r.alias || [], forj: planName(r), d, v: Math.round(P[d]), src: 'plan' }); });
        W.forEach(w => { const p = dayPlace(r, w); Object.keys(p).sort().forEach(d => { if(d < fromIso || d <= lastP || !(p[d].v > 0)) return; out.push({ item: r.item, client: r.client || '', alias: r.alias || [], forj: planName(r), d, v: Math.round(p[d].v), src: p[d].src === 'plan' ? 'mrc' : p[d].src }); }); });
      });
      return out;
    }
    CFG.repere.forEach(r => { W.forEach(w => { const p = dayPlace(r, w); Object.keys(p).sort().forEach(d => { if(d < fromIso || !(p[d].v > 0)) return; out.push({ item: r.item, client: r.client || '', alias: r.alias || [], forj: planName(r), d, v: Math.round(p[d].v), src: p[d].src }); }); }); });
    return out;
  }
  return { load, deliveries, nk, planName };
})();
