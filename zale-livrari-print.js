/* Foaie A4 cu livrările de zale dintr-o lună, în ordinea livrării (folosită în Comenzi livrare și în Registru ambalare DD-121).
   ZaleLivrariPrint.attach(button, async ym => [{ pair:['248-2307','248-2308'], d:'2026-12-02', nr:'27', q:[1650,1650] }, ...]) */
window.ZaleLivrariPrint = (function(){
  const ZI = ['Duminică','Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă'];
  const LUNI = ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const fmt = n => Math.round(n).toLocaleString('ro-RO');
  const disp = iso => iso.slice(8,10) + '.' + iso.slice(5,7) + '.' + iso.slice(0,4);
  const trNum = v => { const m = String(v || '').match(/(\d+)/); return m ? Number(m[1]) : 0; };
  let wrap = null, getList = null;

  function ensureModal(){
    if(wrap) return wrap;
    wrap = document.createElement('div');
    wrap.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9999;align-items:center;justify-content:center';
    wrap.innerHTML = '<div style="background:#fff;color:#111;border-radius:14px;padding:18px 20px;min-width:320px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:Arial,Helvetica,sans-serif">' +
      '<b style="font-size:17px">Foaie livrări zale</b>' +
      '<div style="margin:12px 0 6px;font-size:13px;color:#4b5563">Alege luna:</div>' +
      '<input type="month" class="zlp-month" style="font-size:15px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px">' +
      '<div class="zlp-msg" style="font-size:12px;color:#b1241a;margin-top:8px"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" class="zlp-cancel" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer">Renunță</button><button type="button" class="zlp-go" style="padding:7px 12px;border-radius:8px;border:0;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer">🖨 Deschide foaia</button></div></div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.zlp-cancel').addEventListener('click', () => { wrap.style.display = 'none'; });
    wrap.querySelector('.zlp-go').addEventListener('click', go);
    return wrap;
  }

  function sheetHtml(ym, list){
    const [Y, M] = ym.split('-').map(Number);
    const monthName = LUNI[M - 1] + ' ' + Y;
    const pairLabel = p => p[0] + ' / ' + String(p[1]).split('-').pop();
    let tot = 0; const perPair = new Map();
    const rowsHtml = list.map((g, i) => {
      const dt = new Date(g.d + 'T00:00:00');
      const pp = perPair.get(pairLabel(g.pair)) || { n:0, a:0, b:0 }; pp.n++; pp.a += g.q[0]; pp.b += g.q[1]; perPair.set(pairLabel(g.pair), pp);
      const newDay = i > 0 && list[i-1].d !== g.d;
      const sides = [0,1].filter(sd => g.q[sd] > 0); const n = sides.length || 1;
      return sides.map((sd, j) => { tot += g.q[sd]; return `<tr class="${newDay && j === 0 ? 'nd' : ''}${j === 0 ? ' ft' : ''}">` +
        (j === 0 ? `<td class="c" rowspan="${n}">${i+1}</td><td class="c" rowspan="${n}">${disp(g.d)}</td><td rowspan="${n}">${ZI[dt.getDay()]}</td><td class="c b" rowspan="${n}">${esc(g.nr || '—')}</td>` : '') +
        `<td class="b">${esc(g.pair[sd])}</td><td class="r">${fmt(g.q[sd])}</td><td class="ck"><span></span></td></tr>`; }).join('');
    }).join('');
    const sumHtml = Array.from(perPair.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([k,v]) => `<tr><td class="b">${esc(k)}</td><td class="c">${v.n}</td><td class="r">${fmt(v.a)}</td><td class="r">${fmt(v.b)}</td><td class="r b">${fmt(v.a + v.b)}</td></tr>`).join('');
    return `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>Livrări zale ${esc(monthName)}</title><style>
      @page{size:A4 portrait;margin:10mm}
      *{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0;font-size:11pt}
      h1{font-size:16pt;margin:0 0 2mm}.sub{font-size:9pt;color:#555;margin-bottom:4mm}
      table{width:100%;border-collapse:collapse}th,td{border:1px solid #444;padding:1.6mm 1.8mm;vertical-align:middle}
      th{background:#e5e7eb;font-size:9.5pt}thead{display:table-header-group}tr{page-break-inside:avoid}
      .c{text-align:center}.r{text-align:right;white-space:nowrap}.b{font-weight:700}
      tr.nd td{border-top:2px solid #000}tr.ft td{border-top-width:1.5px}tbody td{padding:1.3mm 1.8mm}td.ck{text-align:center}td.ck span{display:inline-block;width:4.5mm;height:4.5mm;border:1.2px solid #111}
      tfoot{display:table-row-group}tfoot td{font-weight:700;background:#f3f4f6}
      h2{font-size:12pt;margin:6mm 0 2mm}.sum{width:60%}
      .sig{display:flex;justify-content:space-between;margin-top:12mm;font-size:10pt}
      .bar{margin:0 0 4mm}.bar button{font-size:12pt;padding:6px 14px}
      @media print{.bar{display:none}}
    </style></head><body>
      <div class="bar"><button onclick="window.print()">🖨 Imprimă</button></div>
      <h1>Livrări zale — ${esc(monthName)}</h1>
      <div class="sub">În ordinea livrării · ${list.length} transporturi · tipărit ${new Date().toLocaleString('ro-RO')}</div>
      <table><thead><tr><th style="width:7mm">Nr.</th><th style="width:22mm">Data</th><th style="width:18mm">Zi</th><th style="width:20mm">Transport</th><th>Reper</th><th style="width:28mm">Cantitate</th><th style="width:14mm">✓</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
      <tfoot><tr><td colspan="5">Total ${esc(monthName)}</td><td class="r">${fmt(tot)}</td><td></td></tr></tfoot></table>
      <h2>Total pe zale</h2>
      <table class="sum"><thead><tr><th>Zale</th><th>Transporturi</th><th>Stânga</th><th>Dreapta</th><th>Total</th></tr></thead><tbody>${sumHtml}</tbody></table>
      <div class="sig"><div>Întocmit: <b>KOSA ADRIAN</b></div></div>
    </body></html>`;
  }

  async function go(){
    const ym = wrap.querySelector('.zlp-month').value; const msg = wrap.querySelector('.zlp-msg');
    if(!/^\d{4}-\d{2}$/.test(ym)){ msg.textContent = 'Alege luna.'; return; }
    const w = window.open('', '_blank');
    if(!w){ msg.textContent = 'Browserul a blocat fereastra nouă. Permite pop-up pentru kad-system.ro și încearcă din nou.'; return; }
    w.document.write('<p style="font-family:Arial">Se pregătește foaia…</p>');
    let list;
    try{ list = await getList(ym); }catch(e){ w.close(); msg.textContent = 'Nu am putut citi comenzile: ' + (e && e.message || e); return; }
    list = (list || []).filter(g => g && g.d && g.d.slice(0,7) === ym && (g.q[0] > 0 || g.q[1] > 0))
      .sort((a,b) => a.d.localeCompare(b.d) || (trNum(a.nr) - trNum(b.nr)) || String(a.pair[0]).localeCompare(String(b.pair[0])));
    if(!list.length){ w.close(); msg.textContent = 'Nu sunt livrări de zale în luna aleasă.'; return; }
    w.document.open(); w.document.write(sheetHtml(ym, list)); w.document.close();
    wrap.style.display = 'none';
    setTimeout(() => { try{ w.focus(); w.print(); }catch(_e){} }, 400);
  }

  function attach(button, provider){
    if(!button) return;
    button.addEventListener('click', () => {
      getList = provider; ensureModal();
      const inp = wrap.querySelector('.zlp-month');
      if(!inp.value){ const t = new Date(); inp.value = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2,'0'); }
      wrap.querySelector('.zlp-msg').textContent = '';
      wrap.style.display = 'flex';
    });
  }
  return { attach };
})();
