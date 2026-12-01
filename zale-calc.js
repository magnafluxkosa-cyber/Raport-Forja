/* Calculul tabelului din paginile ZALE (FORJAT / AMBALAT pe transport), extras din zale-*.html ca să-l poată folosi și alte pagini (WIP zale / QR).
   Funcțiile sunt copiate neschimbat; diferă doar normalizeReper248 / getPackTotals / getInventarCutoffPlan, făcute generice pe perechea de repere. */
window.ZaleCalc=(function(){'use strict';
const MF_CODES=['LM','IBT','SM','FTT','FL','LMC','DES','AS','DIV'];
const PM_CODES=['06','07','13'];
const MONTHS=['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];
const FORM_MONTHS=Object.fromEntries(MONTHS.map((m,i)=>[i+1,m]));
let LIVRARE_PART_2307='',LIVRARE_PART_2308='',TRUCK_SIZE=1650,state={};
function normalizeReper248(value){const key=stripDiacritics(value).replace(/[^a-z0-9]+/gi,' ').trim().toLowerCase();
 for(const p of [LIVRARE_PART_2307,LIVRARE_PART_2308]){const k=stripDiacritics(p).replace(/[^a-z0-9]+/gi,' ').trim().toLowerCase();if(k&&key.includes(k))return p;}
 return toStr(value);}
function getPackTotals(packRows){const map=new Map();(packRows||[]).forEach(row=>{const transport=normalizeTransportKey(row.nr_transport);if(!transport)return;const reper=normalizeReper248(row.reper);const item=map.get(transport)||{p2307:0,p2308:0};
 if(reper===LIVRARE_PART_2307)item.p2307+=toInt(row.buc);if(reper===LIVRARE_PART_2308)item.p2308+=toInt(row.buc);map.set(transport,item);});return map;}
function getInventarCutoffPlan(inventarRows){return {p2307:getLatestInventarStockForReper(inventarRows,LIVRARE_PART_2307),p2308:getLatestInventarStockForReper(inventarRows,LIVRARE_PART_2308)};}
function toStr(v) {
      return String(v == null ? '' : v).trim();
    }
function stripDiacritics(v) {
      return toStr(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
function normalizeDate(value) {
      if(!value) return '';
      if(Object.prototype.toString.call(value) === '[object Date]' && !Number.isNaN(value.getTime())) {
        return `${String(value.getDate()).padStart(2,'0')}.${String(value.getMonth()+1).padStart(2,'0')}.${value.getFullYear()}`;
      }
      let s = toStr(value);
      if(!s) return '';
      s = s.replace(/\//g,'.').replace(/-/g,'.').replace(/\s+/g,'');
      let m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
      if(m) return `${m[1].padStart(2,'0')}.${m[2].padStart(2,'0')}.${m[3]}`;
      m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2})$/);
      if(m) {
        const yy = Number(m[3]) >= 70 ? '19' + m[3] : '20' + m[3];
        return `${m[1].padStart(2,'0')}.${m[2].padStart(2,'0')}.${yy}`;
      }
      m = s.match(/^(\d{4})\.(\d{1,2})\.(\d{1,2})$/);
      if(m) return `${m[3].padStart(2,'0')}.${m[2].padStart(2,'0')}.${m[1]}`;
      m = s.match(/^(\d{1,2})(\d{1,2})(\d{4})$/);
      if(m) return `${m[1].padStart(2,'0')}.${m[2].padStart(2,'0')}.${m[3]}`;
      const date = new Date(value);
      if(!Number.isNaN(date.getTime())) {
        return `${String(date.getDate()).padStart(2,'0')}.${String(date.getMonth()+1).padStart(2,'0')}.${date.getFullYear()}`;
      }
      return '';
    }
function normalizeYear(v) {
      const s = toStr(v);
      const m = s.match(/(19|20)\d{2}/);
      return m ? m[0] : '';
    }
function normalizeMonthName(v) {
      const raw = stripDiacritics(v).toLowerCase();
      if(!raw) return '';
      const direct = MONTHS.find(m => stripDiacritics(m).toLowerCase() === raw);
      if(direct) return direct;
      const starts = MONTHS.find(m => stripDiacritics(m).toLowerCase().startsWith(raw));
      return starts || '';
    }
function parseNumber(value) {
      if(typeof value === 'number' && Number.isFinite(value)) return value;
      let s = toStr(value);
      if(!s) return 0;
      s = s.replace(/\s+/g,'');
      if(/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g,'').replace(',', '.');
      else if(/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g,'');
      else s = s.replace(/(?<=\d)\.(?=\d{3}(?:\D|$))/g,'').replace(',', '.');
      const n = Number(s);
      return Number.isFinite(n) ? n : 0;
    }
function toInt(v) {
      const n = parseNumber(v);
      return Number.isFinite(n) ? Math.round(n) : 0;
    }
function toOptionalInt(v) {
      if(v == null) return null;
      const s = String(v).trim();
      if(!s) return null;
      return toInt(v);
    }
function boolFromAny(value) {
      if(value === true || value === 1) return true;
      const s = String(value == null ? '' : value).trim().toLowerCase();
      return ['true','1','da','yes','y','x','bifat','livrat','checked'].includes(s);
    }
function uid(prefix='id') {
      return prefix + '-' + Math.random().toString(36).slice(2,10) + '-' + Date.now().toString(36);
    }
function pickValue(obj, keys) {
      for(const key of keys) {
        if(obj && obj[key] != null && obj[key] !== '') return obj[key];
      }
      return '';
    }
function resolveRowsPayload(payload) {
      if(!payload) return [];
      if(Array.isArray(payload)) return payload;
      if(Array.isArray(payload.rows)) return payload.rows;
      if(Array.isArray(payload.data)) return payload.data;
      if(Array.isArray(payload.items)) return payload.items;
      if(Array.isArray(payload.records)) return payload.records;
      if(Array.isArray(payload.entries)) return payload.entries;
      return [];
    }
function dateSortValue(value) {
      const s = normalizeDate(value);
      const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
      return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
    }
function yearFromDate(value) {
      const s = normalizeDate(value);
      const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
      return m ? m[3] : '';
    }
function monthFromDate(value) {
      const s = normalizeDate(value);
      const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
      return m ? (FORM_MONTHS[Number(m[2])] || '') : '';
    }
function normalizeMainRow(row) {
      const src = { ...(row || {}) };
      const out = {
        id: src.id || uid('tr'),
        an: normalizeYear(src.an) || yearFromDate(src.data_livrarii),
        luna: normalizeMonthName(src.luna) || monthFromDate(src.data_livrarii),
        data_livrarii: normalizeDate(src.data_livrarii || src.data),
        data_livrare_actualizata: normalizeDate(pickValue(src, ['data_livrare_actualizata','data_livrarii_actualizata','data_actuala_livrare','data_livrare_reprogramata','data_reprogramata','Data livrare actualizată','Data livrare actualizata','Data actuală livrare','Data actuala livrare','Data nouă livrare','Data noua livrare'])),
        data_livrare_actualizata_acceptata_client: boolFromAny(pickValue(src, ['data_livrare_actualizata_acceptata_client','data_actualizata_acceptata_client','acceptata_client','acceptata_noua_data','data_noua_acceptata_client','client_accepta_data_actualizata','client_acceptat_data_actualizata','Data livrare actualizată acceptată client','Data livrare actualizata acceptata client','Acceptată client','Acceptata client','Accept client'])),
        nr_transport: toStr(src.nr_transport || src.nr_transp || src['Nr. Transport']),
        forjat_2307: toInt(src.forjat_2307),
        forjat_2308: toInt(src.forjat_2308),
        tratate_2307: toInt(src.tratate_2307),
        tratate_2308: toInt(src.tratate_2308),
        ambalat_2307: toInt(src.ambalat_2307),
        ambalat_2308: toInt(src.ambalat_2308),
        livrat_2307: boolFromAny(src.livrat_2307),
        livrat_2308: boolFromAny(src.livrat_2308),
        fara_tt_2307: toInt(src.fara_tt_2307),
        fara_tt_2308: toInt(src.fara_tt_2308),
        diferenta_2307: toInt(src.diferenta_2307),
        diferenta_2308: toInt(src.diferenta_2308),
        manual_forjat_2307: toOptionalInt(src.manual_forjat_2307),
        manual_forjat_2308: toOptionalInt(src.manual_forjat_2308),
        manual_tratate_2307: toOptionalInt(src.manual_tratate_2307),
        manual_tratate_2308: toOptionalInt(src.manual_tratate_2308),
        _seed: src._seed === true
      };
      if(!out.an && out.data_livrarii) out.an = yearFromDate(out.data_livrarii);
      if(!out.luna && out.data_livrarii) out.luna = monthFromDate(out.data_livrarii);
      return applyEffectiveDeliveryPeriod(out);
    }
function transportSort(a, b) {
      const ta = toInt(a.nr_transport), tb = toInt(b.nr_transport);
      if(ta !== tb) return ta - tb;
      const da = dateSortValue(a.data_livrarii), db = dateSortValue(b.data_livrarii);
      if(da !== db) return String(da).localeCompare(String(db));
      return toStr(a.id).localeCompare(toStr(b.id));
    }
function normalizeTransportKey(value) {
      const raw = toStr(value);
      if(!raw) return '';
      const digitsOnly = raw.replace(/[^0-9-]/g, '');
      if(digitsOnly && /^-?\d+$/.test(digitsOnly)) {
        const num = Number(digitsOnly);
        if(Number.isFinite(num)) return String(num);
      }
      return raw.toLowerCase();
    }
function normalizeForjateRow(row) {
      const src = { ...(row || {}) };
      const data = normalizeDate(pickValue(src, ['data','DATA','Data']));
      const buc = pickValue(src, ['piese_bune_forjate','PIESE_BUNE_FORJATE','piese_bune','Piese Bune forjate']);
      const bucReal = pickValue(src, ['buc_realizate','BUC_REALIZATE','buc','Buc realizate','BUC Realizate','buc realizate']);
      return {
        an: normalizeYear(pickValue(src, ['an','AN','anul','Anul'])) || yearFromDate(data),
        luna: normalizeMonthName(pickValue(src, ['luna','LUNA','Luna'])) || monthFromDate(data),
        data,
        reper: normalizeReper248(pickValue(src, ['reper','REPER','Reper','REPER_FORJAT','REPER_FORJATE'])),
        piese_bune: bucReal !== '' ? toInt(bucReal) : toInt(buc)
      };
    }
function normalizePackRow(row) {
      const src = { ...(row || {}) };
      return {
        id: src.id || uid('pk'),
        nr_transport: toStr(
          pickValue(src, ['nr_transport','nr transp','nr_transp','nr transport','Nr Transp','Nr. Transp','Nr Transport','Nr. Transport','transport','nr'])
        ),
        lada: toStr(pickValue(src, ['lada','LADA','Lada'])),
        reper: normalizeReper248(pickValue(src, ['reper','REPER','Reper'])),
        cod_matrita: toStr(pickValue(src, ['cod_matrita','codMatrita','cod matrita','Cod Matriță','Cod Matrita','Cod matrita'])),
        cod_cat: toStr(pickValue(src, ['cod_cat','codCat','cod cat','Cod-Cat','Cod Cat','COD_CAT'])),
        buc: toInt(pickValue(src, ['buc','BUC','Buc','cantitate','Cantitate'])),
        operator: toStr(pickValue(src, ['operator','OPERATOR','Operator'])),
        data: normalizeDate(pickValue(src, ['data','DATA','Data'])),
        schimbul: toStr(pickValue(src, ['schimbul','SCHIMBUL','Schimbul']))
      };
    }
function dedupePackRows(rows) {
      const map = new Map();
      (rows || []).forEach((row, idx) => {
        const key = row && row.id
          ? `id:${toStr(row.id)}`
          : [
              toStr(row.nr_transport),
              toStr(row.lada),
              toStr(row.reper),
              toStr(row.cod_matrita),
              toStr(row.cod_cat),
              toStr(row.buc),
              toStr(row.data),
              toStr(row.operator),
              toStr(row.schimbul),
              idx
            ].join('|');
        map.set(key, row);
      });
      return Array.from(map.values());
    }
function normalizeInventarRow(row) {
      const src = { ...(row || {}) };
      const data = normalizeDate(pickValue(src, ['data','DATA','Ultima dată','Ultima data','ultima data']));
      const reper = normalizeReper248(pickValue(src, ['reper','REPER','Reper']));
      const stocFinal = pickValue(src, [
        'stocFinal',
        'stoc_final',
        'stoc FINAL Piese Forjate (buc)',
        'Stoc FINAL Piese Forjate (buc)',
        'stoc FINAL Piese Forjate (buc)',
        'stoc final piese forjate (buc)',
        'stoc FINAL Piese Forjate',
        'stoc final piese forjate'
      ]);
      return {
        an: normalizeYear(pickValue(src, ['an','AN','anul','Anul'])) || yearFromDate(data),
        luna: normalizeMonthName(pickValue(src, ['luna','LUNA','Luna'])) || monthFromDate(data),
        data,
        reper,
        stoc_final: toInt(stocFinal)
      };
    }
function mfCategoryFromString(value) {
      const raw = stripDiacritics(value).toUpperCase().replace(/\s+/g, '');
      if(!raw) return '';
      return MF_CODES.find(code => raw === code || raw.includes(code)) || '';
    }
function normalizePmRow(row) {
      const src = { ...(row || {}) };
      const data = normalizeDate(pickValue(src, ['data','DATA','date','Date','data inregistrare','Data inregistrare']));
      const an = normalizeYear(pickValue(src, ['an','AN','anul','Anul'])) || yearFromDate(data);
      const luna = normalizeMonthName(pickValue(src, ['luna','LUNA','Luna'])) || monthFromDate(data);
      const reper = normalizeReper248(pickValue(src, ['denumire_reper_forja','Denumire reper forja','denumire reper forja','reper','REPER']));
      const cod = toStr(pickValue(src, ['cod defect','Cod defect','cod_defect']));
      const qty = toInt(pickValue(src, ['piese rebut final  [buc]','Piese rebut final  [buc]','piese_rebut_final','piese rebut final','qty','cantitate']));
      if(!an || !luna || !reper || !PM_CODES.includes(cod) || qty <= 0) return null;
      return { an, luna, reper, cod, qty };
    }
function normalizeMagnafluxRows(rows) {
      const out = [];
      (rows || []).forEach(row => {
        const src = { ...(row || {}) };
        const data = normalizeDate(pickValue(src, ['data','DATA','date','Date']));
        const an = normalizeYear(pickValue(src, ['an','AN','anul','Anul'])) || yearFromDate(data);
        const luna = normalizeMonthName(pickValue(src, ['luna','LUNA','Luna'])) || monthFromDate(data);
        const reper = normalizeReper248(pickValue(src, ['reper','REPER','denumire reper forja','Denumire reper forja','denumire reper','reper forjat']));
        if(!an || !luna || !reper) return;

        let hasWide = false;
        const wide = { an, luna, reper };
        MF_CODES.forEach(code => {
          const val = toInt(pickValue(src, [code, code.toLowerCase()]));
          wide[code] = val;
          if(val > 0) hasWide = true;
        });
        if(hasWide) {
          out.push(wide);
          return;
        }

        const cat = mfCategoryFromString(pickValue(src, [
          'categorie','Categorie','defect','Defect','tip defect','Tip defect','rezultat','Rezultat',
          'cod defect','Cod defect','loc depistare','Loc depistare necomformitate'
        ]));
        const qty = toInt(pickValue(src, [
          'cantitate','Cantitate','qty','Quantity','buc','Buc','rebut','Rebut','piese rebut final','Piese rebut final  [buc]'
        ]));
        if(!cat || qty <= 0) return;
        const item = { an, luna, reper };
        MF_CODES.forEach(code => item[code] = 0);
        item[cat] = qty;
        out.push(item);
      });
      return out;
    }
function dedupeRows(rows, keyFn) {
      const map = new Map();
      (rows || []).forEach(row => {
        const key = keyFn(row);
        if(!key) return;
        map.set(key, row);
      });
      return Array.from(map.values());
    }
function getMonthlyExternalRebutTotals(magnafluxRows, rebutPmRows) {
      const map = new Map();
      (magnafluxRows || []).forEach(row => {
        const year = normalizeYear(row.an);
        const month = normalizeMonthName(row.luna);
        const reper = normalizeReper248(row.reper);
        if(!year || !month || !reper) return;
        const key = `${year}|${month}|${reper}`;
        const total = MF_CODES.reduce((sum, code) => sum + toInt(row[code]), 0);
        map.set(key, (map.get(key) || 0) + total);
      });
      (rebutPmRows || []).forEach(row => {
        const year = normalizeYear(row.an);
        const month = normalizeMonthName(row.luna);
        const reper = normalizeReper248(row.reper);
        if(!year || !month || !reper) return;
        const key = `${year}|${month}|${reper}`;
        map.set(key, (map.get(key) || 0) + toInt(row.qty));
      });
      return map;
    }
function previousMonthPeriod(year, month) {
      const y = Number(normalizeYear(year));
      const m = MONTHS.indexOf(normalizeMonthName(month)) + 1;
      if(!y || !m) return { year:'', month:'' };
      if(m === 1) return { year: String(y - 1), month: 'Decembrie' };
      return { year: String(y), month: MONTHS[m - 2] };
    }
function nextMonthPeriod(year, month) {
      const y = Number(normalizeYear(year));
      const m = MONTHS.indexOf(normalizeMonthName(month)) + 1;
      if(!y || !m) return { year:'', month:'' };
      if(m === 12) return { year: String(y + 1), month: 'Ianuarie' };
      return { year: String(y), month: MONTHS[m] };
    }
function periodIndex(year, month) {
      const y = Number(normalizeYear(year));
      const m = MONTHS.indexOf(normalizeMonthName(month)) + 1;
      return y && m ? (y * 12 + m) : 0;
    }
function isPeriodAtOrAfter(year, month, startIdx) {
      const idx = periodIndex(year, month);
      return !!idx && (!startIdx || idx >= startIdx);
    }
function getLatestInventarStockForReper(inventarRows, reperValue) {
      const target = normalizeReper248(reperValue);
      let best = null;
      (inventarRows || []).forEach((row, idx) => {
        if(normalizeReper248(row.reper) !== target) return;
        const year = normalizeYear(row.an) || yearFromDate(row.data);
        const month = normalizeMonthName(row.luna) || monthFromDate(row.data);
        const pIdx = periodIndex(year, month);
        if(!pIdx) return;
        const dateKey = dateSortValue(row.data) || '';
        const item = {
          has:true,
          reper:target,
          year,
          month,
          idx:pIdx,
          dateKey,
          order:idx,
          stock:toInt(row.stoc_final)
        };
        if(!best || item.idx > best.idx || (item.idx === best.idx && item.dateKey > best.dateKey) || (item.idx === best.idx && item.dateKey === best.dateKey && item.order > best.order)) {
          best = item;
        }
      });
      if(!best) return { has:false, reper:target, year:'', month:'', idx:0, startYear:'', startMonth:'', startIdx:0, stock:0 };
      const next = nextMonthPeriod(best.year, best.month);
      return Object.assign(best, {
        startYear: next.year,
        startMonth: next.month,
        startIdx: periodIndex(next.year, next.month)
      });
    }
function shouldCalculateAfterInventar(plan, year, month) {
      return !(plan && plan.has) || isPeriodAtOrAfter(year, month, plan.startIdx);
    }
function deliveryDateSortValue(row, year, month) {
      const d = dateSortValue(row && row.data_livrarii);
      if(d) return d;
      const y = normalizeYear(year || (row && row.an));
      const mName = normalizeMonthName(month || (row && row.luna));
      const m = MONTHS.indexOf(mName) + 1;
      return y && m ? `${y}-${String(m).padStart(2,'0')}-31` : '';
    }
function monthStartSortValue(year, month) {
      const y = normalizeYear(year);
      const mName = normalizeMonthName(month);
      const m = MONTHS.indexOf(mName) + 1;
      return y && m ? `${y}-${String(m).padStart(2,'0')}-01` : '';
    }
function monthEndSortValue(year, month) {
      const y = normalizeYear(year);
      const mName = normalizeMonthName(month);
      const m = MONTHS.indexOf(mName) + 1;
      return y && m ? `${y}-${String(m).padStart(2,'0')}-31` : '';
    }
function buildProductionEvents(forjateRows, externalRebutTotals, part, plan) {
      const target = normalizeReper248(part);
      const events = [];
      (forjateRows || []).forEach((row, idx) => {
        const year = normalizeYear(row.an) || yearFromDate(row.data);
        const month = normalizeMonthName(row.luna) || monthFromDate(row.data);
        if(!shouldCalculateAfterInventar(plan, year, month)) return;
        if(normalizeReper248(row.reper) !== target) return;
        const qty = toInt(row.piese_bune);
        if(!qty) return;
        const d = dateSortValue(row.data) || monthStartSortValue(year, month);
        if(!d) return;
        events.push({ dateKey:d, qty, order:idx, source:'forjate' });
      });
      const rebutMap = externalRebutTotals || new Map();
      const usedRebutKeys = new Set();
      for(const [key, qtyRaw] of rebutMap.entries()) {
        const parts = String(key || '').split('|');
        const year = normalizeYear(parts[0]);
        const month = normalizeMonthName(parts[1]);
        const reper = normalizeReper248(parts[2]);
        if(reper !== target) continue;
        if(!shouldCalculateAfterInventar(plan, year, month)) continue;
        const qty = toInt(qtyRaw);
        if(!qty) continue;
        const id = `${year}|${month}|${reper}`;
        if(usedRebutKeys.has(id)) continue;
        usedRebutKeys.add(id);
        const d = monthStartSortValue(year, month) || monthEndSortValue(year, month);
        if(!d) continue;
        events.push({ dateKey:d, qty:-Math.abs(qty), order:1000000 + usedRebutKeys.size, source:'rebut' });
      }
      events.sort((a,b) => String(a.dateKey).localeCompare(String(b.dateKey)) || a.order - b.order);
      return { events, pos:0 };
    }
function addProductionUntil(balance, eventState, deliveryDateKey) {
      if(!eventState || !Array.isArray(eventState.events) || !deliveryDateKey) return balance;
      while(eventState.pos < eventState.events.length && String(eventState.events[eventState.pos].dateKey) <= String(deliveryDateKey)) {
        balance += toInt(eventState.events[eventState.pos].qty);
        if(balance < 0) balance = 0;
        eventState.pos += 1;
      }
      return balance;
    }
function isScripticUntilFeb2026(year, month) {
      const y = Number(normalizeYear(year));
      const m = MONTHS.indexOf(normalizeMonthName(month)) + 1;
      if(!y || !m) return false;
      if(y < 2026) return true;
      return y === 2026 && m <= 2;
    }
function computeDerivedRows(baseRows) {
      const sorted = (baseRows || []).map(normalizeMainRow).sort(transportSort);
      const packTotals = getPackTotals(state.packRows);
      const externalRebutTotals = getMonthlyExternalRebutTotals(state.magnafluxRows, state.rebutPmRows);
      const cutoffPlan = getInventarCutoffPlan(state.inventarRows);
      const out = [];
      const monthPositions = new Map();
      let remaining2307 = cutoffPlan.p2307.has ? toInt(cutoffPlan.p2307.stock) : 0;
      let remaining2308 = cutoffPlan.p2308.has ? toInt(cutoffPlan.p2308.stock) : 0;
      const prod2307 = buildProductionEvents(state.forjateRows, externalRebutTotals, LIVRARE_PART_2307, cutoffPlan.p2307);
      const prod2308 = buildProductionEvents(state.forjateRows, externalRebutTotals, LIVRARE_PART_2308, cutoffPlan.p2308);

      sorted.forEach(baseRaw => {
        const base = normalizeMainRow(baseRaw);
        const year = normalizeYear(base.an) || yearFromDate(base.data_livrarii);
        const month = normalizeMonthName(base.luna) || monthFromDate(base.data_livrarii);
        const monthKey = `${year}|${month}`;
        const deliveryDateKey = deliveryDateSortValue(base, year, month);

        const posInMonth = (monthPositions.get(monthKey) || 0) + 1;
        monthPositions.set(monthKey, posInMonth);
        const pack = packTotals.get(normalizeTransportKey(base.nr_transport));
        const hasPack = !!pack;
        const forceScriptic1650 = isScripticUntilFeb2026(year, month);
        const canCalc2307 = shouldCalculateAfterInventar(cutoffPlan.p2307, year, month);
        const canCalc2308 = shouldCalculateAfterInventar(cutoffPlan.p2308, year, month);

        if(canCalc2307) remaining2307 = addProductionUntil(remaining2307, prod2307, deliveryDateKey);
        if(canCalc2308) remaining2308 = addProductionUntil(remaining2308, prod2308, deliveryDateKey);

        const default2307 = canCalc2307
          ? (forceScriptic1650 ? 1650 : Math.min(TRUCK_SIZE, Math.max(0, remaining2307)))
          : toInt(base.forjat_2307);
        const default2308 = canCalc2308
          ? (forceScriptic1650 ? 1650 : Math.min(TRUCK_SIZE, Math.max(0, remaining2308)))
          : toInt(base.forjat_2308);
        const forjat2307 = base.manual_forjat_2307 != null ? toInt(base.manual_forjat_2307) : Math.max(0, default2307);
        const forjat2308 = base.manual_forjat_2308 != null ? toInt(base.manual_forjat_2308) : Math.max(0, default2308);
        if(canCalc2307) remaining2307 = Math.max(0, remaining2307 - Math.max(0, forjat2307));
        if(canCalc2308) remaining2308 = Math.max(0, remaining2308 - Math.max(0, forjat2308));

        const ambalat2307 = hasPack ? toInt(pack.p2307) : 0;
        const ambalat2308 = hasPack ? toInt(pack.p2308) : 0;
        const autoTratate2307 = hasPack ? ambalat2307 : toInt(base.tratate_2307);
        const autoTratate2308 = hasPack ? ambalat2308 : toInt(base.tratate_2308);
        const tratate2307 = base.manual_tratate_2307 != null ? toInt(base.manual_tratate_2307) : autoTratate2307;
        const tratate2308 = base.manual_tratate_2308 != null ? toInt(base.manual_tratate_2308) : autoTratate2308;

        out.push({
          ...base,
          an: year,
          luna: month,
          pos_in_month: posInMonth,
          forjat_2307: forjat2307,
          forjat_2308: forjat2308,
          tratate_2307: tratate2307,
          tratate_2308: tratate2308,
          ambalat_2307: ambalat2307,
          ambalat_2308: ambalat2308,
          fara_tt_2307: forjat2307 - tratate2307,
          fara_tt_2308: forjat2308 - tratate2308,
          diferenta_2307: ambalat2307 - tratate2307,
          diferenta_2308: ambalat2308 - tratate2308
        });
      });
      return out.sort(transportSort);
    }
function effectiveDeliveryDate(row) {
      return normalizeDate(row && row.data_livrare_actualizata) || normalizeDate(row && row.data_livrarii);
    }
function applyEffectiveDeliveryPeriod(row) {
      const out = { ...(row || {}) };
      const effective = effectiveDeliveryDate(out);
      const y = yearFromDate(effective);
      const m = monthFromDate(effective);
      if(y) out.an = y;
      if(m) out.luna = m;
      return out;
    }
/* cfg: {p1,p2,truck}; raw: {main,pack,forjate,inventar,magnaflux,rebutPm} = rânduri brute din documente */
function compute(cfg,raw){LIVRARE_PART_2307=cfg.p1;LIVRARE_PART_2308=cfg.p2;TRUCK_SIZE=cfg.truck||1650;
 const main=(raw.main||[]).map(normalizeMainRow).sort(transportSort);
 state={
  packRows:dedupePackRows((raw.pack||[]).map(normalizePackRow).filter(r=>r.nr_transport&&r.reper)).filter(r=>{const x=normalizeReper248(r.reper);return x===cfg.p1||x===cfg.p2;}),
  forjateRows:dedupeRows((raw.forjate||[]).map(normalizeForjateRow).filter(r=>r.reper&&r.an&&r.luna),row=>[row.an,row.luna,row.reper,row.data,row.piese_bune].join('|')),
  inventarRows:dedupeRows((raw.inventar||[]).map(normalizeInventarRow).filter(r=>r.reper&&r.an&&r.luna),row=>[row.an,row.luna,row.reper,row.data,row.stoc_final].join('|')),
  magnafluxRows:normalizeMagnafluxRows(raw.magnaflux||[]),
  rebutPmRows:dedupeRows((raw.rebutPm||[]).map(normalizePmRow).filter(Boolean),row=>[row.an,row.luna,row.reper,row.cod,row.qty].join('|'))};
 return computeDerivedRows(main);}
return {compute,resolveRowsPayload:p=>resolveRowsPayload(p),normalizeDate:v=>normalizeDate(v),isScriptic:(y,m)=>isScripticUntilFeb2026(y,m),effectiveDeliveryDate:r=>effectiveDeliveryDate(r)};
})();
