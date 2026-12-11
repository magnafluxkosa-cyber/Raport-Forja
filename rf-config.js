(function (window) {
  'use strict';

  if (new URLSearchParams(window.location.search).get('kad_perf') === '1') {
    var diagnosticScript = document.createElement('script');
    diagnosticScript.src = '/kad-performance.js';
    (document.head || document.documentElement).appendChild(diagnosticScript);
  }

  var PAGE_LIST = [
    { page_key: 'rapoarte-sectie', page_name: 'Rapoarte secție / Maxipresa' },
    { page_key: 'rapoarte-sectie-forja', page_name: 'Rapoarte secție / Forja' },
    { page_key: 'norme-forja', page_name: 'Norme forjate' },
    { page_key: 'index', page_name: 'Dashboard / Index' },
    { page_key: 'login', page_name: 'Login' },
    { page_key: 'access-gate', page_name: 'Access Gate / PIN Portal' },
    { page_key: 'group-forja', page_name: 'Grup / Forjă' },
    { page_key: 'group-prelucrari', page_name: 'Grup / Prelucrări mecanice' },
    { page_key: 'group-tratament-termic', page_name: 'Grup / Tratament termic' },
    { page_key: 'group-calitate', page_name: 'Grup / Calitate' },
    { page_key: 'group-probleme-imbunatatire', page_name: 'Grup / Probleme, îmbunătățiri și investiții' },
    { page_key: 'group-planificari', page_name: 'Grup / Planificări' },
    { page_key: 'group-mentenanta', page_name: 'Grup / Mentenanță' },
    { page_key: 'group-manuale-instructiuni', page_name: 'Grup / Manuale și instrucțiuni' },
    { page_key: 'group-administrator', page_name: 'Grup / Administrator' },
    { page_key: 'group-zale', page_name: 'Grup / Urmărire zale' },
    { page_key: 'group-rapoarte', page_name: 'Grup / Rapoarte' },
    { page_key: 'group-inventar', page_name: 'Grup / Inventar' },
    { page_key: 'helper', page_name: 'Helper' },
    { page_key: 'helper-data', page_name: 'Helper Data' },
    { page_key: 'helper-acl', page_name: 'Helper ACL' },
    { page_key: 'arhiva-documente', page_name: 'Arhivă Documente' },
    { page_key: 'backup-date-kad', page_name: 'Backup date K.A.D' },
    { page_key: 'numeralkod', page_name: 'Numeral KOD' },
    { page_key: 'intrari-otel', page_name: 'Intrări Oțel' },
    { page_key: 'debitate', page_name: 'Debitate' },
    { page_key: 'operator-debitare', page_name: 'Operator Debitare' },
    { page_key: 'operator-debitare-pin', page_name: 'PIN Operator Debitare' },
    { page_key: 'forjate', page_name: 'Forjate' },
    { page_key: 'eficienta', page_name: 'Eficiență' },
    { page_key: 'program-utilaje', page_name: 'Program Utilaje' },
    { page_key: 'registru-mentenanta', page_name: 'Registru de mentenanță' },
    { page_key: 'mentenanta-utilaje', page_name: 'Mentenanță utilaje' },
    { page_key: 'manual-cm-315t', page_name: 'Manual CM 3.15 T' },
    { page_key: 'manual-cm-25t', page_name: 'Manual CM 2.5 T' },
    { page_key: 'magnaflux', page_name: 'Magnaflux' },
    { page_key: 'capabilitate-proces-forjare', page_name: 'Capabilitate Proces Forjare' },
    { page_key: 'capabilitate-proces-prelucrari', page_name: 'Capabilitate Proces Prelucrări' },
    { page_key: 'magnaflux-operatori', page_name: 'Magnaflux Operatori' },
    { page_key: 'probleme-raportate', page_name: 'Probleme Raportate' },
    { page_key: 'urmarire-actiuni-progres', page_name: 'Urmărire acțiuni și progres' },
    { page_key: 'imbunatatire-continua', page_name: 'Îmbunătățire continuă' },
    { page_key: 'investitii', page_name: 'Investiții' },
    { page_key: 'tratament-termic-rapoarte', page_name: 'Tratament Termic - Rapoarte' },
    { page_key: 'tratament-termic-probleme', page_name: 'Tratament Termic - Probleme T.T' },
    { page_key: 'tratament-termic-fise-tehnologice', page_name: 'Tratament Termic - Fișe tehnologice' },
    { page_key: 'tratament-termic-fisa-autocontrol-zale', page_name: 'Tratament Termic - Fișă autocontrol' },
    { page_key: 'urmarire-temperaturi-tt', page_name: 'Tratament Termic - Urmărire temperaturi TT' },
    { page_key: 'tratament-termic-documente', page_name: 'Tratament Termic - Rapoarte Excel / Word' },
    { page_key: 'rebut', page_name: 'Rebut' },
    { page_key: 'analiza-rebut-calitate', page_name: 'Analiză Rebut Calitate' },
    { page_key: 'rebut-pm', page_name: 'Rebut PM' },
    { page_key: 'rebut-pm-helper', page_name: 'Helper Rebut PM' },
    { page_key: 'kpi', page_name: 'KPI' },
    { page_key: 'inventar-otel', page_name: 'Inventar Oțel' },
    { page_key: 'inventar-debitat', page_name: 'Inventar Debitat' },
    { page_key: 'inventar-forjat', page_name: 'Inventar Forjat' },
    { page_key: 'plan-livrari', page_name: 'Plan Livrări' },
    { page_key: 'planificare-prelucrari', page_name: 'Planificare Prelucrări' },
    { page_key: 'inventar-prelucrari', page_name: 'Inventar Prelucrări' },
    { page_key: 'planificare-forja', page_name: 'Planificare Forjă' },
    { page_key: 'comenzi-livrare', page_name: 'Comenzi Livrare' },
    { page_key: 'pontaj-forja', page_name: 'Pontaj Forja' },
    { page_key: 'pontaj-mecanici', page_name: 'Pontaj Mecanici' },
    { page_key: 'livrari-zale', page_name: 'Livrări zale' },
    { page_key: 'centralizator-livrari-zale', page_name: 'Centralizator livrări zale' },
    { page_key: 'stoc-ramas-teoretic', page_name: 'Stoc rămas teoretic' },
    { page_key: 'predari-forja', page_name: 'Predări Forjă' },
    { page_key: 'comenzi-otel', page_name: 'MRC' },
    { page_key: 'zale-9k-6628-29', page_name: '9K-6628/29' },
    { page_key: 'zale-229-6909-10', page_name: '229-6909/10' },
    { page_key: 'zale-503-0761-62', page_name: '503-0761/62' },
    { page_key: 'zale-106-1625-26', page_name: '106-1625/26' },
    { page_key: 'zale-378-8241-42', page_name: '378-8241/42' },
    { page_key: 'zale-248-2307-08', page_name: '248-2307/08' },
    { page_key: 'zale-417-3595-96', page_name: '417-3595/96' },
    { page_key: 'zale-418-2091-92', page_name: '418-2091/92' },
    { page_key: 'ambalare-9k-6628-29', page_name: 'Ambalare 9K-6628/29' },
    { page_key: 'ambalare-229-6909-10', page_name: 'Ambalare 229-6909/10' },
    { page_key: 'ambalare-503-0761-62', page_name: 'Ambalare 503-0761/62' },
    { page_key: 'ambalare-106-1625-26', page_name: 'Ambalare 106-1625/26' },
    { page_key: 'ambalare-378-8241-42', page_name: 'Ambalare 378-8241/42' },
    { page_key: 'ambalare-248-2307-08', page_name: 'Ambalare 248-2307/08' },
    { page_key: 'ambalare-417-3595-96', page_name: 'Ambalare 417-3595/96' },
    { page_key: 'ambalare-418-2091-92', page_name: 'Ambalare 418-2091/92' }
  ];

  var PAGE_MAP = Object.create(null);
  PAGE_LIST.forEach(function (page) { PAGE_MAP[page.page_key] = page.page_name; });


var COMMON_CONTROL_CATALOG = Object.freeze([
  Object.freeze({ control_key:'rows.filter', control_label:'Filtrare tabel', control_type:'filter' }),
  Object.freeze({ control_key:'rows.add', control_label:'Adăugare rând', control_type:'action' }),
  Object.freeze({ control_key:'rows.edit', control_label:'Editare rând', control_type:'action' }),
  Object.freeze({ control_key:'rows.delete', control_label:'Ștergere rând', control_type:'action' }),
  Object.freeze({ control_key:'data.export', control_label:'Export', control_type:'action' }),
  Object.freeze({ control_key:'data.import', control_label:'Import', control_type:'action' }),
  Object.freeze({ control_key:'cloud.refresh', control_label:'Refresh cloud', control_type:'action' }),
  Object.freeze({ control_key:'cloud.save', control_label:'Salvare în cloud', control_type:'action' }),
  Object.freeze({ control_key:'modal.open', control_label:'Deschidere formular', control_type:'action' })
]);

var PAGE_CONTROL_OVERRIDES = Object.freeze({
  'index': Object.freeze([
    Object.freeze({ control_key:'nav.group-forja', control_label:'Buton FORJĂ', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-prelucrari', control_label:'Buton PRELUCRĂRI MECANICE', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-tratament-termic', control_label:'Buton TRATAMENT TERMIC', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-calitate', control_label:'Buton CALITATE', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-probleme-imbunatatire', control_label:'Buton PROBLEME / ÎMBUNĂTĂȚIRI / INVESTIȚII', control_type:'action' }),
    Object.freeze({ control_key:'nav.kpi', control_label:'Buton KPI', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-planificari', control_label:'Buton PLANIFICĂRI', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-resurse-umane', control_label:'Buton RESURSE UMANE', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-administrator', control_label:'Buton ADMINISTRATOR', control_type:'action' }),
    Object.freeze({ control_key:'nav.group-manuale-instructiuni', control_label:'Buton MANUALE / INSTRUCȚIUNI', control_type:'action' }),
    Object.freeze({ control_key:'nav.manual-cm-315t', control_label:'Buton Manual CM 3.15 T', control_type:'action' }),
    Object.freeze({ control_key:'nav.manual-cm-25t', control_label:'Buton Manual CM 2.5 T', control_type:'action' }),
    Object.freeze({ control_key:'nav.helper-data', control_label:'Buton HELPER-DATA', control_type:'action' }),
    Object.freeze({ control_key:'nav.helper-acl', control_label:'Buton HELPER-ACL', control_type:'action' }),
    Object.freeze({ control_key:'nav.arhiva-documente', control_label:'Buton ARHIVĂ DOCUMENTE', control_type:'action' }),
    Object.freeze({ control_key:'nav.backup-date-kad', control_label:'Buton BACKUP DATE K.A.D', control_type:'action' }),
        Object.freeze({ control_key:'nav.numeralkod', control_label:'Buton NUMERALKOD', control_type:'action' }),
    Object.freeze({ control_key:'nav.intrari-otel', control_label:'Buton INTRĂRI OȚEL', control_type:'action' }),
    Object.freeze({ control_key:'nav.debitate', control_label:'Buton DEBITATE', control_type:'action' }),
    Object.freeze({ control_key:'nav.operator-debitare', control_label:'Buton OPERATOR DEBITARE', control_type:'action' }),
    Object.freeze({ control_key:'nav.forjate', control_label:'Buton FORJATE', control_type:'action' }),
    Object.freeze({ control_key:'nav.program-utilaje', control_label:'Buton PROGRAM UTILAJE', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-9k-6628-29', control_label:'Buton 9K-6628/29', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-229-6909-10', control_label:'Buton 229-6909/10', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-503-0761-62', control_label:'Buton 503-0761/62', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-106-1625-26', control_label:'Buton 106-1625/26', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-378-8241-42', control_label:'Buton 378-8241/42', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-248-2307-08', control_label:'Buton 248-2307/08', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-417-3595-96', control_label:'Buton 417-3595/96', control_type:'action' }),
    Object.freeze({ control_key:'nav.zale-418-2091-92', control_label:'Buton 418-2091/92', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-9k-6628-29', control_label:'Buton AMBALARE 9K-6628/29', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-229-6909-10', control_label:'Buton AMBALARE 229-6909/10', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-503-0761-62', control_label:'Buton AMBALARE 503-0761/62', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-106-1625-26', control_label:'Buton AMBALARE 106-1625/26', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-378-8241-42', control_label:'Buton AMBALARE 378-8241/42', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-248-2307-08', control_label:'Buton AMBALARE 248-2307/08', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-417-3595-96', control_label:'Buton AMBALARE 417-3595/96', control_type:'action' }),
    Object.freeze({ control_key:'nav.ambalare-418-2091-92', control_label:'Buton AMBALARE 418-2091/92', control_type:'action' }),
    Object.freeze({ control_key:'nav.inventar-otel', control_label:'Buton INVENTAR OȚEL', control_type:'action' }),
    Object.freeze({ control_key:'nav.inventar-debitat', control_label:'Buton INVENTAR DEBITAT', control_type:'action' }),
    Object.freeze({ control_key:'nav.inventar-forjat', control_label:'Buton INVENTAR FORJAT', control_type:'action' }),
    Object.freeze({ control_key:'nav.tratament-termic-rapoarte', control_label:'Buton T.T RAPOARTE', control_type:'action' }),
    Object.freeze({ control_key:'nav.tratament-termic-probleme', control_label:'Buton T.T PROBLEME', control_type:'action' }),
    Object.freeze({ control_key:'nav.tratament-termic-fise-tehnologice', control_label:'Buton T.T FIȘE TEHNOLOGICE', control_type:'action' }),
    Object.freeze({ control_key:'nav.tratament-termic-fisa-autocontrol-zale', control_label:'Buton T.T FIȘĂ AUTOCONTROL', control_type:'action' }),
    Object.freeze({ control_key:'nav.urmarire-temperaturi-tt', control_label:'Buton T.T URMĂRIRE TEMPERATURI', control_type:'action' }),
    Object.freeze({ control_key:'nav.tratament-termic-documente', control_label:'Buton T.T RAPOARTE EXCEL / WORD', control_type:'action' }),
    Object.freeze({ control_key:'nav.magnaflux', control_label:'Buton MAGNAFLUX', control_type:'action' }),
    Object.freeze({ control_key:'nav.magnaflux-operatori', control_label:'Buton MAGNAFLUX OPERATORI', control_type:'action' }),
    Object.freeze({ control_key:'nav.rebut', control_label:'Buton REBUT', control_type:'action' }),
    Object.freeze({ control_key:'nav.probleme-raportate', control_label:'Buton PROBLEME RAPORTATE', control_type:'action' }),
    Object.freeze({ control_key:'nav.urmarire-actiuni-progres', control_label:'Buton URMĂRIRE ACȚIUNI ȘI PROGRES', control_type:'action' }),
    Object.freeze({ control_key:'nav.imbunatatire-continua', control_label:'Buton ÎMBUNĂTĂȚIRE CONTINUĂ', control_type:'action' }),
    Object.freeze({ control_key:'nav.investitii', control_label:'Buton INVESTIȚII', control_type:'action' }),
    Object.freeze({ control_key:'nav.planificare-forja', control_label:'Buton PLANIFICARE FORJĂ', control_type:'action' }),
    Object.freeze({ control_key:'nav.comenzi-livrare', control_label:'Buton COMENZI LIVRARE', control_type:'action' }),
    Object.freeze({ control_key:'nav.pontaj-forja', control_label:'Buton PONTAJ FORJA', control_type:'action' }),
    Object.freeze({ control_key:'nav.pontaj-mecanici', control_label:'Buton PONTAJ MECANICI', control_type:'action' }),
    Object.freeze({ control_key:'nav.livrari-zale', control_label:'Buton LIVRĂRI ZALE', control_type:'action' }),
    Object.freeze({ control_key:'nav.centralizator-livrari-zale', control_label:'Buton CENTRALIZATOR LIVRĂRI', control_type:'action' }),
    Object.freeze({ control_key:'nav.stoc-ramas-teoretic', control_label:'Buton STOC RĂMAS TEORETIC', control_type:'action' }),
    Object.freeze({ control_key:'nav.login', control_label:'Buton Login', control_type:'action' }),
    Object.freeze({ control_key:'nav.logout', control_label:'Buton Logout', control_type:'action' }),
    Object.freeze({ control_key:'dashboard.palette', control_label:'Paletă temă', control_type:'action' }),
    Object.freeze({ control_key:'dashboard.refresh', control_label:'Refresh dashboard', control_type:'action' })
  ]),
  'helper-data': Object.freeze([
    Object.freeze({ control_key:'masterdata.edit', control_label:'Editare helper data', control_type:'action' })
  ]),
  'tratament-termic-fise-tehnologice': Object.freeze([
    Object.freeze({ control_key:'pdf.open', control_label:'Deschidere PDF', control_type:'action' }),
    Object.freeze({ control_key:'pdf.upload', control_label:'Încărcare PDF', control_type:'action' }),
    Object.freeze({ control_key:'pdf.download', control_label:'Export / Download PDF', control_type:'action' }),
    Object.freeze({ control_key:'pdf.delete', control_label:'Ștergere PDF', control_type:'action' }),
    Object.freeze({ control_key:'pdf.revision.edit', control_label:'Editare revizie PDF', control_type:'field' })
  ]),
  'tratament-termic-rapoarte': Object.freeze([
    Object.freeze({ control_key:'problems.link', control_label:'Buton Probleme T.T', control_type:'action' }),
    Object.freeze({ control_key:'field.ore', control_label:'Câmp Ore', control_type:'field' }),
    Object.freeze({ control_key:'field.cantitate', control_label:'Câmp Cantitate', control_type:'field' })
  ]),
  'tratament-termic-probleme': Object.freeze([
    Object.freeze({ control_key:'field.minute', control_label:'Câmp Minute', control_type:'field' }),
    Object.freeze({ control_key:'field.descriere', control_label:'Câmp Problemă în schimb', control_type:'field' })
  ]),
  'tratament-termic-fisa-autocontrol-zale': Object.freeze([
    Object.freeze({ control_key:'field.cell.edit', control_label:'Editare celule fișă autocontrol', control_type:'field' }),
    Object.freeze({ control_key:'form.print', control_label:'Tipărire fișă autocontrol', control_type:'action' }),
    Object.freeze({ control_key:'form.clear', control_label:'Curățare formular local', control_type:'action' })
  ]),
  'urmarire-temperaturi-tt': Object.freeze([
    Object.freeze({ control_key:'table.view', control_label:'Vizualizare tabel urmărire temperaturi TT', control_type:'field' }),
    Object.freeze({ control_key:'chart.view', control_label:'Vizualizare grafic urmărire temperaturi TT', control_type:'field' }),
    Object.freeze({ control_key:'filter.view', control_label:'Filtrare urmărire temperaturi TT', control_type:'field' })
  ]),
  'tratament-termic-documente': Object.freeze([
    Object.freeze({ control_key:'doc.open', control_label:'Deschidere document', control_type:'action' }),
    Object.freeze({ control_key:'doc.upload', control_label:'Încărcare document', control_type:'action' }),
    Object.freeze({ control_key:'doc.download', control_label:'Export / Download document', control_type:'action' }),
    Object.freeze({ control_key:'doc.delete', control_label:'Ștergere document', control_type:'action' }),
    Object.freeze({ control_key:'field.titlu', control_label:'Câmp Denumire raport', control_type:'field' }),
    Object.freeze({ control_key:'field.observatii', control_label:'Câmp Observații document', control_type:'field' })
  ]),
  'rebut-pm': Object.freeze([
    Object.freeze({ control_key:'field.cod-defect', control_label:'Selector Cod defect', control_type:'field' }),
    Object.freeze({ control_key:'field.cauza', control_label:'Câmp Cauză', control_type:'field' }),
    Object.freeze({ control_key:'field.actiuni-corective', control_label:'Câmp Acțiuni corective', control_type:'field' })
  ]),
  'arhiva-documente': Object.freeze([
    Object.freeze({ control_key:'archive-documents.view', control_label:'Vizualizare Arhivă Documente', control_type:'field' }),
    Object.freeze({ control_key:'archive-documents.form', control_label:'Formular Arhivă Documente', control_type:'field' }),
    Object.freeze({ control_key:'archive-documents.filter', control_label:'Filtrare Arhivă Documente', control_type:'field' }),
    Object.freeze({ control_key:'archive-documents.save', control_label:'Salvare document arhivă', control_type:'action' }),
    Object.freeze({ control_key:'archive-documents.upload', control_label:'Încărcare fișier document', control_type:'action' }),
    Object.freeze({ control_key:'archive-documents.export', control_label:'Export Arhivă Documente', control_type:'action' }),
    Object.freeze({ control_key:'field.document-type', control_label:'Tip document', control_type:'field' }),
    Object.freeze({ control_key:'field.category', control_label:'Categorie document', control_type:'field' }),
    Object.freeze({ control_key:'field.retention', control_label:'Retenție document', control_type:'field' }),
    Object.freeze({ control_key:'field.document-date', control_label:'Data documentului', control_type:'field' }),
    Object.freeze({ control_key:'field.part-no', control_label:'Reper', control_type:'field' }),
    Object.freeze({ control_key:'field.cat-code', control_label:'Cod CAT', control_type:'field' }),
    Object.freeze({ control_key:'field.lot-no', control_label:'Lot / Sarjă', control_type:'field' }),
    Object.freeze({ control_key:'field.revision', control_label:'Revizie', control_type:'field' }),
    Object.freeze({ control_key:'field.source', control_label:'Sursă document', control_type:'field' }),
    Object.freeze({ control_key:'field.status', control_label:'Status document', control_type:'field' }),
    Object.freeze({ control_key:'field.title', control_label:'Denumire document', control_type:'field' }),
    Object.freeze({ control_key:'field.notes', control_label:'Observații document', control_type:'field' })
  ]),
  'backup-date-kad': Object.freeze([
    Object.freeze({ control_key:'backup.generate', control_label:'Generare backup date', control_type:'action' }),
    Object.freeze({ control_key:'backup.select', control_label:'Selectare tabele backup', control_type:'field' })
  ]),
  'forjate': Object.freeze([
    Object.freeze({ control_key:'field.reper', control_label:'Câmp Reper', control_type:'field' }),
    Object.freeze({ control_key:'field.buc-realizate', control_label:'Câmp Buc realizate', control_type:'field' }),
    Object.freeze({ control_key:'field.rebut', control_label:'Câmp Rebut', control_type:'field' })
  ])
});

function cloneControlEntries(rows) {
  return (Array.isArray(rows) ? rows : []).map(function (row) {
    return Object.freeze({
      control_key: String(row && row.control_key || '').trim(),
      control_label: String(row && row.control_label || '').trim(),
      control_type: String(row && row.control_type || 'action').trim() || 'action'
    });
  }).filter(function (row) { return row.control_key; });
}

function getControlCatalogForPage(pageKey) {
  var key = String(pageKey || '').trim();
  var map = Object.create(null);
  var items = [];
  function push(row) {
    if (!row || !row.control_key) return;
    var cleanKey = String(row.control_key || '').trim();
    if (!cleanKey || map[cleanKey]) return;
    map[cleanKey] = true;
    items.push(Object.freeze({
      control_key: cleanKey,
      control_label: String(row.control_label || cleanKey).trim() || cleanKey,
      control_type: String(row.control_type || 'action').trim() || 'action'
    }));
  }
  cloneControlEntries(COMMON_CONTROL_CATALOG).forEach(push);
  cloneControlEntries(PAGE_CONTROL_OVERRIDES[key] || []).forEach(push);
  return items;
}

  function clonePages() {
    return PAGE_LIST.map(function (page) {
      return Object.freeze({ page_key: page.page_key, page_name: page.page_name });
    });
  }

  var CONFIG = Object.freeze({
    APP_NAME: 'K.A.D',
    SUPABASE_URL: 'https://addlybnigrywqowpbhvd.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFkZGx5Ym5pZ3J5d3Fvd3BiaHZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2NjY2NjQsImV4cCI6MjA4ODI0MjY2NH0.VjbSKs7G_5T7GhdrjT8dtj2HCF6Az9KYfkpkSE7JTo4',
    ADMIN_EMAIL: '',
    DEFAULT_PAGES: PAGE_LIST.map(function (page) { return page.page_key; }),
    pages: clonePages()
  });

  var THEME_STORAGE_KEY = 'rf_theme_palette';
  var DEFAULT_THEME_KEY = 'blue';

  var THEME_PALETTES = Object.freeze({
    blue: Object.freeze({
      key: 'blue',
      label: 'Albastru',
      previewA: '#7aa5d3',
      previewB: '#dce9f7',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.58), transparent 32%), radial-gradient(circle at top right, rgba(122,165,211,.22), transparent 26%), linear-gradient(180deg,#d9e8f7 0%, #c7dbef 52%, #bfd6eb 100%)',
      bgSolid: '#c7dbef',
      card: 'rgba(215,228,242,.72)',
      panel: 'rgba(215,228,242,.72)',
      panel2: 'rgba(228,237,246,.80)',
      hdr: 'rgba(219,231,244,.86)',
      header: 'rgba(213,227,242,.88)',
      subheader: 'rgba(203,220,239,.90)',
      head: 'rgba(205,221,240,.92)',
      head2: 'rgba(195,215,237,.90)',
      cell: 'rgba(255,255,255,.78)',
      sticky: 'rgba(225,236,248,.95)',
      grid: 'rgba(37,62,97,.22)',
      line: 'rgba(29,29,29,.75)',
      lineSoft: 'rgba(35,56,85,.16)',
      lineStrong: 'rgba(35,56,85,.28)',
      text: '#10213d',
      muted: '#5e6f87',
      input: 'rgba(227,235,245,.92)',
      white: 'rgba(255,255,255,.84)',
      btn: '#7aa5d3',
      btn2: '#6796c8',
      btnHover: '#5d89b8',
      btnSoft: 'rgba(255,255,255,.44)',
      focus: '#407cbf',
      statusBg: 'rgba(255,255,255,.78)',
      statusText: '#c46b00',
      shadow: '0 20px 50px rgba(47,79,121,.18)',
      rowHover: 'rgba(122,165,211,.18)',
      rowSelected: 'rgba(122,165,211,.28)',
      selected: 'rgba(122,165,211,.20)',
      selectedBorder: 'rgba(80,118,160,.56)',
      panelBorder: 'rgba(35,56,85,.20)',
      blue: '#7aa5d3',
      blueDark: '#5d89b8',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#c46b00',
      success: '#166534',
      warning: '#c46b00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(122,165,211,.16)',
      pill: 'rgba(122,165,211,.18)'
    }),
    teal: Object.freeze({
      key: 'teal',
      label: 'Turcoaz',
      previewA: '#4ea9a4',
      previewB: '#d8f0ee',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.58), transparent 32%), radial-gradient(circle at top right, rgba(78,169,164,.20), transparent 26%), linear-gradient(180deg,#dff4f1 0%, #cbe8e4 52%, #c1e1dc 100%)',
      bgSolid: '#cbe8e4',
      card: 'rgba(217,239,236,.74)',
      panel: 'rgba(217,239,236,.74)',
      panel2: 'rgba(229,245,243,.82)',
      hdr: 'rgba(219,239,236,.88)',
      header: 'rgba(212,236,233,.90)',
      subheader: 'rgba(198,228,224,.92)',
      head: 'rgba(201,231,227,.92)',
      head2: 'rgba(189,223,218,.90)',
      cell: 'rgba(255,255,255,.80)',
      sticky: 'rgba(228,243,241,.95)',
      grid: 'rgba(24,87,88,.22)',
      line: 'rgba(24,52,56,.72)',
      lineSoft: 'rgba(24,87,88,.16)',
      lineStrong: 'rgba(24,87,88,.28)',
      text: '#123338',
      muted: '#527278',
      input: 'rgba(229,242,240,.94)',
      white: 'rgba(255,255,255,.84)',
      btn: '#4ea9a4',
      btn2: '#3f918d',
      btnHover: '#377e79',
      btnSoft: 'rgba(255,255,255,.44)',
      focus: '#2e8e89',
      statusBg: 'rgba(255,255,255,.78)',
      statusText: '#a35e00',
      shadow: '0 20px 50px rgba(33,97,100,.16)',
      rowHover: 'rgba(78,169,164,.18)',
      rowSelected: 'rgba(78,169,164,.28)',
      selected: 'rgba(78,169,164,.20)',
      selectedBorder: 'rgba(51,122,118,.52)',
      panelBorder: 'rgba(24,87,88,.20)',
      blue: '#4ea9a4',
      blueDark: '#3f918d',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#c46b00',
      success: '#166534',
      warning: '#c46b00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(78,169,164,.16)',
      pill: 'rgba(78,169,164,.18)'
    }),
    violet: Object.freeze({
      key: 'violet',
      label: 'Mov',
      previewA: '#8a7bd1',
      previewB: '#ebe6fb',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.58), transparent 32%), radial-gradient(circle at top right, rgba(138,123,209,.22), transparent 26%), linear-gradient(180deg,#eee9fb 0%, #ddd5f2 52%, #d4caed 100%)',
      bgSolid: '#ddd5f2',
      card: 'rgba(234,229,248,.74)',
      panel: 'rgba(234,229,248,.74)',
      panel2: 'rgba(241,237,250,.82)',
      hdr: 'rgba(235,230,248,.88)',
      header: 'rgba(229,223,247,.90)',
      subheader: 'rgba(217,209,242,.92)',
      head: 'rgba(220,212,243,.92)',
      head2: 'rgba(208,198,237,.90)',
      cell: 'rgba(255,255,255,.80)',
      sticky: 'rgba(240,235,249,.95)',
      grid: 'rgba(70,58,124,.22)',
      line: 'rgba(43,32,82,.72)',
      lineSoft: 'rgba(70,58,124,.16)',
      lineStrong: 'rgba(70,58,124,.28)',
      text: '#271f4d',
      muted: '#665f88',
      input: 'rgba(240,235,249,.94)',
      white: 'rgba(255,255,255,.84)',
      btn: '#8a7bd1',
      btn2: '#7564c2',
      btnHover: '#6653b0',
      btnSoft: 'rgba(255,255,255,.44)',
      focus: '#6d59be',
      statusBg: 'rgba(255,255,255,.78)',
      statusText: '#a35e00',
      shadow: '0 20px 50px rgba(78,63,140,.16)',
      rowHover: 'rgba(138,123,209,.18)',
      rowSelected: 'rgba(138,123,209,.28)',
      selected: 'rgba(138,123,209,.20)',
      selectedBorder: 'rgba(98,82,171,.52)',
      panelBorder: 'rgba(70,58,124,.20)',
      blue: '#8a7bd1',
      blueDark: '#6653b0',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#c46b00',
      success: '#166534',
      warning: '#c46b00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(138,123,209,.16)',
      pill: 'rgba(138,123,209,.18)'
    }),
    rose: Object.freeze({
      key: 'rose',
      label: 'Roz',
      previewA: '#d184a3',
      previewB: '#fae8ef',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.58), transparent 32%), radial-gradient(circle at top right, rgba(209,132,163,.20), transparent 26%), linear-gradient(180deg,#faeef3 0%, #edd9e2 52%, #e7ced9 100%)',
      bgSolid: '#edd9e2',
      card: 'rgba(247,234,240,.74)',
      panel: 'rgba(247,234,240,.74)',
      panel2: 'rgba(250,239,244,.82)',
      hdr: 'rgba(247,234,240,.88)',
      header: 'rgba(244,228,236,.90)',
      subheader: 'rgba(238,216,226,.92)',
      head: 'rgba(240,219,228,.92)',
      head2: 'rgba(234,208,220,.90)',
      cell: 'rgba(255,255,255,.80)',
      sticky: 'rgba(249,238,243,.95)',
      grid: 'rgba(131,72,97,.22)',
      line: 'rgba(84,36,56,.72)',
      lineSoft: 'rgba(131,72,97,.16)',
      lineStrong: 'rgba(131,72,97,.28)',
      text: '#4a2032',
      muted: '#876171',
      input: 'rgba(249,238,243,.94)',
      white: 'rgba(255,255,255,.84)',
      btn: '#d184a3',
      btn2: '#bb6f8e',
      btnHover: '#a95f7d',
      btnSoft: 'rgba(255,255,255,.44)',
      focus: '#b66686',
      statusBg: 'rgba(255,255,255,.78)',
      statusText: '#a35e00',
      shadow: '0 20px 50px rgba(128,75,98,.16)',
      rowHover: 'rgba(209,132,163,.18)',
      rowSelected: 'rgba(209,132,163,.28)',
      selected: 'rgba(209,132,163,.20)',
      selectedBorder: 'rgba(173,92,126,.52)',
      panelBorder: 'rgba(131,72,97,.20)',
      blue: '#d184a3',
      blueDark: '#bb6f8e',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#c46b00',
      success: '#166534',
      warning: '#c46b00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(209,132,163,.16)',
      pill: 'rgba(209,132,163,.18)'
    }),
    amber: Object.freeze({
      key: 'amber',
      label: 'Auriu',
      previewA: '#c89a52',
      previewB: '#f7ead2',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.58), transparent 32%), radial-gradient(circle at top right, rgba(200,154,82,.20), transparent 26%), linear-gradient(180deg,#faf2de 0%, #ecdcb8 52%, #e5d0aa 100%)',
      bgSolid: '#ecdcb8',
      card: 'rgba(248,239,220,.76)',
      panel: 'rgba(248,239,220,.76)',
      panel2: 'rgba(250,243,228,.84)',
      hdr: 'rgba(247,237,218,.88)',
      header: 'rgba(243,231,206,.90)',
      subheader: 'rgba(236,220,186,.92)',
      head: 'rgba(238,223,191,.92)',
      head2: 'rgba(232,213,174,.90)',
      cell: 'rgba(255,255,255,.80)',
      sticky: 'rgba(249,241,224,.95)',
      grid: 'rgba(110,76,24,.22)',
      line: 'rgba(79,55,18,.72)',
      lineSoft: 'rgba(110,76,24,.16)',
      lineStrong: 'rgba(110,76,24,.28)',
      text: '#473011',
      muted: '#816446',
      input: 'rgba(249,241,224,.94)',
      white: 'rgba(255,255,255,.84)',
      btn: '#c89a52',
      btn2: '#b48337',
      btnHover: '#9b6f2c',
      btnSoft: 'rgba(255,255,255,.44)',
      focus: '#b27c28',
      statusBg: 'rgba(255,255,255,.78)',
      statusText: '#8b5a00',
      shadow: '0 20px 50px rgba(111,81,33,.16)',
      rowHover: 'rgba(200,154,82,.18)',
      rowSelected: 'rgba(200,154,82,.28)',
      selected: 'rgba(200,154,82,.20)',
      selectedBorder: 'rgba(155,111,44,.52)',
      panelBorder: 'rgba(110,76,24,.20)',
      blue: '#c89a52',
      blueDark: '#9b6f2c',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#8b5a00',
      success: '#166534',
      warning: '#8b5a00',
      bad: '#b42318',
      orange: '#b86c00',
      chip: 'rgba(200,154,82,.16)',
      pill: 'rgba(200,154,82,.18)'
    }),
    green: Object.freeze({
      key: 'green',
      label: 'Verde',
      previewA: '#6fa86f',
      previewB: '#e2f1e0',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.58), transparent 32%), radial-gradient(circle at top right, rgba(111,168,111,.20), transparent 26%), linear-gradient(180deg,#edf7eb 0%, #d9ebd5 52%, #cfe4ca 100%)',
      bgSolid: '#d9ebd5',
      card: 'rgba(232,244,228,.76)',
      panel: 'rgba(232,244,228,.76)',
      panel2: 'rgba(239,248,236,.84)',
      hdr: 'rgba(232,244,228,.88)',
      header: 'rgba(225,239,220,.90)',
      subheader: 'rgba(213,232,207,.92)',
      head: 'rgba(216,235,210,.92)',
      head2: 'rgba(203,226,196,.90)',
      cell: 'rgba(255,255,255,.80)',
      sticky: 'rgba(238,247,235,.95)',
      grid: 'rgba(43,96,43,.22)',
      line: 'rgba(29,64,29,.72)',
      lineSoft: 'rgba(43,96,43,.16)',
      lineStrong: 'rgba(43,96,43,.28)',
      text: '#1f3a1f',
      muted: '#5c785c',
      input: 'rgba(238,247,235,.94)',
      white: 'rgba(255,255,255,.84)',
      btn: '#6fa86f',
      btn2: '#5c915c',
      btnHover: '#4e7b4e',
      btnSoft: 'rgba(255,255,255,.44)',
      focus: '#5a925a',
      statusBg: 'rgba(255,255,255,.78)',
      statusText: '#8b5a00',
      shadow: '0 20px 50px rgba(57,102,57,.16)',
      rowHover: 'rgba(111,168,111,.18)',
      rowSelected: 'rgba(111,168,111,.28)',
      selected: 'rgba(111,168,111,.20)',
      selectedBorder: 'rgba(78,123,78,.52)',
      panelBorder: 'rgba(43,96,43,.20)',
      blue: '#6fa86f',
      blueDark: '#4e7b4e',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#8b5a00',
      success: '#166534',
      warning: '#8b5a00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(111,168,111,.16)',
      pill: 'rgba(111,168,111,.18)'

    }),
    slate: Object.freeze({
      key: 'slate',
      label: 'Slate Soft',
      previewA: '#7f92a9',
      previewB: '#d9e2ec',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.34), transparent 30%), radial-gradient(circle at top right, rgba(106,126,149,.18), transparent 24%), linear-gradient(180deg,#d7e0ea 0%, #c2cedb 52%, #b7c4d2 100%)',
      bgSolid: '#c2cedb',
      card: 'rgba(215,224,235,.78)',
      panel: 'rgba(215,224,235,.78)',
      panel2: 'rgba(225,232,240,.86)',
      hdr: 'rgba(216,225,236,.90)',
      header: 'rgba(208,219,232,.92)',
      subheader: 'rgba(198,211,226,.94)',
      head: 'rgba(201,214,228,.94)',
      head2: 'rgba(190,204,220,.92)',
      cell: 'rgba(248,250,252,.84)',
      sticky: 'rgba(226,233,241,.96)',
      grid: 'rgba(51,72,96,.22)',
      line: 'rgba(36,49,66,.74)',
      lineSoft: 'rgba(51,72,96,.16)',
      lineStrong: 'rgba(51,72,96,.28)',
      text: '#162333',
      muted: '#546679',
      input: 'rgba(234,239,245,.96)',
      white: 'rgba(255,255,255,.86)',
      btn: '#6f849c',
      btn2: '#61758b',
      btnHover: '#56697e',
      btnSoft: 'rgba(255,255,255,.42)',
      focus: '#5a7188',
      statusBg: 'rgba(255,255,255,.80)',
      statusText: '#8a5a00',
      shadow: '0 20px 50px rgba(56,73,98,.16)',
      rowHover: 'rgba(111,132,156,.18)',
      rowSelected: 'rgba(111,132,156,.28)',
      selected: 'rgba(111,132,156,.20)',
      selectedBorder: 'rgba(86,105,126,.52)',
      panelBorder: 'rgba(51,72,96,.20)',
      blue: '#6f849c',
      blueDark: '#56697e',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#8a5a00',
      success: '#166534',
      warning: '#8a5a00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(111,132,156,.16)',
      pill: 'rgba(111,132,156,.18)'
    }),
    graphite: Object.freeze({
      key: 'graphite',
      label: 'Grafit Soft',
      previewA: '#6d747f',
      previewB: '#d9dde2',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.30), transparent 30%), radial-gradient(circle at top right, rgba(90,99,111,.16), transparent 24%), linear-gradient(180deg,#d8dde3 0%, #c5ccd4 52%, #bac2cb 100%)',
      bgSolid: '#c5ccd4',
      card: 'rgba(220,225,232,.80)',
      panel: 'rgba(220,225,232,.80)',
      panel2: 'rgba(229,233,238,.88)',
      hdr: 'rgba(221,226,232,.92)',
      header: 'rgba(214,220,227,.94)',
      subheader: 'rgba(203,210,218,.94)',
      head: 'rgba(206,213,221,.94)',
      head2: 'rgba(195,203,212,.92)',
      cell: 'rgba(250,251,252,.86)',
      sticky: 'rgba(229,233,238,.96)',
      grid: 'rgba(58,64,72,.22)',
      line: 'rgba(41,46,52,.76)',
      lineSoft: 'rgba(58,64,72,.16)',
      lineStrong: 'rgba(58,64,72,.28)',
      text: '#1b2026',
      muted: '#5b6570',
      input: 'rgba(237,240,244,.96)',
      white: 'rgba(255,255,255,.88)',
      btn: '#6d747f',
      btn2: '#5d636d',
      btnHover: '#4f5660',
      btnSoft: 'rgba(255,255,255,.42)',
      focus: '#56606c',
      statusBg: 'rgba(255,255,255,.82)',
      statusText: '#8a5a00',
      shadow: '0 20px 50px rgba(61,67,75,.16)',
      rowHover: 'rgba(109,116,127,.18)',
      rowSelected: 'rgba(109,116,127,.28)',
      selected: 'rgba(109,116,127,.20)',
      selectedBorder: 'rgba(79,86,96,.52)',
      panelBorder: 'rgba(58,64,72,.20)',
      blue: '#6d747f',
      blueDark: '#4f5660',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#8a5a00',
      success: '#166534',
      warning: '#8a5a00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(109,116,127,.16)',
      pill: 'rgba(109,116,127,.18)'
    }),
    petrol: Object.freeze({
      key: 'petrol',
      label: 'Petrol Soft',
      previewA: '#5f7f86',
      previewB: '#d7e6e8',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.32), transparent 30%), radial-gradient(circle at top right, rgba(75,106,113,.18), transparent 24%), linear-gradient(180deg,#d8e8ea 0%, #c2d6d9 52%, #b7cdd0 100%)',
      bgSolid: '#c2d6d9',
      card: 'rgba(219,233,235,.80)',
      panel: 'rgba(219,233,235,.80)',
      panel2: 'rgba(229,239,241,.88)',
      hdr: 'rgba(220,234,236,.92)',
      header: 'rgba(211,229,232,.94)',
      subheader: 'rgba(198,220,223,.94)',
      head: 'rgba(202,223,226,.94)',
      head2: 'rgba(190,214,218,.92)',
      cell: 'rgba(250,252,252,.86)',
      sticky: 'rgba(228,238,240,.96)',
      grid: 'rgba(39,78,86,.22)',
      line: 'rgba(26,55,61,.76)',
      lineSoft: 'rgba(39,78,86,.16)',
      lineStrong: 'rgba(39,78,86,.28)',
      text: '#17343a',
      muted: '#577176',
      input: 'rgba(236,243,244,.96)',
      white: 'rgba(255,255,255,.88)',
      btn: '#5f7f86',
      btn2: '#516e74',
      btnHover: '#455f64',
      btnSoft: 'rgba(255,255,255,.42)',
      focus: '#4f6b71',
      statusBg: 'rgba(255,255,255,.82)',
      statusText: '#8a5a00',
      shadow: '0 20px 50px rgba(43,78,85,.16)',
      rowHover: 'rgba(95,127,134,.18)',
      rowSelected: 'rgba(95,127,134,.28)',
      selected: 'rgba(95,127,134,.20)',
      selectedBorder: 'rgba(69,95,100,.52)',
      panelBorder: 'rgba(39,78,86,.20)',
      blue: '#5f7f86',
      blueDark: '#455f64',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#8a5a00',
      success: '#166534',
      warning: '#8a5a00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(95,127,134,.16)',
      pill: 'rgba(95,127,134,.18)'
    }),
    plum: Object.freeze({
      key: 'plum',
      label: 'Prună Soft',
      previewA: '#7d6f86',
      previewB: '#e2dde7',
      bodyBackground: 'radial-gradient(circle at top left, rgba(255,255,255,.32), transparent 30%), radial-gradient(circle at top right, rgba(100,83,111,.16), transparent 24%), linear-gradient(180deg,#e3dfe8 0%, #d1c9d7 52%, #c7becf 100%)',
      bgSolid: '#d1c9d7',
      card: 'rgba(233,228,238,.80)',
      panel: 'rgba(233,228,238,.80)',
      panel2: 'rgba(240,236,243,.88)',
      hdr: 'rgba(233,228,238,.92)',
      header: 'rgba(227,221,233,.94)',
      subheader: 'rgba(217,208,224,.94)',
      head: 'rgba(220,211,226,.94)',
      head2: 'rgba(209,198,217,.92)',
      cell: 'rgba(252,250,253,.86)',
      sticky: 'rgba(239,234,243,.96)',
      grid: 'rgba(77,58,88,.22)',
      line: 'rgba(52,39,60,.76)',
      lineSoft: 'rgba(77,58,88,.16)',
      lineStrong: 'rgba(77,58,88,.28)',
      text: '#2a2030',
      muted: '#6c6173',
      input: 'rgba(244,240,246,.96)',
      white: 'rgba(255,255,255,.88)',
      btn: '#7d6f86',
      btn2: '#6c5e75',
      btnHover: '#5d5064',
      btnSoft: 'rgba(255,255,255,.42)',
      focus: '#685b70',
      statusBg: 'rgba(255,255,255,.82)',
      statusText: '#8a5a00',
      shadow: '0 20px 50px rgba(72,58,81,.16)',
      rowHover: 'rgba(125,111,134,.18)',
      rowSelected: 'rgba(125,111,134,.28)',
      selected: 'rgba(125,111,134,.20)',
      selectedBorder: 'rgba(93,80,100,.52)',
      panelBorder: 'rgba(77,58,88,.20)',
      blue: '#7d6f86',
      blueDark: '#5d5064',
      green: '#1f7a53',
      yellow: '#b7791f',
      red: '#c53030',
      danger: '#b42318',
      ok: '#166534',
      warn: '#8a5a00',
      success: '#166534',
      warning: '#8a5a00',
      bad: '#b42318',
      orange: '#d97706',
      chip: 'rgba(125,111,134,.16)',
      pill: 'rgba(125,111,134,.18)'
    })

  });

  var THEME_ORDER = Object.freeze(Object.keys(THEME_PALETTES));

  function normalizeThemeKey(value) {
    var key = String(value || '').trim().toLowerCase();
    return THEME_PALETTES[key] ? key : DEFAULT_THEME_KEY;
  }

  function getStoredThemeKey() {
    try {
      return normalizeThemeKey(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch (_) {
      return DEFAULT_THEME_KEY;
    }
  }

  function buildPaletteCss(key, palette) {
    return [
      'html[data-rf-theme="' + key + '"]{',
      '  color-scheme:light;',
      '  --bg:' + palette.bgSolid + ';',
      '  --card:' + palette.card + ';',
      '  --panel:' + palette.panel + ';',
      '  --panel-2:' + palette.panel2 + ';',
      '  --panel2:' + palette.panel2 + ';',
      '  --hdr:' + palette.hdr + ';',
      '  --header:' + palette.header + ';',
      '  --subheader:' + palette.subheader + ';',
      '  --head:' + palette.head + ';',
      '  --head-2:' + palette.head2 + ';',
      '  --head2:' + palette.head2 + ';',
      '  --cell:' + palette.cell + ';',
      '  --sticky:' + palette.sticky + ';',
      '  --grid:' + palette.grid + ';',
      '  --line:' + palette.line + ';',
      '  --line-soft:' + palette.lineSoft + ';',
      '  --line-strong:' + palette.lineStrong + ';',
      '  --text:' + palette.text + ';',
      '  --muted:' + palette.muted + ';',
      '  --input:' + palette.input + ';',
      '  --white:' + palette.white + ';',
      '  --btn:' + palette.btn + ';',
      '  --btn2:' + palette.btn2 + ';',
      '  --btn-hover:' + palette.btnHover + ';',
      '  --btn-soft:' + palette.btnSoft + ';',
      '  --focus:' + palette.focus + ';',
      '  --status-bg:' + palette.statusBg + ';',
      '  --status-text:' + palette.statusText + ';',
      '  --shadow:' + palette.shadow + ';',
      '  --row-hover:' + palette.rowHover + ';',
      '  --row-selected:' + palette.rowSelected + ';',
      '  --selected:' + palette.selected + ';',
      '  --selected-border:' + palette.selectedBorder + ';',
      '  --panel-border:' + palette.panelBorder + ';',
      '  --blue:' + palette.blue + ';',
      '  --blue-dark:' + palette.blueDark + ';',
      '  --green:' + palette.green + ';',
      '  --yellow:' + palette.yellow + ';',
      '  --red:' + palette.red + ';',
      '  --danger:' + palette.danger + ';',
      '  --ok:' + palette.ok + ';',
      '  --warn:' + palette.warn + ';',
      '  --success:' + palette.success + ';',
      '  --warning:' + palette.warning + ';',
      '  --bad:' + palette.bad + ';',
      '  --orange:' + palette.orange + ';',
      '  --chip:' + palette.chip + ';',
      '  --pill:' + palette.pill + ';',
      '}',
      'html[data-rf-theme="' + key + '"] body{',
      '  background:' + palette.bodyBackground + ' !important;',
      '  color:var(--text) !important;',
      '}'
    ].join('\n');
  }

  function buildSharedThemeCss() {
    return [
      'html[data-rf-theme] .card,',
      'html[data-rf-theme] .panel,',
      'html[data-rf-theme] .panel2,',
      'html[data-rf-theme] .topbar,',
      'html[data-rf-theme] .toolbar-card,',
      'html[data-rf-theme] .status-row,',
      'html[data-rf-theme] .status-panel,',
      'html[data-rf-theme] .workspace,',
      'html[data-rf-theme] .grid-card,',
      'html[data-rf-theme] .table-shell,',
      'html[data-rf-theme] .table-card,',
      'html[data-rf-theme] .sheet,',
      'html[data-rf-theme] .bucket,',
      'html[data-rf-theme] .status-box,',
      'html[data-rf-theme] .stat,',
      'html[data-rf-theme] .stat-card,',
      'html[data-rf-theme] .count-box,',
      'html[data-rf-theme] .sideCard,',
      'html[data-rf-theme] .table-wrap,',
      'html[data-rf-theme] .sideTableWrap,',
      'html[data-rf-theme] .sumWrap,',
      'html[data-rf-theme] .table-panel,',
      'html[data-rf-theme] .filters,',
      'html[data-rf-theme] .form-panel,',
      'html[data-rf-theme] .modal,',
      'html[data-rf-theme] .modal-box,',
      'html[data-rf-theme] .pm-modal,',
      'html[data-rf-theme] .lockBox,',
      'html[data-rf-theme] .panel-body,',
      'html[data-rf-theme] .header{',
      '  color:var(--text) !important;',
      '  border-color:var(--line-soft) !important;',
      '  box-shadow:var(--shadow) !important;',
      '}',
      'html[data-rf-theme] .card,',
      'html[data-rf-theme] .panel,',
      'html[data-rf-theme] .panel2,',
      'html[data-rf-theme] .workspace,',
      'html[data-rf-theme] .grid-card,',
      'html[data-rf-theme] .table-shell,',
      'html[data-rf-theme] .table-card,',
      'html[data-rf-theme] .sheet,',
      'html[data-rf-theme] .bucket,',
      'html[data-rf-theme] .stat-card,',
      'html[data-rf-theme] .sideCard,',
      'html[data-rf-theme] .table-panel,',
      'html[data-rf-theme] .table-wrap,',
      'html[data-rf-theme] .tablewrap,',
      'html[data-rf-theme] .tableWrap,',
      'html[data-rf-theme] .form-panel,',
      'html[data-rf-theme] .modal-box,',
      'html[data-rf-theme] .pm-modal,',
      'html[data-rf-theme] .lockBox{',
      '  background:var(--panel2) !important;',
      '  backdrop-filter:blur(4px) saturate(108%) !important;',
      '  -webkit-backdrop-filter:blur(4px) saturate(108%) !important;',
      '}',
      'html[data-rf-theme] .card-top,',
      'html[data-rf-theme] .panel-header,',
      'html[data-rf-theme] .bucketHead,',
      'html[data-rf-theme] .modalHead,',
      'html[data-rf-theme] .modal-head,',
      'html[data-rf-theme] .topbar,',
      'html[data-rf-theme] .toolbar-card,',
      'html[data-rf-theme] .grid-toolbar,',
      'html[data-rf-theme] .table-head{',
      '  background:linear-gradient(180deg,var(--hdr),var(--subheader)) !important;',
      '  color:var(--text) !important;',
      '  border-color:var(--line-soft) !important;',
      '}',
      'html[data-rf-theme] input,',
      'html[data-rf-theme] select,',
      'html[data-rf-theme] textarea{',
      '  background:var(--input) !important;',
      '  color:var(--text) !important;',
      '  border-color:var(--line-strong) !important;',
      '}',
      'html[data-rf-theme] input::placeholder,',
      'html[data-rf-theme] textarea::placeholder{',
      '  color:var(--muted) !important;',
      '}',
      'html[data-rf-theme] table{',
      '  color:var(--text) !important;',
      '}',
      'html[data-rf-theme] thead th{',
      '  border-color:var(--grid) !important;',
      '}',
      'html[data-rf-theme] tbody td,',
      'html[data-rf-theme] tfoot td{',
      '  border-color:var(--grid) !important;',
      '}',
      'html[data-rf-theme] .eyebrow,',
      'html[data-rf-theme] .subtitle,',
      'html[data-rf-theme] .meta,',
      'html[data-rf-theme] .hint,',
      'html[data-rf-theme] .field label,',
      'html[data-rf-theme] .status-label,',
      'html[data-rf-theme] .stat-label,',
      'html[data-rf-theme] .chip,',
      'html[data-rf-theme] .pill,',
      'html[data-rf-theme] .badge,',
      'html[data-rf-theme] .meta-pill,',
      'html[data-rf-theme] .theme-label,',
      'html[data-rf-theme] .theme-name{',
      '  color:var(--muted) !important;',
      '}',
      'html[data-rf-theme] h1,',
      'html[data-rf-theme] h2,',
      'html[data-rf-theme] h3,',
      'html[data-rf-theme] .title,',
      'html[data-rf-theme] .panel-title,',
      'html[data-rf-theme] label{',
      '  color:var(--text) !important;',
      '}',
      'html[data-rf-theme] .toggle-pass{',
      '  background:var(--btn-soft) !important;',
      '  color:var(--text) !important;',
      '  border-color:var(--line-strong) !important;',
      '}',
      'html[data-rf-theme] .status-box{',
      '  background:var(--status-bg) !important;',
      '  color:var(--status-text) !important;',
      '}',
      'html[data-rf-theme] .status-box.ok{',
      '  color:#166534 !important;',
      '  background:#f0fdf4 !important;',
      '}',
      'html[data-rf-theme] .status-box.error{',
      '  color:#b42318 !important;',
      '  background:#fff5f5 !important;',
      '}',
      'html[data-rf-theme] .main-btn,',
      'html[data-rf-theme] .theme-btn{',
      '  background:linear-gradient(180deg,var(--btn),var(--btn2)) !important;',
      '  color:#f4f8ff !important;',
      '}',
      'html[data-rf-theme] .theme-swatch{',
      '  border-color:var(--line-strong) !important;',
      '}',
      'html[data-rf-theme] .theme-swatch.active{',
      '  box-shadow:0 0 0 3px rgba(255,255,255,.65), 0 0 0 6px var(--btn) !important;',
      '}',

      'html[data-rf-theme] .tablewrap,',
      'html[data-rf-theme] .tableWrap,',
      'html[data-rf-theme] .summaryWrap,',
      'html[data-rf-theme] .sumWrap{',
      '  background:var(--white) !important;',
      '  border-color:var(--line-soft) !important;',
      '  backdrop-filter:none !important;',
      '  -webkit-backdrop-filter:none !important;',
      '}',
      'html[data-rf-theme] body,',
      'html[data-rf-theme] input,',
      'html[data-rf-theme] select,',
      'html[data-rf-theme] textarea,',
      'html[data-rf-theme] table,',
      'html[data-rf-theme] thead th,',
      'html[data-rf-theme] tbody td,',
      'html[data-rf-theme] tfoot td,',
      'html[data-rf-theme] .cellText,',
      'html[data-rf-theme] .cellInp,',
      'html[data-rf-theme] .cellSel,',
      'html[data-rf-theme] .status,',
      'html[data-rf-theme] .pill,',
      'html[data-rf-theme] .cardTitle{',
      '  text-shadow:none !important;',
      '  text-rendering:optimizeLegibility;',
      '}',
      'html[data-rf-theme] input,',
      'html[data-rf-theme] select,',
      'html[data-rf-theme] textarea,',
      'html[data-rf-theme] .cellInp,',
      'html[data-rf-theme] .cellSel,',
      'html[data-rf-theme] .cellText,',
      'html[data-rf-theme] tbody td,',
      'html[data-rf-theme] .status,',
      'html[data-rf-theme] .pill,',
      'html[data-rf-theme] .subtitle,',
      'html[data-rf-theme] .meta,',
      'html[data-rf-theme] .hint{',
      '  color:var(--text) !important;',
      '}',
      'html[data-rf-theme] input,',
      'html[data-rf-theme] select,',
      'html[data-rf-theme] textarea,',
      'html[data-rf-theme] .cellInp,',
      'html[data-rf-theme] .cellSel{',
      '  font-weight:600 !important;',
      '}',
      'html[data-rf-theme] .status{',
      '  opacity:1 !important;',
      '}',
      /* text clar peste tot: fără umbre/glow pe text (le estompează), randare fină a fonturilor */
      'html[data-rf-theme], html[data-rf-theme] body{',
      '  -webkit-font-smoothing:auto;',
      '  -moz-osx-font-smoothing:auto;',
      '  text-rendering:optimizeLegibility;',
      '  font-kerning:normal;',
      '  -webkit-text-size-adjust:100%;',
      '  text-size-adjust:100%;',
      '}',
      'html[data-rf-theme] body *{',
      '  text-shadow:none !important;',
      /* efectele de sticlă (blur în spate) și will-change scot textul din randarea ClearType pe Windows -> scris mai neclar */
      '  -webkit-backdrop-filter:none !important;',
      '  backdrop-filter:none !important;',
      '  will-change:auto !important;',
      '}',
      'html[data-rf-theme] img{',
      '  image-rendering:auto;',
      '}'
    ].join('\n');
  }

  function ensureThemeStyle() {
    if (document.getElementById('rf-global-theme-style')) return;

    var style = document.createElement('style');
    style.id = 'rf-global-theme-style';
    style.textContent = THEME_ORDER.map(function (key) {
      return buildPaletteCss(key, THEME_PALETTES[key]);
    }).join('\n\n') + '\n\n' + buildSharedThemeCss();

    (document.head || document.documentElement).appendChild(style);
  }

  function getThemePalette(key) {
    return THEME_PALETTES[normalizeThemeKey(key)];
  }

  function applyThemeKey(key) {
    var normalized = normalizeThemeKey(key);
    try { document.documentElement.setAttribute('data-rf-theme', normalized); } catch (_) {}
    try { ensureThemeStyle(); } catch (_) {}
    return normalized;
  }

  function setThemeKey(key) {
    var normalized = applyThemeKey(key);
    try { window.localStorage.setItem(THEME_STORAGE_KEY, normalized); } catch (_) {}
    try {
      window.dispatchEvent(new CustomEvent('rf-theme-change', {
        detail: {
          themeKey: normalized,
          palette: getThemePalette(normalized)
        }
      }));
    } catch (_) {}
    return normalized;
  }

  function getThemeList() {
    return THEME_ORDER.map(function (key) {
      var palette = THEME_PALETTES[key];
      return Object.freeze({
        key: key,
        label: palette.label,
        previewA: palette.previewA,
        previewB: palette.previewB
      });
    });
  }

  function getStoredThemeMode() {
    return 'light';
  }

  function toggleThemeMode() {
    var current = getStoredThemeKey();
    var index = THEME_ORDER.indexOf(current);
    var nextKey = THEME_ORDER[(index + 1) % THEME_ORDER.length] || DEFAULT_THEME_KEY;
    return setThemeKey(nextKey);
  }

  applyThemeKey(getStoredThemeKey());

  window.addEventListener('storage', function (event) {
    if (!event || event.key !== THEME_STORAGE_KEY) return;
    applyThemeKey(normalizeThemeKey(event.newValue));
  });



  /* K.A.D storage guard: cloud-first pentru date mari + protecție token Supabase.
     Scop: localStorage rămâne doar pentru auth/preferințe mici; registrele mari nu mai umplu browserul. */
  (function installKadStorageGuard(){
    if(window.KADStorageGuard && window.KADStorageGuard.installed) return;
    var nativeGet = Storage.prototype.getItem;
    var nativeSet = Storage.prototype.setItem;
    var nativeRemove = Storage.prototype.removeItem;
    var memory = Object.create(null);
    var MARKER_PREFIX = '__KAD_CLOUD_FIRST_MARKER__:';
    var MAX_LOCAL_DATA_CHARS = 180000;
    var AUTH_RE = /(auth-token|supabase\.auth|sb-[a-z0-9]+-auth-token|rf_user_|rf_login_at|rf_cached_role|rf_display_id|ERP_SUPABASE|erp_forja_config|rf_force_stay_on_login|rf_acl_denied_message)/i;
    var USER_PREF_RE = /^(rf_theme_palette|user_theme_palette_v1|user_fav_pages_v1|user_recent_pages_v1|user_index_palette_v1)$/i;
    var CLOUD_FIRST_RE = /^(FORJATE_autosave_year_v2_|FORJATE_backup_year_v2_|INTRARI_OTEL_autosave_year_v2_|DEBITATE_autosave_year_v2_|rf:magnaflux:cache:year:v2:|rf:intrari-otel:cache:year:v2:)|^(kad-planificare-prelucrari-cache-v1|planificare-forja:table-ui:v1)$/i;
    var SAFE_CACHE_RE = /(PDF_CACHE|pdf_cache|base64|_CACHE_|:cache:|cache:v1|cache:index|rf_inventar_otel_master_cache|LOCAL_CACHE|runsByPart|planificare-forja:table-ui|kad-planificare-prelucrari-scroll|rf:magnaflux:ui-state|FORJATE_filters|rf_forjate_zoom|HELPERS_v1|helpers_cache|mrc.*filter|selectedYear|scroll)/i;
    function isQuotaError(err){
      var name = String(err && (err.name || err.code || err.message) || '').toLowerCase();
      return name.indexOf('quota') >= 0 || name.indexOf('exceeded') >= 0 || name.indexOf('ns_error_dom_quota') >= 0;
    }
    function isAuthKey(key){ return AUTH_RE.test(String(key || '')); }
    function isUserPrefKey(key){ return USER_PREF_RE.test(String(key || '')); }
    function isCloudFirstKey(key){ return CLOUD_FIRST_RE.test(String(key || '')); }
    function isSafeCacheKey(key){ return SAFE_CACHE_RE.test(String(key || '')) && !isAuthKey(key) && !isUserPrefKey(key); }
    function markerFor(key){ return MARKER_PREFIX + String(Date.now()) + ':' + String(key || ''); }
    function isMarker(value){ return typeof value === 'string' && value.indexOf(MARKER_PREFIX) === 0; }
    function cleanupSafeCache(maxCount){
      var removed = [];
      try{
        var keys = [];
        for(var i=0;i<localStorage.length;i++){
          var k = nativeGet.call(localStorage, localStorage.key(i));
          var key = localStorage.key(i);
          if(!key || isAuthKey(key) || isUserPrefKey(key)) continue;
          var len = k ? String(k).length : 0;
          if(isSafeCacheKey(key) || len > 700000){ keys.push({ key:key, len:len, safe:isSafeCacheKey(key) }); }
        }
        keys.sort(function(a,b){ return (b.safe-a.safe) || (b.len-a.len); });
        var limit = Number(maxCount || 12);
        for(var j=0;j<keys.length && removed.length<limit;j++){
          if(!keys[j].safe && !isCloudFirstKey(keys[j].key)) continue;
          try{ nativeRemove.call(localStorage, keys[j].key); removed.push(keys[j].key); }catch(_e){}
        }
      }catch(_e){}
      return removed;
    }
    function emergencyCleanupForAuth(maxCount){
      var removed = [];
      try{
        var keys = [];
        for(var i=0;i<localStorage.length;i++){
          var key = localStorage.key(i);
          if(!key || isAuthKey(key) || isUserPrefKey(key)) continue;
          var value = nativeGet.call(localStorage, key);
          var len = value ? String(value).length : 0;
          var isKadData = isSafeCacheKey(key) || isCloudFirstKey(key) || /^RF_|^KAD_|^FORJATE_|^DEBITATE_|^INTRARI_|^PLANIFICARE_|^operator-|^kad-|^rf:/i.test(key) || len > 50000;
          if(isKadData) keys.push({ key:key, len:len, safe:isSafeCacheKey(key) || isCloudFirstKey(key) });
        }
        keys.sort(function(a,b){ return (Number(b.safe)-Number(a.safe)) || (b.len-a.len); });
        var limit = Number(maxCount || 80);
        for(var j=0;j<keys.length && removed.length<limit;j++){
          try{ nativeRemove.call(localStorage, keys[j].key); removed.push(keys[j].key); }catch(_e){}
        }
      }catch(_e){}
      return removed;
    }
    function ensureSpaceForAuth(){
      cleanupSafeCache(80);
      emergencyCleanupForAuth(40);
    }
    function guardedGetItem(key){
      key = String(key || '');
      if(Object.prototype.hasOwnProperty.call(memory, key)) return memory[key];
      var value = nativeGet.call(this, key);
      if(isMarker(value)) return null;
      return value;
    }
    function guardedSetItem(key, value){
      key = String(key || '');
      value = String(value == null ? '' : value);
      var bigCloudData = isCloudFirstKey(key) && value.length > MAX_LOCAL_DATA_CHARS;
      if(bigCloudData){
        memory[key] = value;
        try{ nativeSet.call(this, key, markerFor(key)); }catch(err){ if(isQuotaError(err)){ cleanupSafeCache(18); try{ nativeSet.call(this, key, markerFor(key)); }catch(_e){} } }
        return;
      }
      if(isAuthKey(key)) ensureSpaceForAuth();
      try{ nativeSet.call(this, key, value); return; }
      catch(err){
        if(!isQuotaError(err)) throw err;
        cleanupSafeCache(18);
        try{ nativeSet.call(this, key, value); return; }
        catch(err2){
          if(isCloudFirstKey(key)){
            memory[key] = value;
            try{ nativeSet.call(this, key, markerFor(key)); }catch(_e){}
            return;
          }
          throw err2;
        }
      }
    }
    function guardedRemoveItem(key){
      key = String(key || '');
      try{ delete memory[key]; }catch(_e){}
      return nativeRemove.call(this, key);
    }
    try{
      if(!Storage.prototype.__kadStorageGuardPatched){
        Storage.prototype.getItem = guardedGetItem;
        Storage.prototype.setItem = guardedSetItem;
        Storage.prototype.removeItem = guardedRemoveItem;
        Object.defineProperty(Storage.prototype, '__kadStorageGuardPatched', { value:true, configurable:false });
      }
    }catch(_e){}
    function authStorage(){
      return {
        getItem:function(key){ try{ return guardedGetItem.call(localStorage, key); }catch(_e){ try{return sessionStorage.getItem(key);}catch(_e2){return null;} } },
        setItem:function(key,value){
          var text = String(value == null ? '' : value);
          try{ ensureSpaceForAuth(); guardedSetItem.call(localStorage, key, text); return; }
          catch(_e){
            try{ emergencyCleanupForAuth(120); guardedSetItem.call(localStorage, key, text); return; }
            catch(_e2){
              try{ sessionStorage.setItem(key, text); }catch(_e3){}
            }
          }
        },
        removeItem:function(key){ try{ guardedRemoveItem.call(localStorage, key); }catch(_e){} try{ sessionStorage.removeItem(key); }catch(_e2){} }
      };
    }
    window.KADStorageGuard = {
      installed:true,
      authStorage: authStorage(),
      cleanupSafeCache: cleanupSafeCache,
      emergencyCleanupForAuth: emergencyCleanupForAuth,
      ensureSpaceForAuth: ensureSpaceForAuth,
      isCloudFirstKey: isCloudFirstKey
    };
    try{ ensureSpaceForAuth(); }catch(_e){}
  })();

  function getAuthOptions(extra) {
    var opts = Object.assign({ persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }, extra || {});
    if(!opts.storage && window.KADStorageGuard && window.KADStorageGuard.authStorage){
      opts.storage = window.KADStorageGuard.authStorage;
    }
    return opts;
  }

  function createRfSupabaseClient(options) {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('Supabase library is not loaded.');
    }
    var authOptions = getAuthOptions(options && options.auth);
    var singleton = window.__RF_SUPABASE_SINGLETON__;
    var canReuse = singleton && singleton.client && singleton.url === CONFIG.SUPABASE_URL && singleton.key === CONFIG.SUPABASE_ANON_KEY;
    var wantsDefaultAuth = (!options || !options.auth || JSON.stringify(authOptions) === JSON.stringify(getAuthOptions()));
    if (canReuse && wantsDefaultAuth) {
      return singleton.client;
    }
    var client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
      auth: authOptions
    });
    if (wantsDefaultAuth) {
      window.__RF_SUPABASE_SINGLETON__ = {
        url: CONFIG.SUPABASE_URL,
        key: CONFIG.SUPABASE_ANON_KEY,
        client: client
      };
    }
    return client;
  }

  function safeLower(value) {
    return String(value || '').trim().toLowerCase();
  }

  function normalizeRole(value) {
    var role = safeLower(value);
    return role || 'viewer';
  }

  function normalizeHref(value) {
    return String(value || '').split('#')[0].split('?')[0];
  }

  function pageKeyToHref(pageKey) {
    var key = String(pageKey || '').trim();
    if (!key) return '';
    if (key === 'index') return 'index.html';
    if (key === 'login') return 'login.html';
    return key + '.html';
  }

  function inferPageKey(pathname) {
    var path = String(pathname || window.location.pathname || '');
    var file = path.split('/').pop() || 'index.html';
    file = normalizeHref(file);
    if (!file || file === 'index' || file === 'index.html') return 'index';
    if (file === 'login' || file === 'login.html') return 'login';
    if (!/\.html$/i.test(file)) return file.replace(/\.html$/i, '');
    return file.replace(/\.html$/i, '');
  }

  var INITIAL_PAGE_KEY = inferPageKey(window.location.pathname);
  var AUTH_UTILITY_PAGE_KEYS = ['index', 'login', 'access-gate', 'mfa-setup', 'mfa-verify', 'forja-ctc-pin', 'operator-debitare-pin'];
  function isAuthUtilityPage(pageKey) {
    return AUTH_UTILITY_PAGE_KEYS.indexOf(String(pageKey || '').trim().toLowerCase()) !== -1;
  }

  function ensureAclPendingStyle() {
    if (document.getElementById('rf-acl-pending-style')) return;
    var style = document.createElement('style');
    style.id = 'rf-acl-pending-style';
    style.textContent = [
      'html.rf-acl-pending body{visibility:hidden !important;}',
      'html.rf-acl-denied body{visibility:visible !important;}',
      'html.rf-acl-pending::before,html[data-rf-prehide="1"]::before,body.acl-loading::before{content:"K.A.D  ·  Se încarcă pagina…";position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;visibility:visible!important;background:#d9e8f5;color:#163a5b;font:600 20px/1.5 system-ui,sans-serif;pointer-events:all;}',
      'html.rf-acl-pending::after,html[data-rf-prehide="1"]::after,body.acl-loading::after{content:"";position:fixed;top:calc(50% + 42px);left:calc(50% - 80px);width:160px;height:4px;border-radius:4px;z-index:2147483647;visibility:visible!important;background:linear-gradient(90deg,#163a5b 35%,#afc8dd 35%);}'
    ].join('');
    (document.head || document.documentElement).appendChild(style);
  }

  function setAclPendingState(enabled) {
    try {
      ensureAclPendingStyle();
      if (!document.documentElement) return;
      if (enabled) document.documentElement.classList.add('rf-acl-pending');
      else document.documentElement.classList.remove('rf-acl-pending');
    } catch (_) {}
  }

  function renderAccessDeniedPage(pageKey, message) {
    function mount() {
      try {
        document.documentElement.classList.remove('rf-acl-pending');
        document.documentElement.classList.add('rf-acl-denied');
        if (!document.body) return false;
        var pageName = PAGE_MAP[String(pageKey || '').trim()] || String(pageKey || '').trim() || 'această pagină';
        var safeMessage = String(message || 'Nu ai acces în această pagină.');
        var outer = document.createElement('div');
        outer.setAttribute('style', 'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#c8def0;font-family:Arial,Helvetica,sans-serif;color:#0d2240;');
        var card = document.createElement('div');
        card.setAttribute('style', 'width:min(640px,100%);background:#d7e6f4;border:2px solid #1b1b1b;border-radius:18px;padding:28px;box-shadow:0 1px 0 rgba(0,0,0,.06);text-align:center;');
        var title = document.createElement('div');
        title.setAttribute('style', 'font-size:32px;font-weight:800;line-height:1.1;margin:0 0 12px;');
        title.textContent = 'Acces restricționat';
        var page = document.createElement('div');
        page.setAttribute('style', 'font-size:18px;font-weight:700;margin:0 0 10px;');
        page.textContent = pageName;
        var msg = document.createElement('div');
        msg.setAttribute('style', 'font-size:16px;line-height:1.5;margin:0 0 22px;');
        msg.textContent = safeMessage;
        var actions = document.createElement('div');
        actions.setAttribute('style', 'display:flex;gap:12px;justify-content:center;flex-wrap:wrap;');
        var switchUser = document.createElement('a');
        switchUser.href = 'login.html';
        switchUser.setAttribute('style', 'text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border:2px solid #1b1b1b;border-radius:12px;background:#fff;color:#0d2240;font-weight:700;');
        switchUser.textContent = 'Schimbă utilizatorul';
        actions.appendChild(switchUser);
        card.appendChild(title);
        card.appendChild(page);
        card.appendChild(msg);
        card.appendChild(actions);
        outer.appendChild(card);
        document.body.replaceChildren(outer);
        return true;
      } catch (_) {
        return false;
      }
    }
    if (!mount()) {
      document.addEventListener('DOMContentLoaded', function once() {
        document.removeEventListener('DOMContentLoaded', once);
        mount();
      });
    }
  }

  if (INITIAL_PAGE_KEY && !isAuthUtilityPage(INITIAL_PAGE_KEY)) {
    setAclPendingState(true);
  }

  async function resolveRole(client, user) {
    var email = safeLower(user && user.email);
    if (!client || !user || !user.id) {
      return { role: 'viewer', source: 'fallback viewer' };
    }

    try {
      var a = await client.from('profiles').select('role').eq('user_id', user.id).maybeSingle();
      if (!a.error && a.data && a.data.role) return { role: normalizeRole(a.data.role), source: 'profiles.user_id' };
    } catch (_) {}

    try {
      var b = await client.from('profiles').select('role').eq('id', user.id).maybeSingle();
      if (!b.error && b.data && b.data.role) return { role: normalizeRole(b.data.role), source: 'profiles.id' };
    } catch (_) {}

    if (email) {
      try {
        var c = await client.from('rf_acl').select('role').eq('email', email).maybeSingle();
        if (!c.error && c.data && c.data.role) return { role: normalizeRole(c.data.role), source: 'rf_acl' };
      } catch (_) {}
    }

    return { role: 'viewer', source: 'fallback viewer' };
  }

  function normalizeAclEmail(value) {
    return safeLower(value);
  }

  function normalizeAclPageKey(value) {
    var key = String(value || '').trim();
    if (!key) return '';
    key = normalizeHref(key);
    key = key.split('/').pop() || key;
    key = key.replace(/\.html$/i, '');
    if (key === 'index') return 'index';
    if (key === 'login') return 'login';
    return key;
  }

  function buildPermissionEntry(row) {
    return {
      can_view: row && row.can_view === true,
      can_add: row && row.can_add === true,
      can_edit: row && row.can_edit === true,
      can_delete: row && row.can_delete === true,
      can_export: row && row.can_export === true,
      can_import: row && row.can_import === true
    };
  }


function buildControlPermissionEntry(row) {
  return {
    control_key: String(row && row.control_key || '').trim(),
    control_label: String(row && (row.control_label || row.control_key) || '').trim(),
    control_type: String(row && row.control_type || 'action').trim() || 'action',
    can_view: row && (row.can_view === true || row.is_visible === true),
    can_use: row && (row.can_use === true || row.is_enabled === true),
    can_edit: row && (row.can_edit === true || row.is_editable === true)
  };
}

function mergeControlAccess(base, incoming) {
  var result = Object.assign({}, base || {});
  var next = incoming && typeof incoming === 'object' ? incoming : {};
  ['can_view','can_use','can_edit'].forEach(function (key) {
    if (Object.prototype.hasOwnProperty.call(next, key)) {
      result[key] = next[key] === true;
    }
  });
  if (next.control_label) result.control_label = next.control_label;
  if (next.control_type) result.control_type = next.control_type;
  return result;
}

function defaultControlAccessFromPagePermissions(pagePermissions, controlKey) {
  var perms = pagePermissions && typeof pagePermissions === 'object' ? pagePermissions : defaultPageAccessFromRole('viewer', '');
  var key = String(controlKey || '').trim();
  var base = { can_view: perms.can_view === true, can_use: perms.can_view === true, can_edit: perms.can_edit === true };
  if (!key) return base;
  if (key === 'rows.add' || key === 'modal.open' || key === 'pdf.upload' || key === 'masterdata.edit' || key === 'permissions.save' || key === 'controls.save') {
    return { can_view: perms.can_add === true || perms.can_edit === true, can_use: perms.can_add === true || perms.can_edit === true, can_edit: false };
  }
  if (key === 'rows.edit' || key.indexOf('field.') === 0 || key.indexOf('pdf.revision.') === 0) {
    return { can_view: perms.can_view === true, can_use: perms.can_edit === true, can_edit: perms.can_edit === true };
  }
  if (key === 'rows.delete' || key === 'pdf.delete') {
    return { can_view: perms.can_delete === true, can_use: perms.can_delete === true, can_edit: false };
  }
  if (key === 'data.export' || key === 'pdf.download') {
    return { can_view: perms.can_export === true || perms.can_view === true, can_use: perms.can_export === true || perms.can_view === true, can_edit: false };
  }
  if (key === 'data.import') {
    return { can_view: perms.can_import === true, can_use: perms.can_import === true, can_edit: false };
  }
  if (key === 'rows.filter' || key === 'cloud.refresh' || key === 'pdf.open' || key === 'problems.link' || key === 'dashboard.palette' || key === 'dashboard.refresh' || key === 'users.manage' || key.indexOf('nav.') === 0) {
    return { can_view: perms.can_view === true, can_use: perms.can_view === true, can_edit: false };
  }
  if (key === 'cloud.save') {
    return { can_view: perms.can_add === true || perms.can_edit === true, can_use: perms.can_add === true || perms.can_edit === true, can_edit: false };
  }
  return base;
}


var __rfAclControlCaches = window.__RF_ACL_CONTROL_CACHES__ || (window.__RF_ACL_CONTROL_CACHES__ = {
  userControlMaps: new Map(),
  roleFieldMaps: new Map(),
  ttlMs: 90 * 1000
});

function __rfAclCacheKey(parts) {
  return (Array.isArray(parts) ? parts : []).map(function (part) {
    return String(part == null ? '' : part).trim().toLowerCase();
  }).join('::');
}

function __rfAclCacheGet(bucket, key) {
  try {
    var item = bucket && bucket.get ? bucket.get(key) : null;
    if (!item) return { hit:false, value:null };
    if (item.expiresAt && item.expiresAt < Date.now()) {
      bucket.delete(key);
      return { hit:false, value:null };
    }
    return { hit:true, value:item.value };
  } catch (_) {
    return { hit:false, value:null };
  }
}

function __rfAclCacheSet(bucket, key, value, ttlMs) {
  try {
    if (bucket && bucket.set) bucket.set(key, { value:value, expiresAt:Date.now() + Number(ttlMs || __rfAclControlCaches.ttlMs || 90000) });
  } catch (_) {}
  return value;
}

async function loadUserControlPermissionMap(client, user, pageKey) {
  if (!client || !user) return null;
  var email = normalizeAclEmail(user.email);
  var userId = user && user.id ? String(user.id).trim() : '';
  if (!email && !userId) return null;

  var cacheKey = __rfAclCacheKey(['user_control_permissions', userId, email, pageKey || '*']);
  var cached = __rfAclCacheGet(__rfAclControlCaches.userControlMaps, cacheKey);
  if (cached.hit) return await cached.value;

  var pending = (async function () {
    var map = new Map();

    function appendRows(rows) {
      (Array.isArray(rows) ? rows : []).forEach(function (row) {
        var pg = String(row && row.page_key || '').trim();
        var ck = String(row && row.control_key || '').trim();
        if (!pg || !ck) return;
        map.set(pg + '::' + ck, buildControlPermissionEntry(row));
      });
    }

    var queryColumns = 'page_key,control_key,control_label,control_type,can_view,can_use,can_edit,is_visible,is_enabled,is_editable';
    if (userId) {
      try {
        var byUserId = client.from('user_control_permissions').select(queryColumns).eq('user_id', userId);
        if (pageKey) byUserId = byUserId.eq('page_key', pageKey);
        byUserId = await byUserId;
        if (!byUserId.error) appendRows(byUserId.data);
      } catch (_) {}
    }
    if (email) {
      try {
        var byEmail = client.from('user_control_permissions').select(queryColumns).ilike('email', email);
        if (pageKey) byEmail = byEmail.eq('page_key', pageKey);
        byEmail = await byEmail;
        if (!byEmail.error) appendRows(byEmail.data);
      } catch (_) {}
    }

    return map.size ? map : null;
  })();

  __rfAclCacheSet(__rfAclControlCaches.userControlMaps, cacheKey, pending, __rfAclControlCaches.ttlMs);
  return await pending;
}

async function loadRoleFieldPermissionMap(client, role, pageKey) {
  if (!client) return null;
  var cleanRole = normalizeRole(role);
  var cacheKey = __rfAclCacheKey(['field_permissions', cleanRole, pageKey || '*']);
  var cached = __rfAclCacheGet(__rfAclControlCaches.roleFieldMaps, cacheKey);
  if (cached.hit) return await cached.value;

  var pending = (async function () {
    try {
      var query = client.from('field_permissions').select('page_key,field_key,can_edit').eq('role', cleanRole);
      if (pageKey) query = query.eq('page_key', pageKey);
      var res = await query;
      if (res.error || !Array.isArray(res.data)) return null;
      var map = new Map();
      res.data.forEach(function (row) {
        var pg = String(row && row.page_key || '').trim();
        var ck = String(row && row.field_key || '').trim();
        if (!pg || !ck) return;
        map.set(pg + '::' + ck, { can_view:true, can_use: row.can_edit === true, can_edit: row.can_edit === true, control_key: ck, control_type:'field', control_label: ck });
      });
      return map.size ? map : null;
    } catch (_) {
      return null;
    }
  })();

  __rfAclCacheSet(__rfAclControlCaches.roleFieldMaps, cacheKey, pending, __rfAclControlCaches.ttlMs);
  return await pending;
}

async function resolveControlAccess(pageKey, controlKey, options) {
  var key = String(pageKey || '').trim();
  var cKey = String(controlKey || '').trim();
  var client = options && options.client ? options.client : createRfSupabaseClient();
  var pageAccess = options && options.pageAccess ? options.pageAccess : await resolvePageAccess(key, options);
  var user = options && options.user ? options.user : null;
  if (!user && client) {
    try {
      var sessionRes = await client.auth.getSession();
      user = sessionRes && sessionRes.data && sessionRes.data.session ? sessionRes.data.session.user : null;
    } catch (_) { user = null; }
  }
  var base = defaultControlAccessFromPagePermissions(pageAccess && pageAccess.permissions, cKey);
  var role = normalizeRole(pageAccess && pageAccess.role || 'viewer');
  var merged = Object.assign({ control_key:cKey, control_label:cKey, control_type:'action' }, base);
  var source = 'page permissions';
  if (role !== 'admin' && client && user) {
    var controlMaps = await Promise.all([
      loadUserControlPermissionMap(client, user, key),
      loadRoleFieldPermissionMap(client, role, key)
    ]);
    var userMap = controlMaps[0];
    var roleFieldMap = controlMaps[1];
    var fullKey = key + '::' + cKey;
    if (roleFieldMap && roleFieldMap.has(fullKey)) {
      merged = mergeControlAccess(merged, roleFieldMap.get(fullKey));
      source = 'role field permissions';
    }
    if (userMap && userMap.has(fullKey)) {
      merged = mergeControlAccess(merged, userMap.get(fullKey));
      source = 'user control permissions';
    }
  } else if (role === 'admin') {
    merged = { control_key:cKey, control_label:cKey, control_type:'action', can_view:true, can_use:true, can_edit:true };
    source = 'admin';
  }
  merged.allowed = merged.can_view === true;
  return merged;
}

async function canUseControl(pageKey, controlKey, options) {
  var res = await resolveControlAccess(pageKey, controlKey, options);
  return { allowed: res.can_use === true && res.can_view === true, visible: res.can_view === true, editable: res.can_edit === true, source: res.source || '' };
}

async function applyDomPermissions(pageKey, root, options) {
  var pageAccess = options && options.pageAccess ? options.pageAccess : await resolvePageAccess(pageKey, options);
  var scope = root && root.querySelectorAll ? root : document;
  var nodes = scope.querySelectorAll('[data-rf-permission],[data-rf-control],[data-rf-field]');
  for (var i = 0; i < nodes.length; i += 1) {
    var el = nodes[i];
    var permKey = String(el.getAttribute('data-rf-permission') || '').trim();
    if (permKey) {
      var allowByPage = pageAccess && pageAccess.permissions ? pageAccess.permissions[permKey] === true : false;
      if (!allowByPage) {
        el.style.display = 'none';
        el.setAttribute('aria-hidden', 'true');
        if ('disabled' in el) el.disabled = true;
        continue;
      }
    }
    var controlKey = String(el.getAttribute('data-rf-control') || el.getAttribute('data-rf-field') || '').trim();
    if (!controlKey) continue;
    var controlAccess = await resolveControlAccess(pageKey, controlKey, Object.assign({}, options || {}, { pageAccess: pageAccess }));
    if (controlAccess.can_view !== true) {
      el.style.display = 'none';
      el.setAttribute('aria-hidden', 'true');
    } else if (('disabled' in el) && (controlAccess.can_use !== true || (el.matches('input,select,textarea') && controlAccess.can_edit !== true))) {
      el.disabled = true;
    }
    if (el.matches('input,select,textarea') && controlAccess.can_edit !== true) {
      el.setAttribute('readonly', 'readonly');
    }
  }
  return pageAccess;
}

  // Share only active reads; completed permissions are never cached here.
  var pendingUserPermissionReads = new WeakMap();
  async function loadUserPermissionMap(client, user) {
    if (!client || !user) return null;
    var key = JSON.stringify([String(user.id || ''), normalizeAclEmail(user.email)]);
    var pending = pendingUserPermissionReads.get(client);
    if (!pending) {
      pending = new Map();
      pendingUserPermissionReads.set(client, pending);
    }
    if (pending.has(key)) return pending.get(key);
    var read = loadUserPermissionMapUnshared(client, user).finally(function () {
      if (pending.get(key) === read) pending.delete(key);
    });
    pending.set(key, read);
    return read;
  }

  async function loadUserPermissionMapUnshared(client, user) {
    if (!client || !user) return null;
    var email = normalizeAclEmail(user.email);
    var userId = user && user.id ? String(user.id).trim() : '';
    if (!email && !userId) return null;

    function appendRows(map, rows) {
      (Array.isArray(rows) ? rows : []).forEach(function (row) {
        var key = normalizeAclPageKey(row && row.page_key);
        if (!key) return;
        map.set(key, buildPermissionEntry(row));
      });
    }

    var map = new Map();

    if (userId) {
      try {
        var byUserId = await client.from('user_page_permissions')
          .select('page_key,can_view,can_add,can_edit,can_delete,can_export,can_import')
          .eq('user_id', userId);
        if (!byUserId.error) appendRows(map, byUserId.data);
      } catch (_) {}
    }

    if (email) {
      try {
        var byEmail = await client.from('user_page_permissions')
          .select('page_key,can_view,can_add,can_edit,can_delete,can_export,can_import')
          .ilike('email', email);
        if (!byEmail.error) appendRows(map, byEmail.data);
      } catch (_) {}
    }

    return map.size ? map : null;
  }

  async function loadPagePermissionMap(client, role) {
    if (!client) return null;
    try {
      var res = await client.from('page_permissions')
        .select('page_key,can_view,can_add,can_edit,can_delete')
        .eq('role', normalizeRole(role));
      if (res.error || !Array.isArray(res.data)) return null;
      var map = new Map();
      res.data.forEach(function (row) {
        var key = normalizeAclPageKey(row.page_key);
        if (!key) return;
        map.set(key, buildPermissionEntry(row));
      });
      return map;
    } catch (_) {
      return null;
    }
  }

  async function readDashboardAclMirror(client) {
    if (!client) return null;
    function pickBest(rows, field) {
      var list = Array.isArray(rows) ? rows.slice() : [];
      list.sort(function (a, b) {
        return String(b && b.updated_at || '').localeCompare(String(a && a.updated_at || ''));
      });
      for (var i = 0; i < list.length; i += 1) {
        var value = list[i] && list[i][field];
        if (value && typeof value === 'object') return value;
      }
      return null;
    }
    try {
      var rows = await client.from('rf_documents').select('content,data,updated_at').eq('doc_key', 'dashboard_acl_v1').order('updated_at', { ascending:false }).limit(50);
      if (!rows.error && Array.isArray(rows.data) && rows.data.length) {
        return pickBest(rows.data, 'content') || pickBest(rows.data, 'data');
      }
    } catch (_) {}
    return null;
  }

  function mirrorHasAnyUserAcl(mirror) {
    if (!mirror || typeof mirror !== 'object') return false;
    var roots = ['user_permissions', 'user_grants'];
    for (var i = 0; i < roots.length; i += 1) {
      var root = mirror[roots[i]];
      if (!root || typeof root !== 'object') continue;
      var emails = Object.keys(root);
      for (var j = 0; j < emails.length; j += 1) {
        var emailKey = emails[j];
        var entry = root[emailKey];
        if (entry && typeof entry === 'object' && Object.keys(entry).length) {
          return true;
        }
      }
    }
    return false;
  }

  function mirrorHasUserAclForEmail(mirror, email) {
    if (!mirror || typeof mirror !== 'object' || !email) return false;
    var normalized = normalizeAclEmail(email);
    if (!normalized) return false;
    var userPermissionsRoot = mirror.user_permissions && typeof mirror.user_permissions === 'object' ? mirror.user_permissions : null;
    var userGrantsRoot = mirror.user_grants && typeof mirror.user_grants === 'object' ? mirror.user_grants : null;
    var userPermissions = userPermissionsRoot && userPermissionsRoot[normalized] && typeof userPermissionsRoot[normalized] === 'object' ? userPermissionsRoot[normalized] : null;
    var userGrants = userGrantsRoot && userGrantsRoot[normalized] && typeof userGrantsRoot[normalized] === 'object' ? userGrantsRoot[normalized] : null;
    return !!((userPermissions && Object.keys(userPermissions).length) || (userGrants && Object.keys(userGrants).length));
  }

  function permissionValueToEntry(value) {
    if (value && typeof value === 'object') {
      return buildPermissionEntry(value);
    }
    return {
      can_view: value === true,
      can_add: false,
      can_edit: false,
      can_delete: false,
      can_export: false,
      can_import: false
    };
  }

  function defaultPageAccessFromRole(role, pageKey) {
    var cleanRole = normalizeRole(role);
    var isLogin = String(pageKey || '').trim() === 'login';
    if (cleanRole === 'admin') {
      return { can_view:true, can_add:true, can_edit:true, can_delete:true, can_export:true, can_import:true };
    }
    if (cleanRole === 'editor') {
      return { can_view:true, can_add:!isLogin, can_edit:!isLogin, can_delete:false, can_export:true, can_import:!isLogin };
    }
    if (cleanRole === 'operator') {
      return { can_view:true, can_add:!isLogin, can_edit:false, can_delete:false, can_export:true, can_import:false };
    }
    return { can_view:true, can_add:false, can_edit:false, can_delete:false, can_export:false, can_import:false };
  }

  function collectAclDecisions(opts) {
    var decisions = [];
    var pageKey = normalizeAclPageKey(opts.pageKey);
    var href = normalizeHref(opts.href);
    var role = normalizeRole(opts.role);
    var email = normalizeAclEmail(opts.email);
    var userMap = opts.userPermissionMap instanceof Map ? opts.userPermissionMap : null;
    var roleMap = opts.permissionMap instanceof Map ? opts.permissionMap : null;
    var mirror = opts.mirror && typeof opts.mirror === 'object' ? opts.mirror : null;

    if (userMap && pageKey && userMap.has(pageKey)) {
      decisions.push(userMap.get(pageKey));
    }

    if (mirror) {
      var userPermissionsRoot = mirror.user_permissions && typeof mirror.user_permissions === 'object' ? mirror.user_permissions : null;
      var userPermissions = userPermissionsRoot && email && userPermissionsRoot[email] && typeof userPermissionsRoot[email] === 'object' ? userPermissionsRoot[email] : null;
      if (userPermissions && pageKey && Object.prototype.hasOwnProperty.call(userPermissions, pageKey)) {
        decisions.push(permissionValueToEntry(userPermissions[pageKey]));
      }

      var userGrantsRoot = mirror.user_grants && typeof mirror.user_grants === 'object' ? mirror.user_grants : null;
      var userGrants = userGrantsRoot && email && userGrantsRoot[email] && typeof userGrantsRoot[email] === 'object' ? userGrantsRoot[email] : null;
      if (userGrants) {
        if (pageKey && Object.prototype.hasOwnProperty.call(userGrants, pageKey)) {
          decisions.push(permissionValueToEntry(userGrants[pageKey]));
        }
        if (href && Object.prototype.hasOwnProperty.call(userGrants, href)) {
          decisions.push(permissionValueToEntry(userGrants[href]));
        }
      }
    }

    if (roleMap && pageKey && roleMap.has(pageKey)) {
      decisions.push(roleMap.get(pageKey));
    }

    if (mirror) {
      var pagePermissions = mirror.page_permissions && typeof mirror.page_permissions === 'object' ? mirror.page_permissions : null;
      var rolePermissions = pagePermissions && pagePermissions[role] && typeof pagePermissions[role] === 'object' ? pagePermissions[role] : null;
      if (rolePermissions && pageKey && Object.prototype.hasOwnProperty.call(rolePermissions, pageKey)) {
        decisions.push(permissionValueToEntry(rolePermissions[pageKey]));
      }

      var grants = mirror.grants && typeof mirror.grants === 'object' ? mirror.grants : null;
      var roleGrants = grants && grants[role] && typeof grants[role] === 'object' ? grants[role] : null;
      if (roleGrants) {
        if (pageKey && Object.prototype.hasOwnProperty.call(roleGrants, pageKey)) {
          decisions.push(permissionValueToEntry(roleGrants[pageKey]));
        }
        if (href && Object.prototype.hasOwnProperty.call(roleGrants, href)) {
          decisions.push(permissionValueToEntry(roleGrants[href]));
        }
      }
    }

    return decisions;
  }

  function mergePermissions(base, incoming) {
    var result = Object.assign({}, base || {});
    var next = incoming && typeof incoming === 'object' ? incoming : {};
    ['can_view','can_add','can_edit','can_delete','can_export','can_import'].forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(next, key)) {
        result[key] = next[key] === true;
      }
    });
    return result;
  }



  async function loadUserAccountStatus(client, user) {
    if (!client || !user) return null;
    var email = normalizeAclEmail(user.email);
    var userId = user && user.id ? String(user.id).trim() : '';
    function normalizeRow(row) {
      if (!row || typeof row !== 'object') return null;
      return {
        is_active: row.is_active !== false,
        is_banned: row.is_banned === true,
        note: String(row.note || '').trim(),
        email: normalizeAclEmail(row.email || email),
        user_id: String(row.user_id || userId || '').trim()
      };
    }
    try {
      if (userId) {
        var byUserId = await client.from('user_account_access').select('user_id,email,is_active,is_banned,note').eq('user_id', userId).maybeSingle();
        if (!byUserId.error && byUserId.data) return normalizeRow(byUserId.data);
      }
    } catch (_) {}
    try {
      if (email) {
        var byEmail = await client.from('user_account_access').select('user_id,email,is_active,is_banned,note').ilike('email', email).maybeSingle();
        if (!byEmail.error && byEmail.data) return normalizeRow(byEmail.data);
      }
    } catch (_) {}
    return null;
  }

  async function resolvePageAccess(pageKey, options) {
    var key = normalizeAclPageKey(pageKey);
    var href = pageKeyToHref(key);
    var client = options && options.client ? options.client : createRfSupabaseClient();
    var user = options && options.user ? options.user : null;

    if (key === 'login') {
      return { allowed:true, role:'viewer', source:'login open', permissions:defaultPageAccessFromRole('viewer', key) };
    }

    if (!user) {
      try {
        var sessionRes = await client.auth.getSession();
        user = sessionRes && sessionRes.data && sessionRes.data.session ? sessionRes.data.session.user : null;
      } catch (_) {
        user = null;
      }
    }

    if (!user) {
      if (key === 'index') {
        return { allowed:true, role:'viewer', source:'guest index', permissions:{ can_view:true, can_add:false, can_edit:false, can_delete:false, can_export:false, can_import:false } };
      }
      return { allowed:false, role:'viewer', source:'no session', message:'Autentifică-te pentru a intra în această foaie.', permissions:{ can_view:false, can_add:false, can_edit:false, can_delete:false, can_export:false, can_import:false } };
    }

    var identityChecks = await Promise.all([
      resolveRole(client, user),
      loadUserAccountStatus(client, user)
    ]);
    var resolved = identityChecks[0];
    var role = normalizeRole((options && options.role) || resolved.role);
    var accountStatus = identityChecks[1];
    if (accountStatus && (accountStatus.is_banned === true || accountStatus.is_active === false)) {
      return {
        allowed:false,
        role:role,
        source:'account blocked',
        message: accountStatus.note || 'Cont blocat.',
        permissions:{ can_view:false, can_add:false, can_edit:false, can_delete:false, can_export:false, can_import:false },
        email: normalizeAclEmail(user.email),
        accountStatus: accountStatus
      };
    }

    if (role === 'admin') {
      return { allowed:true, role:role, source:'admin', permissions:defaultPageAccessFromRole(role, key), email: normalizeAclEmail(user.email), accountStatus: accountStatus };
    }

    var email = normalizeAclEmail(user.email);
    var userPermissionMap = await loadUserPermissionMap(client, user);
    var hasUserAcl = !!(userPermissionMap && userPermissionMap.size);

    if (key === 'index') {
      return {
        allowed:true,
        role:role,
        source: hasUserAcl ? 'user acl strict index' : 'index by role',
        permissions: { can_view:true, can_add:false, can_edit:false, can_delete:false, can_export:false, can_import:false },
        email: email,
        accountStatus: accountStatus,
        strictUserAcl: hasUserAcl
      };
    }

    if (hasUserAcl) {
      var userPerm = userPermissionMap.get(key) || { can_view:false, can_add:false, can_edit:false, can_delete:false, can_export:false, can_import:false };
      return {
        allowed: userPerm.can_view === true,
        role: role,
        source: 'user acl strict',
        message: userPerm.can_view === true ? '' : 'Nu ai acces în această foaie. Cere acces de la admin.',
        permissions: buildPermissionEntry(userPerm),
        email: email,
        accountStatus: accountStatus,
        strictUserAcl: true
      };
    }

    var roleChecks = await Promise.all([
      loadPagePermissionMap(client, role),
      readDashboardAclMirror(client)
    ]);
    var permissionMap = roleChecks[0];
    var mirror = roleChecks[1];
    var roleDecisions = collectAclDecisions({ pageKey:key, href:href, role:role, email:email, userPermissionMap:null, permissionMap:permissionMap, mirror:mirror });

    var rolePermissions = defaultPageAccessFromRole(role, key);
    var roleExplicitTrue = false;
    var roleExplicitFalse = false;
    roleDecisions.forEach(function (entry) {
      var permissionEntry = permissionValueToEntry(entry);
      rolePermissions = mergePermissions(rolePermissions, permissionEntry);
      if (permissionEntry.can_view === true) roleExplicitTrue = true;
      if (permissionEntry.can_view === false) roleExplicitFalse = true;
    });

    var allowed = rolePermissions.can_view !== false;
    if (roleExplicitFalse) allowed = false;
    else if (roleExplicitTrue) allowed = true;

    return {
      allowed: allowed,
      role: role,
      source: roleExplicitFalse ? 'role acl explicit false' : (roleExplicitTrue ? 'role acl explicit true' : 'role fallback'),
      message: allowed ? '' : 'Nu ai acces în această foaie. Cere acces de la admin.',
      permissions: rolePermissions,
      email: email,
      accountStatus: accountStatus,
      strictUserAcl: false
    };
  }

  async function canViewPage(pageKey, options) {
    var result = await resolvePageAccess(pageKey, options);
    return {
      allowed: result.allowed,
      role: result.role,
      source: result.source,
      message: result.message,
      permissions: result.permissions,
      email: result.email
    };
  }

  window.RF_CONFIG = CONFIG;
  window.ERP_FORJA_CONFIG = window.ERP_FORJA_CONFIG || {};
  window.ERP_FORJA_CONFIG.SUPABASE_URL = CONFIG.SUPABASE_URL;
  window.ERP_FORJA_CONFIG.SUPABASE_ANON_KEY = CONFIG.SUPABASE_ANON_KEY;
  window.__ERP_FORJA_CONFIG__ = window.ERP_FORJA_CONFIG;
  window.RF_SUPABASE_URL = CONFIG.SUPABASE_URL;
  window.RF_SUPABASE_ANON_KEY = CONFIG.SUPABASE_ANON_KEY;
  window.RF_PAGES = clonePages();
  window.RF_THEME = window.RF_THEME || {};
  window.RF_THEME.storageKey = THEME_STORAGE_KEY;
  window.RF_THEME.defaultKey = DEFAULT_THEME_KEY;
  window.RF_THEME.list = getThemeList;
  window.RF_THEME.getThemeKey = getStoredThemeKey;
  window.RF_THEME.getPaletteKey = getStoredThemeKey;
  window.RF_THEME.getPalette = getThemePalette;
  window.RF_THEME.apply = applyThemeKey;
  window.RF_THEME.setThemeKey = setThemeKey;
  window.RF_THEME.setPalette = setThemeKey;
  window.RF_THEME.getMode = getStoredThemeMode;
  window.RF_THEME.setMode = function () { return setThemeKey(getStoredThemeKey()); };
  window.RF_THEME.toggle = toggleThemeMode;
  window.getRfSupabaseConfig = window.getRfSupabaseConfig || function () {
    return { url: CONFIG.SUPABASE_URL, anonKey: CONFIG.SUPABASE_ANON_KEY, auth: getAuthOptions() };
  };
  window.createRfSupabaseClient = window.createRfSupabaseClient || createRfSupabaseClient;
  window.RF_ACL = window.RF_ACL || {};
  window.RF_ACL.PAGE_LIST = clonePages();
  window.RF_ACL.PAGE_MAP = PAGE_MAP;
  window.RF_ACL.CONTROL_CATALOG = { common: cloneControlEntries(COMMON_CONTROL_CATALOG), overrides: PAGE_CONTROL_OVERRIDES };
  window.RF_ACL.getControlCatalogForPage = getControlCatalogForPage;
  window.RF_ACL.safeLower = safeLower;
  window.RF_ACL.normalizeRole = normalizeRole;
  window.RF_ACL.normalizeHref = normalizeHref;
  window.RF_ACL.pageKeyToHref = pageKeyToHref;
  window.RF_ACL.inferPageKey = inferPageKey;
  window.RF_ACL.resolveRole = resolveRole;
  window.RF_ACL.loadUserPermissionMap = loadUserPermissionMap;
  window.RF_ACL.loadPagePermissionMap = loadPagePermissionMap;
  window.RF_ACL.loadUserControlPermissionMap = loadUserControlPermissionMap;
  window.RF_ACL.loadRoleFieldPermissionMap = loadRoleFieldPermissionMap;
  window.RF_ACL.resolveControlAccess = resolveControlAccess;
  window.RF_ACL.canUseControl = canUseControl;
  window.RF_ACL.applyDomPermissions = applyDomPermissions;
  window.RF_ACL.readDashboardAclMirror = readDashboardAclMirror;
  window.RF_ACL.collectAclDecisions = collectAclDecisions;
  window.RF_ACL.defaultPageAccessFromRole = defaultPageAccessFromRole;
  window.RF_ACL.resolvePageAccess = resolvePageAccess;
  window.RF_ACL.canViewPage = canViewPage;
  window.RF_ACL.renderAccessDeniedPage = renderAccessDeniedPage;

  if (!window.__RF_AUTO_ACL_GUARD__) {
    window.__RF_AUTO_ACL_GUARD__ = true;
    Promise.resolve().then(async function () {
      var pageKey = INITIAL_PAGE_KEY || inferPageKey(window.location.pathname);
      try {
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
          setAclPendingState(false);
          return;
        }
        if (!pageKey || isAuthUtilityPage(pageKey)) {
          setAclPendingState(false);
          return;
        }
        var client = createRfSupabaseClient();
        var result = await canViewPage(pageKey, { client: client });
        if (result.allowed) {
          setAclPendingState(false);
          return;
        }
        try { sessionStorage.setItem('rf_acl_denied_message', result.message || 'Nu ai acces în această foaie.'); } catch (_) {}
        renderAccessDeniedPage(pageKey, result.message || 'Nu ai acces în această pagină. Doar adminul are acces sau trebuie să primești permisiune.');
      } catch (_) {
        setAclPendingState(false);
      }
    });
  }
})(window);

/* --- RF fire / spark palettes extension --- */
(function (window) {
  'use strict';

  if (!window || !window.RF_THEME) return;

  var themeApi = window.RF_THEME;
  var storageKey = themeApi.storageKey || 'rf_theme_palette';
  var defaultKey = themeApi.defaultKey || 'blue';

  var originalList = typeof themeApi.list === 'function' ? themeApi.list.bind(themeApi) : function () { return []; };
  var originalGetPalette = typeof themeApi.getPalette === 'function' ? themeApi.getPalette.bind(themeApi) : function () { return null; };
  var originalApply = typeof themeApi.apply === 'function' ? themeApi.apply.bind(themeApi) : function (key) { return key; };

  function clone(obj) {
    var out = {};
    Object.keys(obj || {}).forEach(function (key) { out[key] = obj[key]; });
    return out;
  }

  function merge(base, extra) {
    var out = clone(base || {});
    Object.keys(extra || {}).forEach(function (key) { out[key] = extra[key]; });
    return out;
  }

  var amberBase = originalGetPalette('amber') || originalGetPalette('blue') || {};
  var blueBase = originalGetPalette('blue') || amberBase || {};
  var graphiteBase = originalGetPalette('graphite') || originalGetPalette('slate') || blueBase || {};
  var petrolBase = originalGetPalette('petrol') || originalGetPalette('teal') || blueBase || {};

  var CUSTOM_THEMES = Object.freeze({
    'foc-soft': Object.freeze(merge(amberBase, {
      key: 'foc-soft',
      label: 'Foc Soft',
      previewA: '#ff9c57',
      previewB: '#7b5a4b',
      bodyBackground: 'radial-gradient(circle at 12% 100%, rgba(255,132,53,.40) 0 9%, rgba(255,132,53,0) 19%), radial-gradient(circle at 24% 100%, rgba(255,188,94,.34) 0 8%, rgba(255,188,94,0) 17%), radial-gradient(circle at 78% 100%, rgba(255,118,54,.28) 0 8%, rgba(255,118,54,0) 17%), radial-gradient(circle at 90% 100%, rgba(255,195,115,.26) 0 7%, rgba(255,195,115,0) 15%), radial-gradient(circle at 18% 12%, rgba(255,227,162,.20) 0 .55%, rgba(255,227,162,0) .9%), radial-gradient(circle at 37% 18%, rgba(255,189,103,.18) 0 .42%, rgba(255,189,103,0) .72%), radial-gradient(circle at 63% 14%, rgba(255,211,140,.18) 0 .48%, rgba(255,211,140,0) .8%), radial-gradient(circle at 81% 20%, rgba(255,177,83,.16) 0 .42%, rgba(255,177,83,0) .75%), radial-gradient(circle at top left, rgba(255,255,255,.56), transparent 30%), linear-gradient(180deg,#e8dacf 0%, #d5c4b6 52%, #c8b6a7 100%)',
      bgSolid: '#d5c4b6',
      card: 'rgba(233,223,214,.78)',
      panel: 'rgba(233,223,214,.78)',
      panel2: 'rgba(241,233,225,.86)',
      hdr: 'rgba(232,219,209,.90)',
      header: 'rgba(229,214,202,.92)',
      subheader: 'rgba(223,203,188,.94)',
      head: 'rgba(225,206,192,.94)',
      head2: 'rgba(219,198,182,.92)',
      sticky: 'rgba(243,233,224,.96)',
      grid: 'rgba(104,70,33,.22)',
      line: 'rgba(70,48,29,.74)',
      lineSoft: 'rgba(95,68,42,.16)',
      lineStrong: 'rgba(95,68,42,.28)',
      text: '#24180f',
      muted: '#6e5748',
      input: 'rgba(245,236,228,.95)',
      btn: '#cc7840',
      btn2: '#b45f2f',
      btnHover: '#9d5126',
      focus: '#c0632b',
      shadow: '0 20px 48px rgba(103,62,35,.18)',
      rowHover: 'rgba(214,117,53,.16)',
      rowSelected: 'rgba(214,117,53,.26)',
      selected: 'rgba(214,117,53,.18)',
      selectedBorder: 'rgba(160,84,40,.46)',
      panelBorder: 'rgba(112,72,40,.20)',
      blue: '#cc7840',
      blueDark: '#9d5126',
      chip: 'rgba(214,117,53,.14)',
      pill: 'rgba(214,117,53,.16)',
      orange: '#dd7b2f',
      warn: '#9d5b0e',
      warning: '#9d5b0e',
      statusText: '#9d5b0e'
    })),
    'jara-soft': Object.freeze(merge(graphiteBase, {
      key: 'jara-soft',
      label: 'Jară Soft',
      previewA: '#f39a54',
      previewB: '#58565f',
      bodyBackground: 'radial-gradient(circle at 10% 100%, rgba(247,138,60,.34) 0 8%, rgba(247,138,60,0) 16%), radial-gradient(circle at 26% 100%, rgba(255,185,103,.24) 0 7%, rgba(255,185,103,0) 15%), radial-gradient(circle at 82% 100%, rgba(239,101,39,.22) 0 8%, rgba(239,101,39,0) 16%), radial-gradient(circle at 91% 18%, rgba(255,202,126,.14) 0 .45%, rgba(255,202,126,0) .8%), radial-gradient(circle at 72% 10%, rgba(255,180,83,.12) 0 .38%, rgba(255,180,83,0) .72%), radial-gradient(circle at top left, rgba(255,255,255,.42), transparent 28%), linear-gradient(180deg,#d8d5d9 0%, #bdb8bf 54%, #b0a9b0 100%)',
      bgSolid: '#bdb8bf',
      card: 'rgba(222,219,224,.76)',
      panel: 'rgba(222,219,224,.76)',
      panel2: 'rgba(232,229,234,.84)',
      hdr: 'rgba(220,216,222,.90)',
      header: 'rgba(214,209,216,.92)',
      subheader: 'rgba(203,196,206,.94)',
      head: 'rgba(205,198,208,.94)',
      head2: 'rgba(193,185,197,.92)',
      sticky: 'rgba(234,230,235,.96)',
      grid: 'rgba(71,63,70,.22)',
      line: 'rgba(58,52,61,.74)',
      lineSoft: 'rgba(71,63,70,.16)',
      lineStrong: 'rgba(71,63,70,.28)',
      text: '#171519',
      muted: '#57515b',
      input: 'rgba(240,237,241,.95)',
      btn: '#d07b40',
      btn2: '#ad6333',
      btnHover: '#945128',
      focus: '#b8652f',
      shadow: '0 20px 48px rgba(65,58,69,.16)',
      rowHover: 'rgba(208,123,64,.15)',
      rowSelected: 'rgba(208,123,64,.24)',
      selected: 'rgba(208,123,64,.17)',
      selectedBorder: 'rgba(150,81,40,.46)',
      panelBorder: 'rgba(71,63,70,.18)',
      blue: '#d07b40',
      blueDark: '#945128',
      chip: 'rgba(208,123,64,.13)',
      pill: 'rgba(208,123,64,.15)',
      orange: '#df7b2b',
      warn: '#96550d',
      warning: '#96550d',
      statusText: '#96550d'
    })),
    'otel-foc': Object.freeze(merge(petrolBase, {
      key: 'otel-foc',
      label: 'Oțel + Scântei',
      previewA: '#6f94a9',
      previewB: '#ff9850',
      bodyBackground: 'radial-gradient(circle at 14% 100%, rgba(255,130,66,.28) 0 7%, rgba(255,130,66,0) 15%), radial-gradient(circle at 84% 100%, rgba(255,170,90,.20) 0 7%, rgba(255,170,90,0) 14%), radial-gradient(circle at 21% 15%, rgba(255,222,145,.16) 0 .55%, rgba(255,222,145,0) .9%), radial-gradient(circle at 41% 9%, rgba(255,182,100,.14) 0 .42%, rgba(255,182,100,0) .75%), radial-gradient(circle at 59% 17%, rgba(255,214,140,.16) 0 .45%, rgba(255,214,140,0) .78%), radial-gradient(circle at 78% 11%, rgba(255,174,87,.14) 0 .42%, rgba(255,174,87,0) .72%), radial-gradient(circle at top left, rgba(255,255,255,.46), transparent 30%), linear-gradient(180deg,#d5e0e4 0%, #bfced4 52%, #b2c3c9 100%)',
      bgSolid: '#bfced4',
      card: 'rgba(222,231,234,.78)',
      panel: 'rgba(222,231,234,.78)',
      panel2: 'rgba(232,239,241,.86)',
      hdr: 'rgba(219,229,232,.90)',
      header: 'rgba(213,224,228,.92)',
      subheader: 'rgba(201,216,221,.94)',
      head: 'rgba(204,218,223,.94)',
      head2: 'rgba(191,208,214,.92)',
      sticky: 'rgba(233,240,242,.96)',
      grid: 'rgba(49,79,91,.22)',
      line: 'rgba(36,59,70,.74)',
      lineSoft: 'rgba(49,79,91,.16)',
      lineStrong: 'rgba(49,79,91,.28)',
      text: '#102028',
      muted: '#4e6670',
      input: 'rgba(237,243,244,.95)',
      btn: '#6b8fa2',
      btn2: '#577685',
      btnHover: '#46616d',
      focus: '#58798c',
      shadow: '0 20px 48px rgba(46,75,88,.16)',
      rowHover: 'rgba(107,143,162,.16)',
      rowSelected: 'rgba(107,143,162,.24)',
      selected: 'rgba(107,143,162,.18)',
      selectedBorder: 'rgba(69,99,114,.46)',
      panelBorder: 'rgba(49,79,91,.18)',
      blue: '#6b8fa2',
      blueDark: '#46616d',
      chip: 'rgba(107,143,162,.14)',
      pill: 'rgba(107,143,162,.16)',
      orange: '#e08335',
      warn: '#9c5811',
      warning: '#9c5811',
      statusText: '#9c5811'
    })),
    'classic-blue': Object.freeze(merge(blueBase, {
      key: 'classic-blue',
      label: 'Albastru clasic (Dark)',
      colorScheme: 'dark',
      previewA: '#081526',
      previewB: '#4fa2ff',
      bodyBackground: 'radial-gradient(circle at 10% 15%, rgba(126,199,255,.35), transparent 24%), radial-gradient(circle at 88% 12%, rgba(112,82,255,.28), transparent 24%), linear-gradient(145deg, #081526 0%, #123456 46%, #0e223c 100%)',
      bgSolid: '#0e223c',
      card: 'rgba(16,38,68,.84)',
      panel: 'rgba(16,38,68,.84)',
      panel2: 'rgba(20,46,80,.88)',
      hdr: 'rgba(14,34,62,.92)',
      header: 'rgba(14,34,62,.92)',
      subheader: 'rgba(18,42,74,.94)',
      head: 'rgba(22,50,88,.94)',
      head2: 'rgba(18,42,74,.92)',
      cell: 'rgba(14,32,58,.86)',
      sticky: 'rgba(16,38,68,.96)',
      grid: 'rgba(255,255,255,.22)',
      line: 'rgba(255,255,255,.32)',
      lineSoft: 'rgba(255,255,255,.24)',
      lineStrong: 'rgba(255,255,255,.42)',
      text: '#eef7ff',
      muted: '#c4d9ef',
      input: 'rgba(10,25,46,.90)',
      white: 'rgba(16,38,68,.90)',
      btn: '#3b82f6',
      btn2: '#2563eb',
      btnHover: '#1d4ed8',
      btnSoft: 'rgba(255,255,255,.14)',
      focus: '#60a5fa',
      statusBg: 'rgba(16,38,68,.85)',
      statusText: '#fbbf24'
    })),
    'soft-dark': Object.freeze(merge(blueBase, {
      key: 'soft-dark',
      label: 'Soft Dark',
      colorScheme: 'dark',
      previewA: '#111827',
      previewB: '#7ba8ff',
      bodyBackground: 'linear-gradient(145deg, #111827 0%, #25314a 52%, #172033 100%)',
      bgSolid: '#172033',
      card: 'rgba(30,41,59,.86)',
      panel: 'rgba(30,41,59,.86)',
      panel2: 'rgba(37,49,74,.88)',
      hdr: 'rgba(23,32,51,.92)',
      header: 'rgba(23,32,51,.92)',
      subheader: 'rgba(30,41,59,.94)',
      head: 'rgba(37,49,74,.94)',
      head2: 'rgba(30,41,59,.92)',
      cell: 'rgba(23,32,51,.86)',
      sticky: 'rgba(30,41,59,.96)',
      grid: 'rgba(255,255,255,.20)',
      line: 'rgba(255,255,255,.28)',
      lineSoft: 'rgba(255,255,255,.22)',
      lineStrong: 'rgba(255,255,255,.38)',
      text: '#f2f6ff',
      muted: '#ced6ea',
      input: 'rgba(17,24,39,.90)',
      white: 'rgba(30,41,59,.90)',
      btn: '#4f75cc',
      btn2: '#3b5db0',
      btnHover: '#314e96',
      btnSoft: 'rgba(255,255,255,.14)',
      focus: '#7ba8ff',
      statusBg: 'rgba(30,41,59,.85)',
      statusText: '#fbbf24'
    })),
    'foc-si-scantei': Object.freeze(merge(amberBase, {
      key: 'foc-si-scantei',
      label: 'Foc și scântei (Dark)',
      colorScheme: 'dark',
      previewA: '#2a0c05',
      previewB: '#ff9b2f',
      bodyBackground: 'radial-gradient(circle at 15% 20%, rgba(255,155,47,.25), transparent 28%), linear-gradient(145deg, #2a0c05 0%, #63210f 52%, #381208 100%)',
      bgSolid: '#381208',
      card: 'rgba(66,22,10,.86)',
      panel: 'rgba(66,22,10,.86)',
      panel2: 'rgba(82,28,13,.88)',
      hdr: 'rgba(52,17,8,.92)',
      header: 'rgba(52,17,8,.92)',
      subheader: 'rgba(66,22,10,.94)',
      head: 'rgba(82,28,13,.94)',
      head2: 'rgba(66,22,10,.92)',
      cell: 'rgba(52,17,8,.86)',
      sticky: 'rgba(66,22,10,.96)',
      grid: 'rgba(255,228,201,.22)',
      line: 'rgba(255,228,201,.30)',
      lineSoft: 'rgba(255,228,201,.22)',
      lineStrong: 'rgba(255,228,201,.42)',
      text: '#fff3e8',
      muted: '#ffd7bd',
      input: 'rgba(42,12,5,.90)',
      white: 'rgba(66,22,10,.90)',
      btn: '#d97706',
      btn2: '#b45309',
      btnHover: '#92400e',
      btnSoft: 'rgba(255,255,255,.14)',
      focus: '#ff9b2f',
      statusBg: 'rgba(66,22,10,.85)',
      statusText: '#fde68a'
    })),
    'smarald': Object.freeze(merge(petrolBase, {
      key: 'smarald',
      label: 'Smarald (Dark)',
      colorScheme: 'dark',
      previewA: '#071d19',
      previewB: '#5ad7be',
      bodyBackground: 'linear-gradient(145deg, #071d19 0%, #0f4f46 52%, #0a2e28 100%)',
      bgSolid: '#0a2e28',
      card: 'rgba(12,56,49,.86)',
      panel: 'rgba(12,56,49,.86)',
      panel2: 'rgba(15,72,63,.88)',
      hdr: 'rgba(9,42,37,.92)',
      header: 'rgba(9,42,37,.92)',
      subheader: 'rgba(12,56,49,.94)',
      head: 'rgba(15,72,63,.94)',
      head2: 'rgba(12,56,49,.92)',
      cell: 'rgba(9,42,37,.86)',
      sticky: 'rgba(12,56,49,.96)',
      grid: 'rgba(223,255,247,.22)',
      line: 'rgba(223,255,247,.30)',
      lineSoft: 'rgba(223,255,247,.22)',
      lineStrong: 'rgba(223,255,247,.42)',
      text: '#effffb',
      muted: '#c5ece4',
      input: 'rgba(7,29,25,.90)',
      white: 'rgba(12,56,49,.90)',
      btn: '#0d9488',
      btn2: '#0f766e',
      btnHover: '#115e59',
      btnSoft: 'rgba(255,255,255,.14)',
      focus: '#5ad7be',
      statusBg: 'rgba(12,56,49,.85)',
      statusText: '#fde68a'
    })),
    'mov-nocturn': Object.freeze(merge(blueBase, {
      key: 'mov-nocturn',
      label: 'Mov nocturn (Dark)',
      colorScheme: 'dark',
      previewA: '#140c25',
      previewB: '#9a7cff',
      bodyBackground: 'linear-gradient(145deg, #140c25 0%, #35215c 52%, #21143b 100%)',
      bgSolid: '#21143b',
      card: 'rgba(40,24,72,.86)',
      panel: 'rgba(40,24,72,.86)',
      panel2: 'rgba(53,33,92,.88)',
      hdr: 'rgba(30,18,54,.92)',
      header: 'rgba(30,18,54,.92)',
      subheader: 'rgba(40,24,72,.94)',
      head: 'rgba(53,33,92,.94)',
      head2: 'rgba(40,24,72,.92)',
      cell: 'rgba(30,18,54,.86)',
      sticky: 'rgba(40,24,72,.96)',
      grid: 'rgba(245,240,255,.22)',
      line: 'rgba(245,240,255,.30)',
      lineSoft: 'rgba(245,240,255,.22)',
      lineStrong: 'rgba(245,240,255,.42)',
      text: '#f5f0ff',
      muted: '#d8d0ef',
      input: 'rgba(20,12,37,.90)',
      white: 'rgba(40,24,72,.90)',
      btn: '#7c3aed',
      btn2: '#6d28d9',
      btnHover: '#5b21b6',
      btnSoft: 'rgba(255,255,255,.14)',
      focus: '#9a7cff',
      statusBg: 'rgba(40,24,72,.85)',
      statusText: '#fde68a'
    }))
  });

  var customKeys = Object.keys(CUSTOM_THEMES);
  var baseList = originalList();
  var baseKeys = baseList.map(function (item) { return item.key; });
  var allKeys = baseKeys.concat(customKeys);

  var backupStorageKey = 'user_theme_palette_v1';

  function normalizeThemeKey(value) {
    var key = String(value || '').trim().toLowerCase();
    return allKeys.indexOf(key) !== -1 ? key : defaultKey;
  }

  function getStoredThemeKey() {
    try {
      var raw = window.localStorage.getItem(backupStorageKey)
        || (window.sessionStorage && window.sessionStorage.getItem(backupStorageKey))
        || window.localStorage.getItem(storageKey)
        || (window.sessionStorage && window.sessionStorage.getItem(storageKey));
      return normalizeThemeKey(raw);
    } catch (_) {
      return defaultKey;
    }
  }

  function buildPaletteCss(key, palette) {
    return [
      'html[data-rf-theme="' + key + '"]{',
      '  color-scheme:' + (palette.colorScheme || 'light') + ';',
      '  --bg:' + palette.bgSolid + ';',
      '  --card:' + palette.card + ';',
      '  --panel:' + palette.panel + ';',
      '  --panel-2:' + palette.panel2 + ';',
      '  --panel2:' + palette.panel2 + ';',
      '  --hdr:' + palette.hdr + ';',
      '  --header:' + palette.header + ';',
      '  --subheader:' + palette.subheader + ';',
      '  --head:' + palette.head + ';',
      '  --head-2:' + palette.head2 + ';',
      '  --head2:' + palette.head2 + ';',
      '  --cell:' + palette.cell + ';',
      '  --sticky:' + palette.sticky + ';',
      '  --grid:' + palette.grid + ';',
      '  --line:' + palette.line + ';',
      '  --line-soft:' + palette.lineSoft + ';',
      '  --line-strong:' + palette.lineStrong + ';',
      '  --text:' + palette.text + ';',
      '  --muted:' + palette.muted + ';',
      '  --input:' + palette.input + ';',
      '  --white:' + palette.white + ';',
      '  --btn:' + palette.btn + ';',
      '  --btn2:' + palette.btn2 + ';',
      '  --btn-hover:' + palette.btnHover + ';',
      '  --btn-soft:' + palette.btnSoft + ';',
      '  --focus:' + palette.focus + ';',
      '  --status-bg:' + palette.statusBg + ';',
      '  --status-text:' + palette.statusText + ';',
      '  --shadow:' + palette.shadow + ';',
      '  --row-hover:' + palette.rowHover + ';',
      '  --row-selected:' + palette.rowSelected + ';',
      '  --selected:' + palette.selected + ';',
      '  --selected-border:' + palette.selectedBorder + ';',
      '  --panel-border:' + palette.panelBorder + ';',
      '  --blue:' + palette.blue + ';',
      '  --blue-dark:' + palette.blueDark + ';',
      '  --green:' + palette.green + ';',
      '  --yellow:' + palette.yellow + ';',
      '  --red:' + palette.red + ';',
      '  --danger:' + palette.danger + ';',
      '  --ok:' + palette.ok + ';',
      '  --warn:' + palette.warn + ';',
      '  --success:' + palette.success + ';',
      '  --warning:' + palette.warning + ';',
      '  --bad:' + palette.bad + ';',
      '  --orange:' + palette.orange + ';',
      '  --chip:' + palette.chip + ';',
      '  --pill:' + palette.pill + ';',
      '}',
      'html[data-rf-theme="' + key + '"] body{',
      '  background:' + palette.bodyBackground + ' !important;',
      '  color:var(--text) !important;',
      '}'
    ].join('\n');
  }

  function ensureCustomThemeStyle() {
    var style = document.getElementById('rf-fire-theme-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'rf-fire-theme-style';
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = customKeys.map(function (key) {
      return buildPaletteCss(key, CUSTOM_THEMES[key]);
    }).join('\n\n');
  }

  function getPalette(key) {
    var normalized = normalizeThemeKey(key);
    if (CUSTOM_THEMES[normalized]) return CUSTOM_THEMES[normalized];
    return originalGetPalette(normalized);
  }

  function applyTheme(key) {
    var normalized = normalizeThemeKey(key);
    if (CUSTOM_THEMES[normalized]) {
      try { ensureCustomThemeStyle(); } catch (_) {}
      try { document.documentElement.setAttribute('data-rf-theme', normalized); } catch (_) {}
      return normalized;
    }
    return originalApply(normalized);
  }

  function setThemeKey(key) {
    var normalized = applyTheme(key);
    try { window.localStorage.setItem(storageKey, normalized); } catch (_) {}
    try { window.localStorage.setItem(backupStorageKey, normalized); } catch (_) {}
    try { if (window.sessionStorage) window.sessionStorage.setItem(backupStorageKey, normalized); } catch (_) {}
    try { if (window.sessionStorage) window.sessionStorage.setItem(storageKey, normalized); } catch (_) {}
    try {
      window.dispatchEvent(new CustomEvent('rf-theme-change', {
        detail: { themeKey: normalized, palette: getPalette(normalized) }
      }));
    } catch (_) {}
    return normalized;
  }

  function listThemes() {
    return baseList.concat(customKeys.map(function (key) {
      var palette = CUSTOM_THEMES[key];
      return Object.freeze({
        key: key,
        label: palette.label,
        previewA: palette.previewA,
        previewB: palette.previewB
      });
    }));
  }

  function toggleThemeMode() {
    var current = getStoredThemeKey();
    var index = allKeys.indexOf(current);
    var nextKey = allKeys[(index + 1) % allKeys.length] || defaultKey;
    return setThemeKey(nextKey);
  }

  themeApi.list = listThemes;
  themeApi.getThemeKey = getStoredThemeKey;
  themeApi.getPaletteKey = getStoredThemeKey;
  themeApi.getPalette = getPalette;
  themeApi.apply = applyTheme;
  themeApi.setThemeKey = setThemeKey;
  themeApi.setPalette = setThemeKey;
  themeApi.setMode = function () { return setThemeKey(getStoredThemeKey()); };
  themeApi.toggle = toggleThemeMode;

  try { ensureCustomThemeStyle(); } catch (_) {}
  applyTheme(getStoredThemeKey());

  window.addEventListener('pageshow', function () {
    try { applyTheme(getStoredThemeKey()); } catch (_) {}
  });

  window.addEventListener('storage', function (event) {
    if (!event || (event.key !== storageKey && event.key !== backupStorageKey)) return;
    applyTheme(event.newValue || getStoredThemeKey());
  });
})(window);


/* --- RF animated fire / spark overlay extension --- */
(function (window) {
  'use strict';

  if (!window || !window.document) return;

  function ensureStyle() {
    var style = document.getElementById('rf-fire-anim-style');
    if (style) return style;

    style = document.createElement('style');
    style.id = 'rf-fire-anim-style';
    style.textContent = [
      'html[data-rf-theme="foc-soft"]{--rf-fire-core:rgba(255,148,79,.56);--rf-fire-warm:rgba(255,204,121,.42);--rf-fire-edge:rgba(232,92,32,.24);--rf-spark-a:rgba(255,230,175,.56);--rf-spark-b:rgba(255,183,91,.42);}',
      'html[data-rf-theme="jara-soft"]{--rf-fire-core:rgba(244,141,69,.46);--rf-fire-warm:rgba(255,194,116,.34);--rf-fire-edge:rgba(219,86,26,.18);--rf-spark-a:rgba(255,223,164,.42);--rf-spark-b:rgba(255,170,80,.30);}',
      'html[data-rf-theme="otel-foc"]{--rf-fire-core:rgba(255,139,70,.34);--rf-fire-warm:rgba(255,198,116,.26);--rf-fire-edge:rgba(228,96,34,.14);--rf-spark-a:rgba(255,226,170,.36);--rf-spark-b:rgba(255,174,85,.24);}',
      '',
      '@keyframes rfFireBreath{',
      '  0%{transform:translate3d(0,0,0) scale(1);opacity:.26;}',
      '  50%{transform:translate3d(0,-1.25vh,0) scale(1.03,1.06);opacity:.38;}',
      '  100%{transform:translate3d(0,.35vh,0) scale(.99,1.02);opacity:.30;}',
      '}',
      '@keyframes rfSparkDrift{',
      '  0%{transform:translate3d(0,1vh,0);opacity:.04;}',
      '  15%{opacity:.16;}',
      '  55%{opacity:.22;}',
      '  100%{transform:translate3d(0,-5.5vh,0);opacity:.02;}',
      '}',
      'html[data-rf-theme="foc-soft"] body,',
      'html[data-rf-theme="jara-soft"] body,',
      'html[data-rf-theme="otel-foc"] body{',
      '  position:relative !important;',
      '  isolation:isolate;',
      '}',
      'html[data-rf-theme="foc-soft"] body::before,',
      'html[data-rf-theme="jara-soft"] body::before,',
      'html[data-rf-theme="otel-foc"] body::before{',
      '  content:"";',
      '  position:fixed;',
      '  left:-8vw;',
      '  right:-8vw;',
      '  bottom:-2vh;',
      '  height:29vh;',
      '  pointer-events:none;',
      '  z-index:-1;',
      '  opacity:.34;',
      '  filter:blur(18px) saturate(112%);',
      '  background:',
      '    radial-gradient(38% 100% at 8% 100%, var(--rf-fire-core) 0%, rgba(255,255,255,0) 67%),',
      '    radial-gradient(28% 82% at 24% 100%, var(--rf-fire-warm) 0%, rgba(255,255,255,0) 70%),',
      '    radial-gradient(34% 95% at 48% 100%, var(--rf-fire-core) 0%, rgba(255,255,255,0) 66%),',
      '    radial-gradient(26% 72% at 67% 100%, var(--rf-fire-warm) 0%, rgba(255,255,255,0) 70%),',
      '    radial-gradient(32% 92% at 87% 100%, var(--rf-fire-edge) 0%, rgba(255,255,255,0) 67%);',
      '  transform-origin:50% 100%;',
      '  animation:rfFireBreath 7.6s ease-in-out infinite;',
      '}',
      'html[data-rf-theme="foc-soft"] body::after,',
      'html[data-rf-theme="jara-soft"] body::after,',
      'html[data-rf-theme="otel-foc"] body::after{',
      '  content:"";',
      '  position:fixed;',
      '  inset:0;',
      '  pointer-events:none;',
      '  z-index:-1;',
      '  opacity:.22;',
      '  mix-blend-mode:screen;',
      '  background:',
      '    radial-gradient(circle at 12% 82%, var(--rf-spark-a) 0 1.2px, rgba(255,255,255,0) 2.3px),',
      '    radial-gradient(circle at 21% 77%, var(--rf-spark-b) 0 1.35px, rgba(255,255,255,0) 2.5px),',
      '    radial-gradient(circle at 33% 84%, var(--rf-spark-a) 0 1.1px, rgba(255,255,255,0) 2.2px),',
      '    radial-gradient(circle at 46% 79%, var(--rf-spark-b) 0 1.3px, rgba(255,255,255,0) 2.5px),',
      '    radial-gradient(circle at 58% 83%, var(--rf-spark-a) 0 1.2px, rgba(255,255,255,0) 2.4px),',
      '    radial-gradient(circle at 69% 76%, var(--rf-spark-b) 0 1.35px, rgba(255,255,255,0) 2.6px),',
      '    radial-gradient(circle at 81% 85%, var(--rf-spark-a) 0 1.15px, rgba(255,255,255,0) 2.3px),',
      '    radial-gradient(circle at 89% 78%, var(--rf-spark-b) 0 1.2px, rgba(255,255,255,0) 2.4px);',
      '  animation:rfSparkDrift 9.4s linear infinite;',
      '}',
      'html[data-rf-theme="jara-soft"] body::before{opacity:.28;filter:blur(19px) saturate(108%);}',
      'html[data-rf-theme="jara-soft"] body::after{opacity:.16;}',
      'html[data-rf-theme="otel-foc"] body::before{opacity:.20;filter:blur(20px) saturate(106%);}',
      'html[data-rf-theme="otel-foc"] body::after{opacity:.13;}',
      '@media (max-width: 768px){',
      '  html[data-rf-theme="foc-soft"] body::before,',
      '  html[data-rf-theme="jara-soft"] body::before,',
      '  html[data-rf-theme="otel-foc"] body::before{height:24vh;filter:blur(16px) saturate(108%);}',
      '}',
      '@media (prefers-reduced-motion: reduce){',
      '  html[data-rf-theme="foc-soft"] body::before,',
      '  html[data-rf-theme="jara-soft"] body::before,',
      '  html[data-rf-theme="otel-foc"] body::before,',
      '  html[data-rf-theme="foc-soft"] body::after,',
      '  html[data-rf-theme="jara-soft"] body::after,',
      '  html[data-rf-theme="otel-foc"] body::after{animation:none !important;}',
      '}',
      ''
    ].join('\n');

    (document.head || document.documentElement).appendChild(style);
    return style;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureStyle, { once: true });
  } else {
    ensureStyle();
  }
})(window);


/* --- RF ACL auto binding / every page --- */
(function (window) {
  'use strict';
  if (!window || !window.RF_ACL) return;

  var RF = window.RF_ACL;
  var originalGetCatalog = typeof RF.getControlCatalogForPage === 'function' ? RF.getControlCatalogForPage.bind(RF) : function () { return []; };
  var originalResolvePageAccess = typeof RF.resolvePageAccess === 'function' ? RF.resolvePageAccess.bind(RF) : null;
  var originalResolveControlAccess = typeof RF.resolveControlAccess === 'function' ? RF.resolveControlAccess.bind(RF) : null;

  function entry(controlKey, controlLabel, controlType) {
    return Object.freeze({
      control_key: String(controlKey || '').trim(),
      control_label: String(controlLabel || controlKey || '').trim() || String(controlKey || '').trim(),
      control_type: String(controlType || 'action').trim() || 'action'
    });
  }

  function entries(defs, defaultType) {
    return (Array.isArray(defs) ? defs : []).map(function (row) {
      if (Array.isArray(row)) return entry(row[0], row[1], row[2] || defaultType || 'action');
      return entry(row && row.control_key, row && row.control_label, row && row.control_type || defaultType || 'action');
    }).filter(function (row) { return row.control_key; });
  }

  function uniqueCatalog(list) {
    var seen = Object.create(null);
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (row) {
      var key = String(row && row.control_key || '').trim();
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(Object.freeze({
        control_key: key,
        control_label: String(row && row.control_label || key).trim() || key,
        control_type: String(row && row.control_type || 'action').trim() || 'action'
      }));
    });
    return out;
  }

  function makeCrudCatalog(fieldDefs, extraDefs) {
    return uniqueCatalog([].concat(
      entries([
        ['rows.filter','Filtrare / căutare'],
        ['rows.add','Adăugare rând'],
        ['modal.open','Deschidere formular'],
        ['rows.edit','Editare rând'],
        ['rows.delete','Ștergere rând'],
        ['data.import','Import date'],
        ['data.export','Export date'],
        ['cloud.refresh','Refresh cloud'],
        ['cloud.save','Salvare în cloud']
      ], 'action'),
      entries(fieldDefs || [], 'field'),
      entries(extraDefs || [], 'section')
    ));
  }

  var PAGE_CONTROL_MANIFESTS = Object.freeze({
    'index': Object.freeze({
      hint: 'Pe index, butoanele mari din stânga se setează sus în tabelul de pagini, pe rândurile group-*. Aici vezi doar elementele din interiorul indexului.',
      items: uniqueCatalog([].concat(
        entries([
          ['dashboard.palette','Buton Paletă'],
          ['dashboard.refresh','Buton Refresh'],
          ['auth.login','Buton Login'],
          ['auth.logout','Buton Logout']
        ], 'action'),
        entries([
          ['section.status-bar','Zona status autentificare'],
          ['section.preview-panel','Panoul din dreapta / preview']
        ], 'section')
      ))
    }),
    'login': Object.freeze({
      hint: 'Pe login controlezi doar câmpurile de autentificare și butonul de intrare. Loginul nu trebuie blocat din ACL.',
      items: uniqueCatalog([].concat(
        entries([
          ['auth.login','Buton Intrare']
        ], 'action'),
        entries([
          ['field.id','Câmp ID / email'],
          ['field.password','Câmp Parolă']
        ], 'field')
      ))
    }),
    'helper': Object.freeze({
      hint: 'Helper este pagina de navigare administrativă. Aici setezi doar butoanele reale din helper.',
      items: uniqueCatalog([].concat(
        entries([
          ['dashboard.refresh','Buton Refresh']
        ], 'action'),
        entries([
          ['section.nav-helper-data','Buton / zonă Helper Data'],
          ['section.nav-helper-acl','Buton / zonă Helper ACL'],
        ], 'section')
      ))
    }),
    'helper-data': Object.freeze({
      hint: 'Pe Helper Data apar doar câmpurile și acțiunile din foaia de date master.',
      items: makeCrudCatalog([
        ['field.reper','Câmp Reper'],
        ['field.material','Câmp Material'],
        ['field.diametru','Câmp Diametru'],
        ['field.calitate','Câmp Calitate'],
        ['field.kg','Câmp KG / buc'],
        ['field.lungime','Câmp Lungime'],
        ['field.tact','Câmp Tact'],
        ['field.operator','Câmp Operator']
      ], [
        ['section.table-main','Tabel principal Helper Data']
      ])
    }),
    'numeralkod': Object.freeze({
      hint: 'Pentru Numeral KOD controlezi doar tabelele și câmpurile reale din pagină.',
      items: makeCrudCatalog([
        ['field.cod-intern','Câmp Cod intern'],
        ['field.reper','Câmp Reper'],
        ['field.diametru','Câmp Diametru'],
        ['field.calitate','Câmp Calitate'],
        ['field.material','Câmp Material'],
        ['field.sarja','Câmp Sarjă']
      ], [
        ['section.table-main','Tabel Numeral KOD']
      ])
    }),
    'program-utilaje': Object.freeze({
      hint: 'Aici vezi doar programul utilajelor: formularul, filtrarea și tabelul.',
      items: makeCrudCatalog([
        ['field.data','Câmp Dată'],
        ['field.utilaj','Câmp Utilaj'],
        ['field.ore','Câmp Ore'],
        ['field.schimb','Câmp Schimb'],
        ['field.observatii','Câmp Observații']
      ], [
        ['section.table-main','Tabel program utilaje']
      ])
    }),
    'magnaflux-calendar': Object.freeze({
      hint: 'Calendarul Magnaflux are doar filtrele și zona calendarului / listei.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Filtrare / căutare'],
          ['cloud.refresh','Refresh cloud'],
          ['data.export','Export date']
        ], 'action'),
        entries([
          ['field.data','Câmp Dată'],
          ['field.operator','Câmp Operator'],
          ['field.schimb','Câmp Schimb']
        ], 'field'),
        entries([
          ['section.calendar','Calendar Magnaflux'],
          ['section.table-main','Lista programări']
        ], 'section')
      ))
    }),
    'calendar-operatori': Object.freeze({
      hint: 'Calendar operatori: doar calendarul, filtrele și câmpurile reale.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Filtrare / căutare'],
          ['cloud.refresh','Refresh cloud'],
          ['data.export','Export date']
        ], 'action'),
        entries([
          ['field.data','Câmp Dată'],
          ['field.operator','Câmp Operator'],
          ['field.schimb','Câmp Schimb']
        ], 'field'),
        entries([
          ['section.calendar','Calendar operatori'],
          ['section.table-main','Lista programări']
        ], 'section')
      ))
    }),
    'intrari-otel': Object.freeze({
      hint: 'Pe Intrări Oțel apar doar formularul de intrare, filtrele și tabelul principal.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data','Câmp Dată'],
        ['field.diametru','Câmp Diametru'],
        ['field.calitate','Câmp Calitate'],
        ['field.cod','Câmp Cod intern oțel'],
        ['field.sarja','Câmp Sarjă'],
        ['field.cantitate','Câmp Cantitate'],
        ['field.furnizor','Câmp Furnizor'],
        ['field.observatii','Câmp Observații / pretest']
      ], [
        ['section.table-main','Tabel Intrări Oțel']
      ])
    }),
    'debitate': Object.freeze({
      hint: 'Pe Debitate controlezi formularul, filtrele, tabelul principal și sumarul.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data','Câmp Dată'],
        ['field.echipament','Câmp Echipament'],
        ['field.reper','Câmp Reper'],
        ['field.diametru','Câmp Diametru'],
        ['field.calitate','Câmp Calitate'],
        ['field.kg','Câmp KG / buc'],
        ['field.lungime','Câmp Lungime'],
        ['field.cod','Câmp Cod intern'],
        ['field.cantitate','Câmp Cantitate'],
        ['field.schimb','Câmp Schimb'],
        ['field.operator','Câmp Operator']
      ], [
        ['section.table-main','Tabel Debitate'],
        ['section.table-summary','Tabel sumar Debitate']
      ])
    }),
    'forjate': Object.freeze({
      hint: 'Pe Forjate controlezi doar câmpurile reale din formular, tabelul principal și sumarul.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data','Câmp Dată'],
        ['field.schimb','Câmp Schimb'],
        ['field.utilaj','Câmp Linie / utilaj'],
        ['field.operator','Câmp Operator'],
        ['field.reper','Câmp Reper'],
        ['field.diametru','Câmp Dimensiune oțel'],
        ['field.calitate','Câmp Calitate oțel'],
        ['field.tact','Câmp Tact'],
        ['field.planificat','Câmp Planificat'],
        ['field.realizat','Câmp Buc realizate'],
        ['field.rebut','Câmp Rebut']
      ], [
        ['section.table-main','Tabel Forjate'],
        ['section.table-summary','Tabel sumar Forjate']
      ])
    }),
    'magnaflux': Object.freeze({
      hint: 'Pe Magnaflux vezi doar formularul de control, filtrele și tabelul paginii.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data','Câmp Dată'],
        ['field.schimb','Câmp Schimb'],
        ['field.operator','Câmp Operator'],
        ['field.reper','Câmp Reper'],
        ['field.cod-defect','Selector Cod defect'],
        ['field.cauza','Câmp Cauză'],
        ['field.observatii','Câmp Observații'],
        ['field.realizat','Câmp Piese controlate'],
        ['field.acceptate','Câmp Acceptate'],
        ['field.rebut','Câmp Rebut']
      ], [
        ['section.table-main','Tabel Magnaflux']
      ])
    }),
    'magnaflux-operatori': Object.freeze({
      hint: 'Pagina operatorilor Magnaflux: PIN operator, fișă zilnică, automentenanță și salvare totaluri în Magnaflux.',
      items: makeCrudCatalog([
        ['field.pin','Cod PIN operator'],
        ['field.data','Data control'],
        ['field.operator','Operator automat'],
        ['field.reper','Câmp Reper'],
        ['field.cod-cat','Câmp Cod CAT'],
        ['field.val-magnetica','Valoare Magnetică'],
        ['field.val-electrica','Valoare Electrică'],
        ['field.controlate','Piese controlate'],
        ['field.acceptate','Acceptate calculate'],
        ['field.rebut','Defecte / rebut'],
        ['field.automentenanta','Automentenanță'],
        ['field.observatii','Observații']
      ], [
        ['section.operator-sheet','Fișă operator Magnaflux'],
        ['section.pin-config','Configurare PIN-uri operatori']
      ])
    }),
    'probleme-raportate': Object.freeze({
      hint: 'Probleme raportate: formular, filtre, tabel principal și sumar minute pierdute.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data','Câmp Dată'],
        ['field.schimb','Câmp Schimb'],
        ['field.utilaj','Câmp Utilaj'],
        ['field.reper','Câmp Reper'],
        ['field.minute','Câmp Timp minute'],
        ['field.observatii','Câmp Observații'],
        ['field.probleme','Câmp Problemă / operațiune']
      ], [
        ['section.table-main','Tabel Probleme raportate'],
        ['section.table-summary','Tabel total minute']
      ])
    }),
    'urmarire-actiuni-progres': Object.freeze({
      hint: 'Urmărire acțiuni și progres: tabelul de acțiuni, formularul și filtrele reale.',
      items: makeCrudCatalog([
        ['field.data','Câmp Dată'],
        ['field.reper','Câmp Reper / temă'],
        ['field.probleme','Câmp Acțiune / problemă'],
        ['field.observatii','Câmp Observații'],
        ['field.operator','Câmp Responsabil']
      ], [
        ['section.table-main','Tabel acțiuni și progres']
      ])
    }),
    'imbunatatire-continua': Object.freeze({
      hint: 'Îmbunătățire continuă: doar elementele reale din tabel și formular.',
      items: makeCrudCatalog([
        ['field.data','Câmp Dată'],
        ['field.reper','Câmp Titlu / subiect'],
        ['field.observatii','Câmp Descriere'],
        ['field.operator','Câmp Responsabil']
      ], [
        ['section.table-main','Tabel îmbunătățire continuă']
      ])
    }),
    'investitii': Object.freeze({
      hint: 'Investiții: formular, filtre și tabelul de investiții.',
      items: makeCrudCatalog([
        ['field.data','Câmp Dată'],
        ['field.reper','Câmp Titlu investiție'],
        ['field.cantitate','Câmp Valoare / cantitate'],
        ['field.observatii','Câmp Observații'],
        ['field.operator','Câmp Responsabil']
      ], [
        ['section.table-main','Tabel investiții']
      ])
    }),
    'tratament-termic-rapoarte': Object.freeze({
      hint: 'Pe Rapoarte T.T vezi doar câmpurile reale din raport și butonul spre Probleme T.T.',
      items: uniqueCatalog([].concat(
        makeCrudCatalog([
          ['field.an','Câmp An'],
          ['field.luna','Câmp Lună'],
          ['field.data','Câmp Dată'],
          ['field.schimb','Câmp Schimb'],
          ['field.operator','Câmp Operator'],
          ['field.reper','Câmp Reper'],
          ['field.sarja','Câmp Sarjă'],
          ['field.cantitate','Câmp Cantitate'],
          ['field.ore','Câmp Ore'],
          ['field.opriri-neplanificate','Câmp Opriri neplanificate'],
          ['field.mentenanta','Câmp Mentenanță'],
          ['field.incalzire','Câmp Încălzire'],
          ['field.golire','Câmp Golire']
        ], [
          ['section.table-main','Tabel Rapoarte T.T']
        ]),
        entries([
          ['problems.link','Buton Probleme T.T']
        ], 'action')
      ))
    }),
    'tratament-termic-probleme': Object.freeze({
      hint: 'Pe Probleme T.T vezi doar formularul și tabelul de probleme din schimb.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data','Câmp Dată'],
        ['field.schimb','Câmp Schimb'],
        ['field.operator','Câmp Operator'],
        ['field.minute','Câmp Minute'],
        ['field.probleme','Câmp Problemă în schimb'],
        ['field.reper','Câmp Reper'],
        ['field.sarja','Câmp Sarjă'],
        ['field.observatii','Câmp Observații']
      ], [
        ['section.table-main','Tabel Probleme T.T']
      ])
    }),
    'tratament-termic-fise-tehnologice': Object.freeze({
      hint: 'Fișe tehnologice: doar PDF-ul, revizia, persoana și acțiunile pe PDF.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Filtrare / căutare'],
          ['cloud.refresh','Refresh cloud'],
          ['pdf.open','Deschidere PDF'],
          ['pdf.upload','Încărcare PDF'],
          ['pdf.download','Export / download PDF'],
          ['pdf.delete','Ștergere PDF']
        ], 'action'),
        entries([
          ['field.reper','Câmp Reper'],
          ['field.revizie','Câmp Revizie'],
          ['field.pdf','Fișier PDF'],
          ['field.actualizat-de','Câmp Actualizat de']
        ], 'field'),
        entries([
          ['section.table-main','Tabel fișe tehnologice']
        ], 'section')
      ))
    }),
    'tratament-termic-documente': Object.freeze({
      hint: 'Rapoarte Excel / Word: denumire raport, fișier Excel/Word, persoana care actualizează și acțiunile pe document.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Filtrare / căutare'],
          ['cloud.refresh','Refresh cloud'],
          ['doc.open','Deschidere document'],
          ['doc.upload','Încărcare document'],
          ['doc.download','Export / download document'],
          ['doc.delete','Ștergere document']
        ], 'action'),
        entries([
          ['field.titlu','Câmp Denumire raport'],
          ['field.tip-document','Câmp Tip document'],
          ['field.document','Fișier Excel / Word'],
          ['field.actualizat-de','Câmp Actualizat de'],
          ['field.observatii','Câmp Observații document']
        ], 'field'),
        entries([
          ['section.table-main','Tabel documente Excel / Word']
        ], 'section')
      ))
    }),
    'rebut': Object.freeze({
      hint: 'Rebut: elementele reale ale paginii de rebut.',
      items: makeCrudCatalog([
        ['field.data','Câmp Dată'],
        ['field.schimb','Câmp Schimb'],
        ['field.operator','Câmp Operator'],
        ['field.reper','Câmp Reper'],
        ['field.rebut','Câmp Rebut'],
        ['field.cod-defect','Selector Cod defect'],
        ['field.cauza','Câmp Cauză'],
        ['field.observatii','Câmp Observații']
      ], [
        ['section.table-main','Tabel rebut']
      ])
    }),
    'rebut-pm': Object.freeze({
      hint: 'Rebut PM: vezi doar câmpurile reale din formularul de neconformități și tabel.',
      items: makeCrudCatalog([
        ['field.data','Câmp Data înregistrării'],
        ['field.nr-reper','Câmp Nr. reper'],
        ['field.reper','Câmp Denumire reper'],
        ['field.cod-defect','Selector Cod defect'],
        ['field.loc-depistare','Câmp Loc depistare'],
        ['field.operator','Câmp Operator'],
        ['field.piese-neconforme','Câmp Piese neconforme'],
        ['field.piese-remaniabile','Câmp Piese remaniabile'],
        ['field.cauza','Câmp Cauză'],
        ['field.actiuni-corective','Câmp Acțiuni corective'],
        ['field.observatii','Câmp Observații']
      ], [
        ['section.table-main','Tabel Rebut PM']
      ])
    }),
    'rebut-pm-helper': Object.freeze({
      hint: 'Helper Rebut PM: coduri defect și liste auxiliare.',
      items: makeCrudCatalog([
        ['field.cod-defect','Câmp Cod defect'],
        ['field.reper','Câmp Reper / categorie'],
        ['field.observatii','Câmp Descriere']
      ], [
        ['section.table-main','Tabel helper rebut PM']
      ])
    }),
    'analiza-rebut-calitate': Object.freeze({
      hint: 'Analiză Rebut Calitate: pagină de analiză unificată pentru tabele și grafice de rebut.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Căutare / filtrare'],
          ['data.import','Import Excel'],
          ['data.export','Export Excel'],
          ['cloud.refresh','Reset date inițiale']
        ], 'action'),
        entries([
          ['section.analiza-pm','Secțiune Analiza Raport PM'],
          ['section.grafic-nc-pm','Secțiune Grafic NC PM'],
          ['section.grafic-rebut-mpi','Secțiune Grafic Rebut MPI'],
          ['section.grafic-rebut-fj','Secțiune Grafic Rebut FJ']
        ], 'section')
      ))
    }),
    'kpi': Object.freeze({
      hint: 'KPI are în principal filtrele, butoanele de export și zona de tabel / grafic.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Filtrare / căutare'],
          ['cloud.refresh','Refresh cloud'],
          ['data.export','Export / PDF']
        ], 'action'),
        entries([
          ['field.data','Câmp Dată'],
          ['field.utilaj','Câmp Utilaj'],
          ['field.operator','Câmp Operator'],
          ['field.reper','Câmp Reper']
        ], 'field'),
        entries([
          ['section.table-main','Tabel KPI'],
          ['section.chart-main','Grafic KPI']
        ], 'section')
      ))
    }),
    'planificare-forja': Object.freeze({
      hint: 'Planificare Forjă: grila mare de planificare, selecția și totalurile.',
      items: uniqueCatalog([].concat(
        entries([
          ['rows.filter','Filtrare / căutare'],
          ['cloud.refresh','Refresh cloud'],
          ['cloud.save','Salvare în cloud'],
          ['data.export','Export date']
        ], 'action'),
        entries([
          ['field.data','Câmp Dată'],
          ['field.reper','Câmp Reper'],
          ['field.debitat','Câmp Debitat disponibil'],
          ['field.comanda','Câmp Comandă'],
          ['field.planificat','Câmp Planificat'],
          ['field.realizat','Câmp Realizat']
        ], 'field'),
        entries([
          ['section.grid-planificare','Grilă planificare'],
          ['section.sum-selectie','Suma selecției'],
          ['section.alert-livrari','Avertizări livrări']
        ], 'section')
      ))
    }),
    'comenzi-livrare': Object.freeze({
      hint: 'Comenzi livrare: tabelul, filtrele și câmpurile de livrare.',
      items: makeCrudCatalog([
        ['field.data-livrare','Câmp Data livrării'],
        ['field.client','Câmp Client'],
        ['field.reper','Câmp Reper'],
        ['field.cantitate','Câmp Cantitate'],
        ['field.transport','Câmp Transport'],
        ['field.observatii','Câmp Observații']
      ], [
        ['section.table-main','Tabel comenzi livrare']
      ])
    }),
    'livrari-zale': Object.freeze({
      hint: 'Livrări zale: tabelul centralizat de livrări, filtrele pe an/lună/reper și import-export Excel.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.data-livrare','Câmp Data livrării'],
        ['field.transport','Câmp Nr. transport'],
        ['field.reper','Câmp Reper'],
        ['field.cantitate','Câmp Cantitate']
      ], [
        ['section.table-main','Tabel livrări zale'],
        ['section.quick-links','Linkuri rapide foi zale']
      ])
    }),
    'centralizator-livrari-zale': Object.freeze({
      hint: 'Centralizator livrări zale: total anual pe reper, pivot lunar pe ani și grafice de livrări.',
      items: makeCrudCatalog([
        ['field.an','Câmp An selectat'],
        ['field.reper','Câmp Reper'],
        ['field.total','Câmp Total livrat']
      ], [
        ['section.table-annual','Tabel anual pe repere'],
        ['section.table-pivot','Tabel livrări lunare pe ani'],
        ['section.chart-monthly','Grafic livrări lunare'],
        ['section.chart-yearly','Grafic totaluri anuale']
      ])
    }),
    'stoc-ramas-teoretic': Object.freeze({
      hint: 'Stoc rămas teoretic: urmărește separat oțelul rămas, debitatele rămase, forjatele rămase și piesele teoretic posibile pe reper.',
      items: makeCrudCatalog([
        ['field.an','Câmp An'],
        ['field.luna','Câmp Lună'],
        ['field.reper','Câmp Reper'],
        ['field.diametru','Câmp Diametru'],
        ['field.calitate','Câmp Calitate'],
        ['field.stoc-otel','Câmp Oțel rămas'],
        ['field.stoc-debitat','Câmp Debitate rămase'],
        ['field.stoc-forjat','Câmp Forjate rămase'],
        ['field.piese-posibile','Câmp Piese posibile']
      ], [
        ['section.table-main','Tabel stoc rămas teoretic'],
        ['section.summary','Sumare stoc teoretic']
      ])
    })
  });

  function buildPatternManifest(pageKey) {
    var key = String(pageKey || '').trim();
    if (!key) return { hint:'', items:[] };
    if (/^inventar-/.test(key)) {
      return {
        hint: 'Pagina de inventar are formularul, filtrele, tabelul principal și eventual sumarul.',
        items: makeCrudCatalog([
          ['field.an','Câmp An'],
          ['field.luna','Câmp Lună'],
          ['field.data','Câmp Dată'],
          ['field.reper','Câmp Reper'],
          ['field.diametru','Câmp Diametru'],
          ['field.calitate','Câmp Calitate'],
          ['field.sarja','Câmp Sarjă'],
          ['field.cantitate','Câmp Cantitate'],
          ['field.kg','Câmp KG'],
          ['field.observatii','Câmp Observații']
        ], [
          ['section.table-main','Tabel inventar'],
          ['section.table-summary','Tabel sumar inventar']
        ])
      };
    }
    if (/^zale-/.test(key)) {
      return {
        hint: 'Paginile Zale au tabelul principal, filtrele și câmpurile de transport / livrare.',
        items: makeCrudCatalog([
          ['field.an','Câmp An'],
          ['field.luna','Câmp Lună'],
          ['field.data-livrare','Câmp Data livrării'],
          ['field.transport','Câmp Nr. transport'],
          ['field.reper','Câmp Reper'],
          ['field.cantitate','Câmp Cantitate'],
          ['field.realizat','Câmp Forjat / realizat'],
          ['field.rebut','Câmp Rebut'],
          ['field.observatii','Câmp Observații']
        ], [
          ['section.table-main','Tabel Urmărire zale']
        ])
      };
    }
    if (/^ambalare-/.test(key)) {
      return {
        hint: 'Paginile de ambalare au tabelul principal și câmpurile de transport / cantitate.',
        items: makeCrudCatalog([
          ['field.an','Câmp An'],
          ['field.luna','Câmp Lună'],
          ['field.data','Câmp Dată'],
          ['field.transport','Câmp Nr. transport'],
          ['field.reper','Câmp Reper'],
          ['field.cantitate','Câmp Cantitate'],
          ['field.operator','Câmp Operator'],
          ['field.observatii','Câmp Observații']
        ], [
          ['section.table-main','Tabel ambalare']
        ])
      };
    }
    return { hint:'Pentru pagina selectată vezi doar elementele reale ale paginii. Dacă lipsește ceva special, îl poți adăuga ca element personalizat.', items: uniqueCatalog(originalGetCatalog(key) || []) };
  }

  function getManifestForPage(pageKey) {
    var key = String(pageKey || '').trim();
    return PAGE_CONTROL_MANIFESTS[key] || buildPatternManifest(key);
  }

  function normalizeText(value) {
    return String(value == null ? '' : value)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function slugKey(value) {
    return normalizeText(value).replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
  }

  RF.getControlCatalogForPage = function (pageKey) {
    return uniqueCatalog((getManifestForPage(pageKey) || {}).items || []);
  };

  RF.getControlManifestInfo = function (pageKey) {
    var manifest = getManifestForPage(pageKey) || { hint:'', items:[] };
    return {
      page_key: String(pageKey || '').trim(),
      hint: String(manifest.hint || '').trim(),
      count: Array.isArray(manifest.items) ? manifest.items.length : 0
    };
  };

  function getElementText(el) {
    if (!el) return '';
    var raw = [
      el.getAttribute && el.getAttribute('data-rf-label'),
      el.getAttribute && el.getAttribute('aria-label'),
      el.getAttribute && el.getAttribute('title'),
      el.value,
      el.innerText,
      el.textContent,
      el.placeholder,
      el.name,
      el.id,
      el.className
    ].filter(Boolean).join(' ');
    return normalizeText(raw);
  }

  function findFieldLabel(el) {
    if (!el) return '';
    var id = el.id ? String(el.id) : '';
    if (id) {
      try {
        var lbl = document.querySelector('label[for="' + CSS.escape(id) + '"]');
        if (lbl && lbl.textContent) return lbl.textContent;
      } catch (_) {}
    }
    var field = el.closest && el.closest('.field, .fltGroup, .formRow, .form-field, .editorRow, .inputWrap, .control-group');
    if (field) {
      var label = field.querySelector('label');
      if (label && label.textContent) return label.textContent;
    }
    var prev = el.previousElementSibling;
    if (prev && prev.tagName === 'LABEL' && prev.textContent) return prev.textContent;
    return '';
  }

  function classifyActionElement(el, pageKey) {
    if (!el) return '';
    var page = String(pageKey || '').trim();
    var text = getElementText(el);
    var href = normalizeText(el.getAttribute && el.getAttribute('href'));
    if (!text && !href) return '';

    if (page === 'helper-data' && text.indexOf('salveaza') >= 0) return 'masterdata.edit';
    if (page === 'index') {
      if (text.indexOf('paleta') >= 0 || text.indexOf('tema') >= 0) return 'dashboard.palette';
      if (text.indexOf('refresh') >= 0 || text.indexOf('reincarca') >= 0 || text.indexOf('actualizeaza') >= 0) return 'dashboard.refresh';
    }
    if (text.indexOf('probleme t t') >= 0 || href.indexOf('tratament termic probleme') >= 0 || href.indexOf('tratament-termic-probleme') >= 0) return 'problems.link';
    if ((text.indexOf('pdf') >= 0 || text.indexOf('fisa') >= 0 || text.indexOf('fise') >= 0) && (text.indexOf('incarca') >= 0 || text.indexOf('upload') >= 0 || text.indexOf('adauga') >= 0)) return 'pdf.upload';
    if ((text.indexOf('pdf') >= 0 || text.indexOf('fisa') >= 0 || text.indexOf('fise') >= 0) && (text.indexOf('descarca') >= 0 || text.indexOf('export') >= 0 || text.indexOf('download') >= 0)) return 'pdf.download';
    if ((text.indexOf('pdf') >= 0 || text.indexOf('fisa') >= 0 || text.indexOf('fise') >= 0) && (text.indexOf('sterge') >= 0 || text.indexOf('elimina') >= 0)) return 'pdf.delete';
    if ((text.indexOf('pdf') >= 0 || text.indexOf('fisa') >= 0 || text.indexOf('fise') >= 0) && (text.indexOf('deschide') >= 0 || text.indexOf('vizual') >= 0 || text.indexOf('open') >= 0)) return 'pdf.open';
    if (text.indexOf('import') >= 0 || text.indexOf('incarca excel') >= 0 || text.indexOf('upload excel') >= 0) return 'data.import';
    if (text.indexOf('export') >= 0 || text.indexOf('descarca') >= 0 || text.indexOf('excel') >= 0 || text.indexOf('pdf') >= 0) return 'data.export';
    if (text.indexOf('sterge') >= 0 || text.indexOf('elimina') >= 0 || text.indexOf('delete') >= 0) return 'rows.delete';
    if ((text.indexOf('sapt') >= 0 && (text.indexOf('ascunde') >= 0 || text.indexOf('arata') >= 0 || text.indexOf('toggle') >= 0)) || text.indexOf('culoare') >= 0 || text.indexOf('culori') >= 0 || text.indexOf('paleta') >= 0) return 'rows.edit';
    if (text.indexOf('edit') >= 0 || text.indexOf('modifica') >= 0) return 'rows.edit';
    if (text.indexOf('filtr') >= 0 || text.indexOf('cauta') >= 0 || text.indexOf('search') >= 0) return 'rows.filter';
    if (text.indexOf('refresh') >= 0 || text.indexOf('sincron') >= 0 || text.indexOf('reincarca') >= 0 || text.indexOf('reintra') >= 0 || text.indexOf('actualizeaza') >= 0) return 'cloud.refresh';
    if (text.indexOf('salveaza') >= 0 || text.indexOf('save') >= 0) return 'cloud.save';
    if (text.indexOf('rand nou') >= 0 || text.indexOf('rind nou') >= 0 || text.indexOf('adauga') >= 0 || text.indexOf('nou') >= 0 || text.indexOf('plus') >= 0) return 'rows.add';
    return '';
  }

  function isFilterField(el) {
    if (!el) return false;
    var text = getElementText(el);
    if (text.indexOf('filtr') >= 0 || text.indexOf('cauta') >= 0 || text.indexOf('search') >= 0) return true;
    return !!(el.closest && el.closest('thead .filters, thead tr.filters, thead tr.colFilters, .filtersBar, .filters, .filterBar, .toolbarFilters, .toolbar-search, .searchBox, .tableFilters, .fltGroup'));
  }

  function inferFieldControlKey(el) {
    if (!el) return '';
    var label = findFieldLabel(el);
    var raw = label || el.getAttribute('data-field-label') || el.name || el.id || el.placeholder || el.getAttribute('data-field') || el.className || '';
    var slug = slugKey(raw);
    if (!slug) return '';
    slug = slug
      .replace(/^txt-?/, '')
      .replace(/^cbo-?/, '')
      .replace(/^inp-?/, '')
      .replace(/^input-?/, '')
      .replace(/^field-?/, '')
      .replace(/^btn-?/, '');
    return 'field.' + slug;
  }

  function markAclNodes(scope, pageKey) {
    var root = scope && scope.querySelectorAll ? scope : document;
    if (String(pageKey || '').trim() === 'login') return root;
    var nodes = root.querySelectorAll('button, a, [role="button"], input, select, textarea, [contenteditable], form');
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      if (el.hasAttribute('data-rf-skip')) continue;
      if (!el.hasAttribute('data-rf-control') && !el.hasAttribute('data-rf-field')) {
        if (el.matches('button, a, [role="button"], input[type="button"], input[type="submit"], input[type="file"]')) {
          var actionKey = classifyActionElement(el, pageKey);
          if (actionKey) {
            el.setAttribute('data-rf-control', actionKey);
          }
        }
        if (!el.hasAttribute('data-rf-control') && (el.matches('.paletteSwatch, .color-swatch-btn, [data-fill-color]') || (el.closest && el.closest('#paletteWrap, #cellColorPalette')))) {
          el.setAttribute('data-rf-control', 'rows.edit');
        }
        if (!el.hasAttribute('data-rf-control') && el.matches('input, select, textarea, [contenteditable]')) {
          if (isFilterField(el)) {
            el.setAttribute('data-rf-control', 'rows.filter');
          } else {
            var fieldKey = inferFieldControlKey(el);
            if (fieldKey) el.setAttribute('data-rf-field', fieldKey);
          }
        }
      }
    }
    return root;
  }

  function stricterDefaultForControl(controlKey, pagePermissions) {
    var perms = pagePermissions || {};
    var key = String(controlKey || '').trim();
    var view = perms.can_view === true;
    if (!key) return { can_view: view, can_use: view, can_edit: perms.can_edit === true };
    if (key === 'rows.add') return { can_view: perms.can_add === true, can_use: perms.can_add === true, can_edit: false };
    if (key === 'modal.open') return { can_view: perms.can_add === true || perms.can_edit === true, can_use: perms.can_add === true || perms.can_edit === true, can_edit: false };
    if (key === 'rows.edit') return { can_view: view, can_use: perms.can_edit === true, can_edit: perms.can_edit === true };
    if (key === 'rows.delete' || key === 'pdf.delete') return { can_view: perms.can_delete === true, can_use: perms.can_delete === true, can_edit: false };
    if (key === 'data.export' || key === 'pdf.download') return { can_view: perms.can_export === true, can_use: perms.can_export === true, can_edit: false };
    if (key === 'data.import' || key === 'pdf.upload') return { can_view: perms.can_import === true || perms.can_add === true, can_use: perms.can_import === true || perms.can_add === true, can_edit: false };
    if (key === 'cloud.save') return { can_view: perms.can_add === true || perms.can_edit === true, can_use: perms.can_add === true || perms.can_edit === true, can_edit: false };
    if (key === 'cloud.refresh' || key === 'rows.filter' || key === 'pdf.open' || key === 'problems.link' || key === 'dashboard.palette' || key === 'dashboard.refresh' || key === 'users.manage') return { can_view: view, can_use: view, can_edit: false };
    if (key.indexOf('field.') === 0 || key.indexOf('pdf.revision.') === 0) return { can_view: view, can_use: perms.can_edit === true, can_edit: perms.can_edit === true };
    if (key === 'permissions.save' || key === 'controls.save' || key === 'masterdata.edit') return { can_view: perms.can_edit === true, can_use: perms.can_edit === true, can_edit: false };
    return { can_view: view, can_use: view, can_edit: perms.can_edit === true };
  }

  RF.resolveControlAccess = async function (pageKey, controlKey, options) {
    var pageAccess = options && options.pageAccess ? options.pageAccess : (originalResolvePageAccess ? await originalResolvePageAccess(pageKey, options) : { permissions:{} });
    var res = originalResolveControlAccess
      ? await originalResolveControlAccess(pageKey, controlKey, Object.assign({}, options || {}, { pageAccess: pageAccess }))
      : { control_key: controlKey, can_view: false, can_use: false, can_edit: false, source: 'deny by default fallback' };
    var source = String(res && res.source || '');
    var explicitUser = /user control permissions|admin/i.test(source);
    if (!explicitUser) {
      var stricter = stricterDefaultForControl(controlKey, pageAccess && pageAccess.permissions ? pageAccess.permissions : {});
      res = Object.assign({}, res || {}, stricter);
      if (!source) res.source = 'page permissions';
    }
    res.allowed = res.can_view === true;
    return res;
  };

  RF.canUseControl = async function (pageKey, controlKey, options) {
    var res = await RF.resolveControlAccess(pageKey, controlKey, options);
    return { allowed: res.can_use === true && res.can_view === true, visible: res.can_view === true, editable: res.can_edit === true, source: res.source || '' };
  };

  function setReadonlyState(el, editable) {
    if (!el) return;
    if (el.matches('input, textarea')) {
      /* schimbăm doar ce diferă: setarea aceleiași valori pe mii de câmpuri forța redesenarea întregii pagini */
      if (editable) {
        if (el.hasAttribute('readonly')) el.removeAttribute('readonly');
        if (el.type !== 'file' && el.disabled) el.disabled = false;
      } else {
        if (!el.hasAttribute('readonly')) el.setAttribute('readonly', 'readonly');
        if (el.type === 'file' && !el.disabled) el.disabled = true;
      }
      return;
    }
    if (el.matches('select')) {
      if (el.disabled !== !editable) el.disabled = !editable;
      return;
    }
    if (el.hasAttribute('contenteditable')) {
      el.setAttribute('contenteditable', editable ? 'true' : 'false');
    }
  }

  RF.applyDomPermissions = async function (pageKey, root, options) {
    if (String(pageKey || '').trim() === 'login') {
      return options && options.pageAccess ? options.pageAccess : { allowed:true, permissions:{} };
    }
    var scope = markAclNodes(root && root.querySelectorAll ? root : document, pageKey);
    var pageAccess = options && options.pageAccess ? options.pageAccess : (originalResolvePageAccess ? await originalResolvePageAccess(pageKey, options) : { permissions:{} });
    var nodes = scope.querySelectorAll('[data-rf-permission],[data-rf-control],[data-rf-field]');
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      var permKey = String(el.getAttribute('data-rf-permission') || '').trim();
      if (permKey) {
        var allowByPage = pageAccess && pageAccess.permissions ? pageAccess.permissions[permKey] === true : false;
        if (!allowByPage) {
          el.style.display = 'none';
          el.setAttribute('aria-hidden', 'true');
          if ('disabled' in el) el.disabled = true;
          continue;
        }
      }
      var controlKey = String(el.getAttribute('data-rf-control') || el.getAttribute('data-rf-field') || '').trim();
      if (!controlKey) continue;
      var controlAccess = await RF.resolveControlAccess(pageKey, controlKey, Object.assign({}, options || {}, { pageAccess: pageAccess }));
      if (controlAccess.can_view !== true) {
        el.style.display = 'none';
        el.setAttribute('aria-hidden', 'true');
        if ('disabled' in el) el.disabled = true;
        setReadonlyState(el, false);
        continue;
      }
      if (el.matches('button, a, [role="button"], input[type="button"], input[type="submit"], input[type="file"]')) {
        if ('disabled' in el && el.disabled !== (controlAccess.can_use !== true)) el.disabled = controlAccess.can_use !== true;
      }
      if (el.matches('input, select, textarea, [contenteditable]')) {
        setReadonlyState(el, controlAccess.can_edit === true || controlKey === 'rows.filter');
      }
    }
    return pageAccess;
  };

  function currentPageKey() {
    if (window.__RF_ACL_PAGE_BOOT__) return window.__RF_ACL_PAGE_BOOT__.pageKey;
    return RF.inferPageKey ? RF.inferPageKey(window.location.pathname || '') : '';
  }

  function currentPageFlags() {
    return window.__RF_ACL_PAGE_BOOT__ || { pageKey: currentPageKey(), controls: {} };
  }

  function elementInEditableGrid(el) {
    return !!(el && el.closest && el.closest('table tbody tr, .tableWrap tbody tr, .table-wrap tbody tr, .grid-card tbody tr, .tableContainer tbody tr, .editableCell, td.editable, .lvRow, .listViewRow'));
  }

  function elementInEditorForm(el) {
    return !!(el && el.closest && el.closest('form, .modal, .modalCard, .editor, .editorPanel, .sheetModal, .dialog, .popup, .drawer, .panelEditor, .formCard'));
  }

  function elementInFilterZone(el) {
    return !!(el && el.closest && el.closest('thead .filters, thead tr.filters, thead tr.colFilters, .filtersBar, .filters, .filterBar, .toolbarFilters, .toolbar-search, .searchBox, .tableFilters, .fltGroup'));
  }

  function installEventGuards() {
    if (window.__RF_ACL_EVENT_GUARDS__) return;
    window.__RF_ACL_EVENT_GUARDS__ = true;

    document.addEventListener('dblclick', function (ev) {
      var state = currentPageFlags();
      var edit = state.controls && state.controls['rows.edit'];
      if (edit && edit.can_use === false && elementInEditableGrid(ev.target)) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    }, true);

    document.addEventListener('click', function (ev) {
      var state = currentPageFlags();
      var edit = state.controls && state.controls['rows.edit'];
      var add = state.controls && state.controls['rows.add'];
      var del = state.controls && state.controls['rows.delete'];
      var save = state.controls && state.controls['cloud.save'];
      var imp = state.controls && state.controls['data.import'];
      var target = ev.target;
      if (edit && edit.can_use === false && target && target.closest && target.closest('.paletteSwatch, .color-swatch-btn, [data-fill-color], [data-rf-control="rows.edit"]')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        return;
      }
      if (((add && add.can_use === false) || (del && del.can_use === false) || (save && save.can_use === false) || (imp && imp.can_use === false)) && target && target.closest && target.closest('[data-rf-control="rows.add"], [data-rf-control="rows.delete"], [data-rf-control="cloud.save"], [data-rf-control="data.import"], [data-rf-control="pdf.upload"]')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    }, true);

    document.addEventListener('submit', function (ev) {
      var form = ev.target;
      if (!form || elementInFilterZone(form)) return;
      var state = currentPageFlags();
      var save = state.controls && state.controls['cloud.save'];
      if (save && save.can_use === false && elementInEditorForm(form)) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    }, true);

    document.addEventListener('beforeinput', function (ev) {
      var target = ev.target;
      var state = currentPageFlags();
      var edit = state.controls && state.controls['rows.edit'];
      if (edit && edit.can_use === false && target && target.hasAttribute && target.hasAttribute('contenteditable')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    }, true);
  }

  async function collectControlSnapshot(pageKey, pageAccess, client) {
    var keys = ['rows.filter','rows.add','rows.edit','rows.delete','data.export','data.import','cloud.refresh','cloud.save','modal.open','pdf.open','pdf.upload','pdf.download','pdf.delete','problems.link'];
    var snapshot = {};
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      snapshot[key] = await RF.resolveControlAccess(pageKey, key, { client: client, pageAccess: pageAccess });
    }
    return snapshot;
  }

  function observeAclMutations(pageKey, client, pageAccess) {
    if (window.__RF_ACL_MUTATION_OBSERVER__) return;
    var timer = null;

    function isRelevantNode(node) {
      if (!node || node.nodeType !== 1) return false;
      try {
        if (node.matches && node.matches('button, a, [role="button"], input, select, textarea, [contenteditable], form, [data-rf-permission], [data-rf-control], [data-rf-field]')) return true;
        if (node.querySelector && node.querySelector('button, a, [role="button"], input, select, textarea, [contenteditable], form, [data-rf-permission], [data-rf-control], [data-rf-field]')) return true;
      } catch (_) {}
      return false;
    }

    function hasRelevantMutation(mutations) {
      for (var i = 0; i < mutations.length; i += 1) {
        var added = mutations[i] && mutations[i].addedNodes ? mutations[i].addedNodes : [];
        for (var j = 0; j < added.length; j += 1) {
          if (isRelevantNode(added[j])) return true;
        }
      }
      return false;
    }

    var observer = new MutationObserver(function (mutations) {
      if (!hasRelevantMutation(mutations || [])) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(async function () {
        timer = null;
        try {
          await RF.applyDomPermissions(pageKey, document, { client: client, pageAccess: pageAccess });
        } catch (_) {}
      }, 900);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.__RF_ACL_MUTATION_OBSERVER__ = observer;
  }

  async function bootstrapPageAcl() {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return;
    var pageKey = currentPageKey();
    if (pageKey === 'login') return;
    if (!pageKey || !originalResolvePageAccess) return;
    var client = window.createRfSupabaseClient ? window.createRfSupabaseClient() : null;
    if (!client) return;
    var pageAccess = await originalResolvePageAccess(pageKey, { client: client });
    if (!pageAccess || pageAccess.allowed !== true) return;
    await RF.applyDomPermissions(pageKey, document, { client: client, pageAccess: pageAccess });
    installEventGuards();
    window.__RF_ACL_PAGE_BOOT__ = {
      pageKey: pageKey,
      pageAccess: pageAccess,
      controls: await collectControlSnapshot(pageKey, pageAccess, client)
    };
    observeAclMutations(pageKey, client, pageAccess);
  }

  if (!window.__RF_ACL_AUTO_BIND__) {
    window.__RF_ACL_AUTO_BIND__ = true;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { bootstrapPageAcl().catch(function () {}); }, { once: true });
    } else {
      bootstrapPageAcl().catch(function () {});
    }
  }
})(window);




(function () {
  'use strict';

  if (window.__RF_DASHBOARD_BACK_BUTTON__) return;
  window.__RF_DASHBOARD_BACK_BUTTON__ = true;

  var EXCLUDED_PAGES = {
    'index': true,
    'login': true,
    'access-gate': true,
    'mfa-setup': true,
    'mfa-verify': true,
    'rapoarte-sectie': true,
    'rapoarte-sectie-forja': true,
    'norme-forja': true
  };

  var OPERATOR_SHEET_PAGES_NO_DASHBOARD = {
    'tratament-termic-fisa-autocontrol-zale': true,
    'operator-debitare': true,
    'operator-debitare-pin': true,
    'magnaflux-operatori': true,
    'forja-ctc-pin': true
  };

  function normalize(value) {
    return String(value == null ? '' : value)
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function normalizeRole(value) {
    return normalize(value).replace(/\s+/g, '-');
  }

  function currentPageKey() {
    var file = '';
    try {
      file = (window.location.pathname.split('/').pop() || '').trim();
    } catch (_) {}
    if (!file) file = 'index.html';
    return normalize(file.replace(/\.html$/i, ''));
  }

  function readStorage(key) {
    try {
      return (window.localStorage && localStorage.getItem(key)) || (window.sessionStorage && sessionStorage.getItem(key)) || '';
    } catch (_) {
      return '';
    }
  }

  function readRoleSync() {
    var boot = window.__RF_ACL_PAGE_BOOT__ || null;
    if (boot && boot.pageAccess && boot.pageAccess.role) return normalizeRole(boot.pageAccess.role);
    if (window.__PAGE_ACCESS__ && window.__PAGE_ACCESS__.role) return normalizeRole(window.__PAGE_ACCESS__.role);
    var role = readStorage('rf_user_role');
    if (role) return normalizeRole(role);
    return '';
  }

  async function resolveRole() {
    var role = readRoleSync();
    if (role) return role;

    try {
      if (window.ERPAuth && typeof window.ERPAuth.getCurrentUserWithRole === 'function') {
        var state = await window.ERPAuth.getCurrentUserWithRole();
        role = normalizeRole(state && state.role);
        if (role) return role;
      }
    } catch (_) {}

    try {
      if (window.ERPAuth && typeof window.ERPAuth.getSession === 'function' && typeof window.ERPAuth.resolveUserRole === 'function') {
        var session = await window.ERPAuth.getSession();
        var user = session && session.user;
        if (user) {
          role = normalizeRole(await window.ERPAuth.resolveUserRole(user));
          if (role) return role;
        }
      }
    } catch (_) {}

    try {
      if (window.RF_ACL && typeof window.RF_ACL.resolveRole === 'function' && window.createRfSupabaseClient) {
        var sb = window.createRfSupabaseClient();
        if (sb && sb.auth && typeof sb.auth.getUser === 'function') {
          var result = await sb.auth.getUser();
          var user2 = result && result.data && result.data.user;
          if (user2) {
            var resolved = await window.RF_ACL.resolveRole(sb, user2);
            role = normalizeRole(resolved && (resolved.role || resolved));
            if (role) return role;
          }
        }
      }
    } catch (_) {}

    return readRoleSync();
  }

  function isOperatorRole(role) {
    role = normalizeRole(role);
    return role === 'operator' ||
      role.indexOf('operator-') === 0 ||
      role.indexOf('-operator') !== -1 ||
      role.indexOf('operator') !== -1;
  }

  function isOperatorSheetPage(pageKey) {
    pageKey = normalize(String(pageKey || '')).replace(/\s+/g, '-');
    /* Operator debitare: butonul Dashboard e ascuns doar pentru contul operatorului (debitare@pre.local);
       admin / șefii care deschid foaia îl văd. */
    if (pageKey === 'operator-debitare') {
      var em = normalize(readStorage('rf_user_email') || readStorage('user_email') || readStorage('email'));
      return !em || em === 'debitare@pre.local';
    }
    return !!OPERATOR_SHEET_PAGES_NO_DASHBOARD[pageKey];
  }

  function isOperatorUiContext() {
    try {
      var txt = normalize((document.getElementById('roleChip') || {}).textContent || '');
      return txt.indexOf('operator') !== -1;
    } catch (_) {
      return false;
    }
  }

  function isOperatorEmailContext() {
    try {
      var email = normalize(readStorage('rf_user_email') || readStorage('user_email') || readStorage('email'));
      return email === 'op@tratament.local' || email.indexOf('@tratament.local') !== -1;
    } catch (_) {
      return false;
    }
  }

  function isDashboardHref(href) {
    href = String(href || '').trim();
    if (!href) return false;
    return /(^|\/)(?:\.\/)?index\.html(?:$|[?#])/i.test(href) || /^(?:\.\/)?index\.html(?:$|[?#])/i.test(href);
  }

  function isDashboardCandidate(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('data-rf-no-dashboard-back')) return false;
    var tag = el.tagName ? el.tagName.toLowerCase() : '';
    if (!/^(a|button|input)$/i.test(tag) && el.getAttribute('role') !== 'button') return false;

    var text = normalize((el.innerText || el.textContent || el.value || el.getAttribute('aria-label') || '').replace(/\s+/g, ' '));
    var href = el.getAttribute('href') || '';
    var onclick = el.getAttribute('onclick') || '';
    var hrefToIndex = isDashboardHref(href);
    var clickToIndex = /index\.html/i.test(onclick);
    var saysDashboard = text.indexOf('dashboard') !== -1;
    var saysBackIndex = text.indexOf('inapoi') !== -1 && text.indexOf('index') !== -1;

    return saysDashboard || saysBackIndex || ((hrefToIndex || clickToIndex) && (text.indexOf('inapoi') !== -1 || text.indexOf('dashboard') !== -1 || text.indexOf('index') !== -1));
  }

  function dashboardCandidates() {
    return Array.prototype.slice.call(document.querySelectorAll('a[href],button,input[type="button"],input[type="submit"],[role="button"]')).filter(isDashboardCandidate);
  }

  function isVisible(el) {
    if (!el || el.getAttribute('aria-hidden') === 'true') return false;
    var style = null;
    try { style = window.getComputedStyle(el); } catch (_) {}
    if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0)) return false;
    return !!(el.offsetWidth || el.offsetHeight || (el.getClientRects && el.getClientRects().length));
  }

  function rememberAndHide(el) {
    if (!el || el.getAttribute('data-rf-dashboard-hidden-by-role') === '1') return;
    el.setAttribute('data-rf-dashboard-hidden-by-role', '1');
    el.setAttribute('data-rf-dashboard-old-display', el.style.display || '');
    el.setAttribute('data-rf-dashboard-old-aria-hidden', el.getAttribute('aria-hidden') || '');
    el.style.display = 'none';
    el.setAttribute('aria-hidden', 'true');
    if ('disabled' in el) {
      el.setAttribute('data-rf-dashboard-old-disabled', el.disabled ? '1' : '0');
      el.disabled = true;
    }
  }

  function restoreIfHiddenByRole(el) {
    if (!el || el.getAttribute('data-rf-dashboard-hidden-by-role') !== '1') return;
    el.style.display = el.getAttribute('data-rf-dashboard-old-display') || '';
    var oldAria = el.getAttribute('data-rf-dashboard-old-aria-hidden') || '';
    if (oldAria) el.setAttribute('aria-hidden', oldAria);
    else el.removeAttribute('aria-hidden');
    if ('disabled' in el && el.getAttribute('data-rf-dashboard-old-disabled') === '0') el.disabled = false;
    el.removeAttribute('data-rf-dashboard-hidden-by-role');
    el.removeAttribute('data-rf-dashboard-old-display');
    el.removeAttribute('data-rf-dashboard-old-aria-hidden');
    el.removeAttribute('data-rf-dashboard-old-disabled');
  }

  function ensureStyle() {
    if (document.getElementById('rf-dashboard-back-style')) return;
    var style = document.createElement('style');
    style.id = 'rf-dashboard-back-style';
    style.textContent = '' +
      '.rf-dashboard-back-auto{' +
        'position:static!important;top:auto!important;right:auto!important;left:auto!important;bottom:auto!important;' +
        'display:inline-flex;align-items:center;justify-content:center;gap:7px;' +
        'height:38px;min-height:38px;padding:0 14px;border-radius:10px;' +
        'border:1px solid #255986;background:#2f6fa9;color:#fff;' +
        'font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:900;' +
        'line-height:1;text-decoration:none;box-shadow:none;white-space:nowrap;' +
        'flex:0 0 auto;align-self:center;margin:0;box-sizing:border-box;' +
      '}' +
      '.rf-dashboard-back-auto:hover{filter:brightness(.96);}' +
      '.kad-dash-home{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;' +
        'height:32px!important;min-height:32px!important;padding:0 12px!important;box-sizing:border-box!important;' +
        'border:1px solid #b9cbe2!important;border-radius:10px!important;background:#ffffff!important;color:#12304f!important;' +
        'font:700 13px/1 Arial,Helvetica,sans-serif!important;text-decoration:none!important;box-shadow:0 1px 2px rgba(16,36,59,.08)!important;' +
        'cursor:pointer;width:auto!important;min-width:0!important;max-width:none!important;letter-spacing:0!important;text-transform:none!important;}' +
      '.kad-dash-home:hover{background:#eef4fb!important;border-color:#8fb0d6!important;}' +
      '.kad-dash-home[aria-hidden="true"]{display:none!important;}' +
      '.kad-dash-home svg{width:16px;height:16px;}' +
      '.rf-dashboard-back-strip{box-sizing:border-box;width:100%;display:flex;justify-content:flex-end;align-items:center;padding:8px 14px 0 14px;position:relative;z-index:1;pointer-events:none;}' +
      '.rf-dashboard-back-strip .rf-dashboard-back-auto{pointer-events:auto;}' +
      '@media (max-width:700px){.rf-dashboard-back-auto{height:34px;min-height:34px;padding:0 10px;font-size:12px;border-radius:9px;}.rf-dashboard-back-strip{padding:8px 10px 0 10px;}}';
    (document.head || document.documentElement).appendChild(style);
  }

  function textOf(el) {
    return normalize((el && (el.innerText || el.textContent || el.value || el.getAttribute('aria-label') || '') || '').replace(/\s+/g, ' '));
  }

  function visibleNearTop(el) {
    if (!isVisible(el)) return false;
    try {
      var r = el.getBoundingClientRect();
      return r && r.top < Math.max(260, Math.round(window.innerHeight * 0.35));
    } catch (_) {
      return true;
    }
  }

  function findDashboardBackHost() {
    var selectors = [
      '.topbar-right','.top-actions','.header-actions','.page-actions','.toolbar-actions','.toolbar-right',
      '.actions','.form-actions','.controls','.btn-row','.buttons','.toolbar','.topbar','header'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var list = Array.prototype.slice.call(document.querySelectorAll(selectors[i]));
      for (var j = 0; j < list.length; j++) {
        var host = list[j];
        if (!host || !visibleNearTop(host)) continue;
        if (host.querySelector && host.querySelector('button,a[href],input[type="button"],input[type="submit"],[role="button"]')) return host;
      }
    }

    var controls = Array.prototype.slice.call(document.querySelectorAll('button,a[href],input[type="button"],input[type="submit"],[role="button"]'));
    for (var k = 0; k < controls.length; k++) {
      var t = textOf(controls[k]);
      if (!visibleNearTop(controls[k])) continue;
      if (t.indexOf('logout') !== -1 || t.indexOf('refresh') !== -1 || t.indexOf('reincarca') !== -1 || t.indexOf('actualizeaza') !== -1) {
        return controls[k].parentElement || null;
      }
    }
    return null;
  }

  var KAD_DASH_HOME_SVG = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>';
  function setDashHomeLook(el) {
    if (!el || el.getAttribute('data-kad-dash-home') === '1') return;
    el.setAttribute('data-kad-dash-home', '1');
    el.innerHTML = KAD_DASH_HOME_SVG + '<span>Dashboard</span>';
    if (!el.getAttribute('title')) el.setAttribute('title', 'Înapoi la Dashboard');
    el.setAttribute('aria-label', 'Înapoi la Dashboard');
    el.classList.add('kad-dash-home');
  }
  /* toate butoanele „Înapoi la Dashboard / ← Dashboard / Dashboard” arată la fel: căsuță + Dashboard */
  function normalizeDashboardButtons() {
    if (!document.body) return;
    var els = document.querySelectorAll('a[href],button');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.getAttribute('data-kad-dash-home') === '1') continue;
      if (el.children.length > 2) continue;
      var t = normalize((el.textContent || '').replace(/\s+/g, ' '));
      if (!/^[^a-z0-9]*(inapoi (la )?)?dashboard[^a-z0-9]*$/.test(t)) continue;
      if (!isDashboardCandidate(el)) continue;
      setDashHomeLook(el);
    }
  }
  function makeAutoButton() {
    var a = document.createElement('a');
    a.className = 'rf-dashboard-back-auto';
    a.href = 'index.html';
    a.setAttribute('data-rf-dashboard-back', 'auto');
    a.textContent = 'Înapoi la Dashboard';
    setDashHomeLook(a);
    return a;
  }

  function insertAutoButtonInHost(host, a) {
    if (!host) return false;
    if (host.querySelector && host.querySelector('.rf-dashboard-back-auto')) return true;
    var controls = Array.prototype.slice.call(host.querySelectorAll('button,a[href],input[type="button"],input[type="submit"],[role="button"]'));
    var before = null;
    for (var i = 0; i < controls.length; i++) {
      var t = textOf(controls[i]);
      if (t.indexOf('logout') !== -1 || t.indexOf('deconect') !== -1 || t.indexOf('iesire') !== -1 || t.indexOf('ieșire') !== -1) {
        before = controls[i];
        break;
      }
    }
    if (before && before.parentNode === host) host.insertBefore(a, before);
    else host.appendChild(a);
    return true;
  }

  function ensureAutoButton() {
    if (document.querySelector('.rf-dashboard-back-auto')) return;
    ensureStyle();
    var a = makeAutoButton();
    var host = findDashboardBackHost();
    if (host && insertAutoButtonInHost(host, a)) return;

    var strip = document.createElement('div');
    strip.className = 'rf-dashboard-back-strip';
    strip.setAttribute('data-rf-dashboard-back-strip', 'auto');
    strip.appendChild(a);
    document.body.insertBefore(strip, document.body.firstChild || null);
  }

  function removeAutoButton() {
    Array.prototype.slice.call(document.querySelectorAll('.rf-dashboard-back-auto')).forEach(function (el) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
    Array.prototype.slice.call(document.querySelectorAll('[data-rf-dashboard-back-strip="auto"]')).forEach(function (el) {
      if (el && el.parentNode && !el.querySelector('.rf-dashboard-back-auto')) el.parentNode.removeChild(el);
    });
  }

  var refreshing = false;
  async function refreshDashboardBackButton() {
    if (refreshing) return;
    var pageKey = currentPageKey();
    if (EXCLUDED_PAGES[pageKey]) return;
    if (!document.body) return;

    refreshing = true;
    try {
      try { ensureStyle(); normalizeDashboardButtons(); } catch (_) {}
      var role = await resolveRole();
      var operator = isOperatorRole(role) || isOperatorSheetPage(pageKey) || isOperatorUiContext() || isOperatorEmailContext();
      var items = dashboardCandidates();

      if (operator) {
        removeAutoButton();
        items.forEach(rememberAndHide);
        return;
      }

      items.forEach(restoreIfHiddenByRole);
      items = dashboardCandidates().filter(function (el) { return !el.classList.contains('rf-dashboard-back-auto'); });
      var hasVisibleExisting = items.some(isVisible);
      if (hasVisibleExisting) removeAutoButton();
      else ensureAutoButton();
    } finally {
      refreshing = false;
    }
  }

  function scheduleRefresh(delay) {
    window.setTimeout(function () { refreshDashboardBackButton().catch(function () {}); }, delay || 0);
  }

  function startDashboardBackButton() {
    scheduleRefresh(0);
    scheduleRefresh(400);
    scheduleRefresh(1200);
    scheduleRefresh(2500);

    try {
      var observer = new MutationObserver(function () { scheduleRefresh(80); });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } catch (_) {}

    window.addEventListener('storage', function (ev) {
      if (!ev || ev.key === 'rf_user_role' || ev.key === 'rf_user_email') scheduleRefresh(0);
    });
    window.addEventListener('focus', function () { scheduleRefresh(0); });
    window.addEventListener('pageshow', function () { scheduleRefresh(0); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startDashboardBackButton, { once: true });
  } else {
    startDashboardBackButton();
  }
})();

/* GLOBAL IDLE AUTO-LOGOUT */
(function(window, document){
  'use strict';

  var IDLE_TIMEOUT_MS = 8 * 60 * 60 * 1000;
  var CHECK_INTERVAL_MS = 15 * 1000;
  var ACTIVITY_THROTTLE_MS = 1500;
  var LAST_ACTIVITY_KEY = 'rf_idle_last_activity_at';
  var LOGOUT_EVENT_KEY = 'rf_idle_logout_event_at';
  var LOGIN_PAGE = 'login.html';
  var EXCLUDED_PAGES = {
    'login': true,
    'access-gate': true
  };

  var started = false;
  var loggingOut = false;
  var activityTimer = null;
  var checkTimer = null;
  var lastActivityWriteAt = 0;

  function now(){ return Date.now ? Date.now() : new Date().getTime(); }

  function pageKey(){
    try{
      var name = String(window.location.pathname || '').split('/').pop() || 'index.html';
      return String(name || 'index.html').split('?')[0].split('#')[0].replace(/\.html$/i, '').toLowerCase() || 'index';
    }catch(_){ return 'index'; }
  }

  function currentFileName(){
    try{
      return String(window.location.pathname || '').split('/').pop() || 'index.html';
    }catch(_){ return 'index.html'; }
  }

  function safeGet(store, key){ try{ return store.getItem(key); }catch(_){ return null; } }
  function safeSet(store, key, value){ try{ store.setItem(key, value); }catch(_){} }
  function safeRemove(store, key){ try{ store.removeItem(key); }catch(_){} }

  function readNumber(key){
    var raw = safeGet(window.localStorage, key) || safeGet(window.sessionStorage, key) || '';
    var value = Number(raw || 0);
    return Number.isFinite(value) ? value : 0;
  }

  function hasAuthToken(){
    try{
      if(safeGet(window.localStorage, 'rf_user_id') || safeGet(window.localStorage, 'rf_user_email')) return true;
      if(safeGet(window.sessionStorage, 'rf_user_id') || safeGet(window.sessionStorage, 'rf_user_email')) return true;
      if(safeGet(window.localStorage, 'rf_uid') || safeGet(window.localStorage, 'rf_email')) return true;
      if(safeGet(window.sessionStorage, 'rf_uid') || safeGet(window.sessionStorage, 'rf_email')) return true;
    }catch(_){}

    try{
      var stores = [window.localStorage, window.sessionStorage];
      for(var s = 0; s < stores.length; s += 1){
        var store = stores[s];
        for(var i = 0; i < store.length; i += 1){
          var key = store.key(i) || '';
          if(key.indexOf('sb-') !== 0 || key.indexOf('-auth-token') === -1) continue;
          var raw = safeGet(store, key);
          if(raw && raw !== 'null' && raw !== 'undefined') return true;
        }
      }
    }catch(_){}
    return false;
  }

  function clearLocalAuthState(){
    ['rf_user_id','rf_user_email','rf_user_role','rf_login_at','rf_uid','rf_email','rf_role','rf_login_ts','rf_force_stay_on_login','rf_acl_denied_message'].forEach(function(key){
      safeRemove(window.localStorage, key);
      safeRemove(window.sessionStorage, key);
    });
  }

  function buildLoginUrl(){
    var url = new URL(LOGIN_PAGE, window.location.href);
    url.searchParams.set('reason', 'idle');
    url.searchParams.set('next', currentFileName());
    url.searchParams.set('t', String(now()));
    return url.toString();
  }

  function redirectToLogin(){
    var target = buildLoginUrl();
    try{ window.location.replace(target); }
    catch(_){ window.location.href = target; }
  }

  function rememberActivity(force){
    var t = now();
    if(!force && t - lastActivityWriteAt < ACTIVITY_THROTTLE_MS) return;
    lastActivityWriteAt = t;
    safeSet(window.localStorage, LAST_ACTIVITY_KEY, String(t));
    safeSet(window.sessionStorage, LAST_ACTIVITY_KEY, String(t));
  }

  function getLastActivity(){
    return readNumber(LAST_ACTIVITY_KEY);
  }

  function shouldLogout(){
    if(!hasAuthToken()) return false;
    var last = getLastActivity();
    if(!last){
      rememberActivity(true);
      return false;
    }
    return now() - last >= IDLE_TIMEOUT_MS;
  }

  function getSupabaseClientForLogout(){
    try{
      if(window.ERPAuth && typeof window.ERPAuth.getSupabaseClient === 'function') return window.ERPAuth.getSupabaseClient();
    }catch(_){}
    try{
      if(window.createRfSupabaseClient && typeof window.createRfSupabaseClient === 'function') return window.createRfSupabaseClient();
    }catch(_){}
    try{
      if(window.supabase && typeof window.supabase.createClient === 'function'){
        var cfg = window.RF_CONFIG || window.ERP_FORJA_CONFIG || window.__ERP_FORJA_CONFIG__ || {};
        var url = String(cfg.SUPABASE_URL || cfg.supabaseUrl || window.RF_SUPABASE_URL || '').trim();
        var key = String(cfg.SUPABASE_ANON_KEY || cfg.supabaseAnonKey || window.RF_SUPABASE_ANON_KEY || '').trim();
        if(url && key) return window.supabase.createClient(url, key, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
      }
    }catch(_){}
    return null;
  }

  async function performIdleLogout(){
    if(loggingOut) return;
    loggingOut = true;
    safeSet(window.localStorage, LOGOUT_EVENT_KEY, String(now()));
    safeRemove(window.localStorage, LAST_ACTIVITY_KEY);
    safeRemove(window.sessionStorage, LAST_ACTIVITY_KEY);

    try{
      if(window.ERPAuth && typeof window.ERPAuth.signOut === 'function'){
        await window.ERPAuth.signOut({ redirectTo: buildLoginUrl() });
        return;
      }
    }catch(_){}

    try{
      var sb = getSupabaseClientForLogout();
      if(sb && sb.auth && typeof sb.auth.signOut === 'function') await sb.auth.signOut();
    }catch(_){}

    clearLocalAuthState();
    redirectToLogin();
  }

  function checkIdle(){
    if(EXCLUDED_PAGES[pageKey()]) return;
    if(shouldLogout()) performIdleLogout();
  }

  function onActivity(){
    if(loggingOut || EXCLUDED_PAGES[pageKey()]) return;
    if(shouldLogout()){
      performIdleLogout();
      return;
    }
    rememberActivity(false);
  }

  function onStorage(event){
    if(!event) return;
    if(event.key === LOGOUT_EVENT_KEY && event.newValue){
      performIdleLogout();
    }
  }

  function start(){
    if(started || EXCLUDED_PAGES[pageKey()]) return;
    started = true;
    if(!getLastActivity()) rememberActivity(true);

    ['mousedown','mousemove','keydown','wheel','scroll','touchstart','pointerdown'].forEach(function(type){
      window.addEventListener(type, onActivity, { passive:true, capture:true });
    });
    window.addEventListener('focus', onActivity);
    window.addEventListener('pageshow', onActivity);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', function(){ if(document.hidden !== true) onActivity(); });

    checkTimer = window.setInterval(checkIdle, CHECK_INTERVAL_MS);
    activityTimer = window.setInterval(function(){
      if(document.hidden !== true) checkIdle();
    }, CHECK_INTERVAL_MS);
    checkIdle();
  }

  window.RF_IDLE_LOGOUT = {
    timeoutMs: IDLE_TIMEOUT_MS,
    reset: function(){ rememberActivity(true); },
    check: checkIdle,
    logoutNow: performIdleLogout
  };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once:true });
  else start();
})(window, document);



/* === K.A.D PWA GLOBAL BOOTSTRAP === */
(function(window, document){
  'use strict';
  if (!window || !document) return;

  var APP_TITLE = 'K.A.D';
  var THEME_COLOR = '#163a5b';
  var MANIFEST_HREF = '/site.webmanifest';
  var SERVICE_WORKER_HREF = '/service-worker.js';

  function head(){ return document.head || document.getElementsByTagName('head')[0]; }

  function ensureMeta(name, content){
    var h = head();
    if (!h) return;
    var selector = 'meta[name="' + name.replace(/"/g, '\\"') + '"]';
    var node = h.querySelector(selector);
    if (!node) {
      node = document.createElement('meta');
      node.setAttribute('name', name);
      h.appendChild(node);
    }
    node.setAttribute('content', content);
  }

  function ensureLink(rel, href, attrs){
    var h = head();
    if (!h) return;
    var relSafe = rel.replace(/"/g, '\\"');
    var node = h.querySelector('link[rel="' + relSafe + '"]');
    if (!node) {
      node = document.createElement('link');
      node.setAttribute('rel', rel);
      h.appendChild(node);
    }
    node.setAttribute('href', href);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach(function(key){
        node.setAttribute(key, attrs[key]);
      });
    }
  }

  function ensurePwaHead(){
    ensureLink('manifest', MANIFEST_HREF, { crossorigin: 'use-credentials' });
    ensureLink('apple-touch-icon', '/apple-touch-icon.png?v=20261205d');
    ensureLink('icon', '/favicon-32x32.png?v=20261205d', { type: 'image/png', sizes: '32x32' });
    ensureMeta('theme-color', THEME_COLOR);
    ensureMeta('application-name', APP_TITLE);
    ensureMeta('mobile-web-app-capable', 'yes');
    ensureMeta('apple-mobile-web-app-capable', 'yes');
    ensureMeta('apple-mobile-web-app-title', APP_TITLE);
    ensureMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
  }

  function registerServiceWorker(){
    try {
      if (!('serviceWorker' in navigator)) return;
      if (window.location && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') return;
      navigator.serviceWorker.register(SERVICE_WORKER_HREF, { scope: '/' }).catch(function(err){
        if (window.console && console.warn) console.warn('K.A.D service worker registration failed:', err);
      });
    } catch (err) {
      if (window.console && console.warn) console.warn('K.A.D service worker registration unavailable:', err);
    }
  }

  var deferredInstallPrompt = null;
  var INSTALL_DISMISS_KEY = 'kad_pwa_install_dismissed_until_v1';
  var INSTALL_BANNER_ID = 'kadPwaInstallBanner';

  function isStandaloneMode(){
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator && window.navigator.standalone === true) return true;
      if (window.kadDesktop || /KAD-Desktop\//.test(navigator.userAgent || '')) return true;
    } catch (_) {}
    return false;
  }

  function isIosDevice(){
    try {
      var ua = String(window.navigator && window.navigator.userAgent || '').toLowerCase();
      var platform = String(window.navigator && window.navigator.platform || '').toLowerCase();
      var maxTouch = Number(window.navigator && window.navigator.maxTouchPoints || 0);
      return /iphone|ipad|ipod/.test(ua) || (platform === 'macintel' && maxTouch > 1);
    } catch (_) {
      return false;
    }
  }

  function storageGet(key){
    try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch (_) { return null; }
  }

  function storageSet(key, value){
    try { if (window.localStorage) window.localStorage.setItem(key, value); } catch (_) {}
  }

  function wasInstallDismissed(){
    var raw = storageGet(INSTALL_DISMISS_KEY);
    var until = raw ? Number(raw) : 0;
    return until && Date.now() < until;
  }

  function dismissInstallBanner(days){
    var d = Number(days || 7);
    storageSet(INSTALL_DISMISS_KEY, String(Date.now() + d * 24 * 60 * 60 * 1000));
    hideInstallBanner();
  }

  function hideInstallBanner(){
    var existing = document.getElementById(INSTALL_BANNER_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function ensureInstallBannerStyle(){
    if (document.getElementById('kadPwaInstallBannerStyle')) return;
    var style = document.createElement('style');
    style.id = 'kadPwaInstallBannerStyle';
    style.textContent = [
      '#'+INSTALL_BANNER_ID+'{position:fixed;right:16px;bottom:16px;z-index:2147483000;box-sizing:border-box;width:min(360px,calc(100vw - 24px));font-family:Inter,Segoe UI,Arial,sans-serif;background:linear-gradient(135deg,#0f2740,#163a5b);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:16px;box-shadow:0 16px 42px rgba(0,0,0,.32);padding:14px 14px 12px 14px;display:flex;gap:12px;align-items:flex-start;}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-icon{width:38px;height:38px;border-radius:10px;flex:0 0 auto;background:#0b1726;object-fit:cover;border:1px solid rgba(255,255,255,.22);}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-body{min-width:0;flex:1 1 auto;}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-title{font-size:14px;font-weight:800;line-height:1.2;margin:0 0 4px 0;}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-text{font-size:12px;line-height:1.35;margin:0;color:rgba(255,255,255,.86);}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-actions{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;}',
      '#'+INSTALL_BANNER_ID+' button{font:inherit;border:0;border-radius:999px;padding:7px 11px;cursor:pointer;font-size:12px;font-weight:800;}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-install{background:#f7b733;color:#071421;}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-later{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.18);}',
      '#'+INSTALL_BANNER_ID+' .kad-pwa-close{position:absolute;top:6px;right:8px;background:transparent;color:rgba(255,255,255,.72);border:0;font-size:18px;line-height:1;padding:3px 6px;}',
      '@media(max-width:640px){#'+INSTALL_BANNER_ID+'{left:12px;right:12px;bottom:12px;width:auto;border-radius:14px;}}',
      '@media print{#'+INSTALL_BANNER_ID+'{display:none!important;}}'
    ].join('\n');
    (head() || document.documentElement).appendChild(style);
  }

  function createInstallBanner(mode){
    if (isStandaloneMode() || wasInstallDismissed()) return;
    if (!document.body) return;
    if (document.getElementById(INSTALL_BANNER_ID)) return;

    ensureInstallBannerStyle();

    var isIos = mode === 'ios';
    var box = document.createElement('div');
    box.id = INSTALL_BANNER_ID;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.innerHTML = '' +
      '<button type="button" class="kad-pwa-close" aria-label="Închide">×</button>' +
      '<img class="kad-pwa-icon" src="/kad-app3-192.png" alt="K.A.D">' +
      '<div class="kad-pwa-body">' +
        '<p class="kad-pwa-title">Instalează K.A.D ca aplicație</p>' +
        '<p class="kad-pwa-text">' + (isIos ? 'Pe iPhone: apasă Share, apoi Add to Home Screen.' : 'Deschide K.A.D direct de pe telefon sau desktop, fără să cauți site-ul în browser.') + '</p>' +
        '<div class="kad-pwa-actions">' +
          '<button type="button" class="kad-pwa-install">' + (isIos ? 'Am înțeles' : 'Instalează') + '</button>' +
          '<button type="button" class="kad-pwa-later">Nu acum</button>' +
        '</div>' +
      '</div>';

    var closeBtn = box.querySelector('.kad-pwa-close');
    var laterBtn = box.querySelector('.kad-pwa-later');
    var installBtn = box.querySelector('.kad-pwa-install');

    function closeForNow(){ dismissInstallBanner(7); }
    if (closeBtn) closeBtn.addEventListener('click', closeForNow);
    if (laterBtn) laterBtn.addEventListener('click', closeForNow);

    if (installBtn) {
      installBtn.addEventListener('click', function(){
        if (isIos) {
          dismissInstallBanner(14);
          return;
        }
        if (!deferredInstallPrompt || typeof deferredInstallPrompt.prompt !== 'function') {
          dismissInstallBanner(2);
          return;
        }
        installBtn.disabled = true;
        installBtn.textContent = 'Se deschide...';
        try {
          deferredInstallPrompt.prompt();
          Promise.resolve(deferredInstallPrompt.userChoice).then(function(choice){
            var outcome = choice && choice.outcome;
            deferredInstallPrompt = null;
            if (outcome === 'accepted') hideInstallBanner();
            else dismissInstallBanner(7);
          }).catch(function(){
            deferredInstallPrompt = null;
            dismissInstallBanner(2);
          });
        } catch (_) {
          deferredInstallPrompt = null;
          dismissInstallBanner(2);
        }
      });
    }

    document.body.appendChild(box);
  }

  function scheduleInstallBanner(mode){
    window.setTimeout(function(){
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function(){ createInstallBanner(mode); }, { once:true });
      } else {
        createInstallBanner(mode);
      }
    }, 1200);
  }

  function bootInstallPrompt(){
    try {
      if (isStandaloneMode() || wasInstallDismissed()) return;

      window.addEventListener('beforeinstallprompt', function(event){
        event.preventDefault();
        deferredInstallPrompt = event;
        scheduleInstallBanner('prompt');
      });

      window.addEventListener('appinstalled', function(){
        deferredInstallPrompt = null;
        hideInstallBanner();
      });

      if (isIosDevice()) {
        scheduleInstallBanner('ios');
      }
    } catch (err) {
      if (window.console && console.warn) console.warn('K.A.D install prompt unavailable:', err);
    }
  }

  function bootPwa(){
    ensurePwaHead();
    bootInstallPrompt();
    if (document.readyState === 'complete') registerServiceWorker();
    else window.addEventListener('load', registerServiceWorker, { once:true });
  }

  bootPwa();
})(window, document);
/* === END K.A.D PWA GLOBAL BOOTSTRAP === */

/* === K.A.D GLOBAL FAVORITE PAGES BAR === */
(function(window, document){
  'use strict';
  if (!window || !document || window.RF_FAVORITES) return;

  var FAVORITE_PAGES_STORAGE_KEY = 'user_fav_pages_v1';
  var RECENT_PAGES_STORAGE_KEY = 'user_recent_pages_v1';
  var MAX_FAVORITE_PAGES = 20;
  var EXCLUDED_FAV_BAR_PAGES = {
    'zale-wip': true,
    'registru-ambalare': true,
    'index': true,
    'pregatire-sdv': true,
    'program-sdv': true,
    'login': true,
    'access-gate': true,
    'mfa-setup': true,
    'mfa-verify': true,
    'forja-ctc-pin': true,
    'operator-debitare-pin': true
  };

  var DEFAULT_LABELS = {
    'raport-forja': 'Raport forja',
    'numeralkod': 'NUMERALKOD',
    'intrari-otel': 'INTRĂRI OȚEL',
    'debitate': 'DEBITATE',
    'operator-debitare': 'OPERATOR DEBITARE',
    'forjate': 'FORJATE',
    'eficienta': 'EFICIENȚĂ',
    'program-utilaje': 'PROGRAM UTILAJE',
    'stoc-initial-otel': 'STOC INIȚIAL OȚEL',
    'inventar-otel': 'INVENTAR OȚEL',
    'inventar-debitat': 'INVENTAR DEBITAT',
    'inventar-forjat': 'INVENTAR FORJAT',
    'stoc-ramas-teoretic': 'STOC RĂMAS TEORETIC',
    'predari-forja': 'PREDĂRI FORJĂ',
    'comenzi-otel': 'MRC',
    'piese-ramase-forjate': 'PIESE RĂMASE FORJATE',
    'urmarire-utilaje': 'URMĂRIRE UTILAJE',
    'livrari-zale': 'LIVRĂRI ZALE',
    'centralizator-livrari-zale': 'CENTRALIZATOR LIVRĂRI',
    'zale-9k-6628-29': '9K-6628/29',
    'zale-229-6909-10': '229-6909/10',
    'zale-503-0761-62': '503-0761/62',
    'zale-106-1625-26': '106-1625/26',
    'zale-378-8241-42': '378-8241/42',
    'zale-248-2307-08': '248-2307/08',
    'zale-417-3595-96': '417-3595/96',
    'zale-418-2091-92': '418-2091/92',
    'ambalare-9k-6628-29': 'AMBALARE 9K-6628/29',
    'ambalare-229-6909-10': 'AMBALARE 229-6909/10',
    'ambalare-503-0761-62': 'AMBALARE 503-0761/62',
    'ambalare-106-1625-26': 'AMBALARE 106-1625/26',
    'ambalare-378-8241-42': 'AMBALARE 378-8241/42',
    'ambalare-248-2307-08': 'AMBALARE 248-2307/08',
    'ambalare-417-3595-96': 'AMBALARE 417-3595/96',
    'ambalare-418-2091-92': 'AMBALARE 418-2091/92',
    'plan-livrari': 'PLAN LIVRĂRI',
    'planificare-prelucrari': 'PLANIFICARE PRELUCRĂRI',
    'inventar-prelucrari': 'INVENTAR PRELUCRĂRI',
    'stoc-consum-scule': 'STOC ȘI CONSUM SCULE',
    'stoc-scule-reascutite': 'STOC SCULE REASCUȚITE',
    'raport-pm': 'RAPORT PM',
    'raport-pm-operatori': 'RAPORT ZILNIC OPERATORI PM',
    'tratament-termic-rapoarte': 'RAPOARTE T.T',
    'tratament-termic-probleme': 'PROBLEME T.T',
    'tratament-termic-fise-tehnologice': 'FIȘE TEHNOLOGICE T.T',
    'tratament-termic-fisa-autocontrol-zale': 'FIȘĂ AUTOCONTROL T.T',
    'urmarire-temperaturi-tt': 'URMĂRIRE TEMPERATURI TT',
    'tratament-termic-documente': 'RAPOARTE EXCEL / WORD T.T',
    'magnaflux': 'MAGNAFLUX',
    'magnaflux-operatori': 'MAGNAFLUX OPERATORI',
    'magnaflux-calendar': 'MAGNAFLUX CALENDAR',
    'duritate': 'DURITATE',
    'capabilitate-proces-forjare': 'CAPABILITATE PROCES FORJARE',
    'capabilitate-proces-prelucrari': 'CAPABILITATE PROCES PRELUCRĂRI',
    'fisa-control-ctc-forja': 'FIȘĂ CONTROL CTC FORJĂ',
    'probleme-ctc-forja': 'PROBLEME CTC FORJĂ',
    'rebut': 'REBUT',
    'rebut-pm': 'REBUT PM',
    'rebut-pm-helper': 'REBUT PM HELPER',
    'rebut-pm-operatori': 'REBUT PM OPERATORI',
    'analiza-rebut-calitate': 'ANALIZĂ REBUT CALITATE',
    'probleme-raportate': 'PROBLEME RAPORTATE',
    'urmarire-actiuni-progres': 'URMĂRIRE ACȚIUNI ȘI PROGRES',
    'imbunatatire-continua': 'ÎMBUNĂTĂȚIRE CONTINUĂ',
    'investitii': 'INVESTIȚII',
    'kpi': 'KPI PRODUCȚIE',
    'kpi-livrari': 'KPI LIVRĂRI',
    'planificare-forja': 'PLANIFICARE FORJĂ',
    'plan-necesar-piese': 'PLAN NECESAR PIESE',
    'comenzi-livrare': 'COMENZI LIVRARE',
    'lista-vanzari': 'LISTA VÂNZĂRI',
    'pontaj-forja': 'PONTAJ FORJA',
    'pontaj-sef-echipa': 'PONTAJ ȘEF ECHIPĂ',
    'pontaj-mecanici': 'PONTAJ MECANICI',
    'pontaj-ctc': 'PONTAJ CTC',
    'pontaj-prelucrari-mecanice': 'PONTAJ PRELUCRĂRI MECANICE',
    'raport-forja-operatori-ore': 'ORE OPERATORI FORJĂ',
    'activitate-operatori-forja': 'ACTIVITATE OPERATORI FORJĂ',
    'bonus-lunar': 'BONUS LUNAR',
    'bonus-lunar-norme': 'NORME BONUS LUNAR',
    'calendar-operatori': 'CALENDAR OPERATORI',
    'fisa-evaluare-angajati': 'FIȘĂ EVALUARE ANGAJAȚI',
    'stoc-matrite': 'STOC MATRIȚE',
    'urmarire-matrite': 'URMĂRIRE MATRIȚE',
    'progres-matrite': 'PROGRES MATRIȚE',
    'utilaje-matrite': 'UTILAJE MATRIȚE',
    'repere-matrite': 'REPERE MATRIȚE',
    'registru-mentenanta': 'REGISTRU MENTENANȚĂ',
    'mentenanta-preventiva': 'MENTENANȚĂ PREVENTIVĂ',
    'mentenanta-utilaje': 'MENTENANȚĂ UTILAJE',
    'inductoare': 'INDUCTOARE',
    'manual-cm-315t': 'MANUAL CM 3.15 T',
    'manual-cm-25t': 'MANUAL CM 2.5 T',
    'instructiuni-forjare': 'INSTRUCȚIUNI FORJARE',
    'instructiuni-ambalare': 'INSTRUCȚIUNI AMBALARE',
    'ax-526-9278': 'AX-526-9278',
    'ambalare-ax-526-9278': 'AMBALARE AX-526-9278',
    'helper': 'HELPER',
    'helper-data': 'HELPER-DATA',
    'helper-acl': 'HELPER-ACL',
    'arhiva-documente': 'ARHIVĂ DOCUMENTE',
    'backup-date-kad': 'BACKUP DATE K.A.D'
  };

  function getCurrentPageKey(){
    try {
      var path = String(window.location && window.location.pathname || '');
      var file = path.split('/').pop() || 'index.html';
      return String(file).replace(/\.html$/i, '').toLowerCase() || 'index';
    } catch (_) {
      return 'index';
    }
  }

  function escapeHtml(val){
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getHiddenButtonSet(){
    try {
      var raw = (window.sessionStorage && window.sessionStorage.getItem('rf_hidden_index_buttons'))
        || (window.localStorage && window.localStorage.getItem('rf_hidden_index_buttons'));
      if (!raw) return new Set();
      var parsed = JSON.parse(raw);
      var arr = parsed && Array.isArray(parsed.hidden) ? parsed.hidden : [];
      return new Set(arr.map(function(v){ return String(v || '').trim().toLowerCase(); }).filter(Boolean));
    } catch (_) {
      return new Set();
    }
  }

  function readFavoriteKeys(){
    try {
      var raw = (window.localStorage && window.localStorage.getItem(FAVORITE_PAGES_STORAGE_KEY))
        || (window.sessionStorage && window.sessionStorage.getItem(FAVORITE_PAGES_STORAGE_KEY));
      if (!raw) return [];
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      var seen = Object.create(null);
      var out = [];
      for (var i = 0; i < list.length; i += 1) {
        var k = String(list[i] || '').trim().toLowerCase();
        if (!k || k.indexOf('group-') === 0 || EXCLUDED_FAV_BAR_PAGES[k] || seen[k]) continue;
        seen[k] = true;
        out.push(k);
      }
      return out;
    } catch (_) {
      return [];
    }
  }

  function writeFavoriteKeys(keys){
    var clean = [];
    var seen = Object.create(null);
    (Array.isArray(keys) ? keys : []).forEach(function(k){
      var key = String(k || '').trim().toLowerCase();
      if (!key || key.indexOf('group-') === 0 || EXCLUDED_FAV_BAR_PAGES[key] || seen[key]) return;
      seen[key] = true;
      clean.push(key);
    });
    var serialized = JSON.stringify(clean.slice(0, MAX_FAVORITE_PAGES));
    try { if (window.localStorage) window.localStorage.setItem(FAVORITE_PAGES_STORAGE_KEY, serialized); } catch (_) {}
    try { if (window.sessionStorage) window.sessionStorage.setItem(FAVORITE_PAGES_STORAGE_KEY, serialized); } catch (_) {}
    return clean;
  }

  function getPageLabelByKey(pageKey){
    var key = String(pageKey || '').trim().toLowerCase();
    if (!key) return '';
    if (DEFAULT_LABELS[key]) return DEFAULT_LABELS[key];
    try {
      if (window.RF_APP_REGISTRY && typeof window.RF_APP_REGISTRY.getManagedPageEntries === 'function') {
        var entries = window.RF_APP_REGISTRY.getManagedPageEntries();
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i] && String(entries[i].page_key || '').toLowerCase() === key && entries[i].page_name) {
            return String(entries[i].page_name);
          }
        }
      }
    } catch (_) {}
    try {
      if (window.RF_ACL && window.RF_ACL.PAGE_MAP && window.RF_ACL.PAGE_MAP[key]) {
        return String(window.RF_ACL.PAGE_MAP[key]);
      }
    } catch (_) {}
    if (key === getCurrentPageKey()) {
      var title = String(document.title || '').replace(/\s*[-–|]\s*K\.A\.D.*$/i, '').trim();
      if (title) return title;
    }
    return key.toUpperCase();
  }

  function recordRecentVisit(pageKey){
    var key = String(pageKey || '').trim().toLowerCase();
    if (!key || key.indexOf('group-') === 0 || EXCLUDED_FAV_BAR_PAGES[key]) return;
    var label = getPageLabelByKey(key);
    var href = key + '.html';
    try {
      var raw = (window.localStorage && window.localStorage.getItem(RECENT_PAGES_STORAGE_KEY))
        || (window.sessionStorage && window.sessionStorage.getItem(RECENT_PAGES_STORAGE_KEY));
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) list = [];
      var filtered = list.filter(function(item){ return item && String(item.key || '').toLowerCase() !== key; });
      filtered.unshift({ key: key, label: label, href: href });
      var serialized = JSON.stringify(filtered.slice(0, 6));
      try { if (window.localStorage) window.localStorage.setItem(RECENT_PAGES_STORAGE_KEY, serialized); } catch (_) {}
      try { if (window.sessionStorage) window.sessionStorage.setItem(RECENT_PAGES_STORAGE_KEY, serialized); } catch (_) {}
    } catch (_) {}
  }

  function toggleFavoriteKey(pageKey){
    var key = String(pageKey || '').trim().toLowerCase();
    if (!key || key.indexOf('group-') === 0 || EXCLUDED_FAV_BAR_PAGES[key]) return false;
    var list = readFavoriteKeys();
    var idx = list.indexOf(key);
    var added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(key);
      added = true;
    }
    writeFavoriteKeys(list);
    refreshGlobalFavoritesUI();
    return added;
  }

  function ensureFavBarStyle(){
    if (document.getElementById('kadGlobalFavBarStyle')) return;
    var style = document.createElement('style');
    style.id = 'kadGlobalFavBarStyle';
    style.textContent = [
      '#kadGlobalFavBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 10px;margin:2px 0 4px 0;background:rgba(255,255,255,.52);border:1px solid rgba(35,56,85,.22);border-radius:12px;box-shadow:0 2px 8px rgba(15,32,56,.06);font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif;font-size:12px;line-height:1.2;z-index:35;position:relative;box-sizing:border-box;width:100%;flex:0 0 auto !important;}',
      '#kadGlobalFavBar.is-inline-alert-row{width:auto;flex:1 1 auto !important;margin:0 auto 0 0;background:rgba(255,255,255,.46);padding:5px 10px;}',
      '#kadGlobalFavBar *{box-sizing:border-box;}',
      '.kad-gfav-actions{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;}',
      '.kad-gfav-pin{appearance:none;display:inline-flex;align-items:center;gap:5px;min-height:32px;height:32px;padding:0 12px;border-radius:10px;border:1px solid rgba(35,56,85,.32);background:rgba(255,255,255,.88);color:#0b1f46;font-family:inherit;font-size:12px;font-weight:800;text-decoration:none;cursor:pointer;white-space:nowrap;box-shadow:0 1px 0 rgba(0,0,0,.08);transition:transform .12s ease,background .12s ease,border-color .12s ease,box-shadow .12s ease;}',
      '.kad-gfav-pin:hover{transform:translateY(-1px);background:#fff;border-color:rgba(35,56,85,.55);box-shadow:0 3px 8px rgba(0,0,0,.10);}',
      '.kad-gfav-pin.is-fav{border-color:rgba(217,119,6,.72);background:linear-gradient(180deg,#fff3cd,#ffe082);color:#5c3400;}',
      '.kad-gfav-sep{width:1px;height:20px;background:rgba(35,56,85,.22);flex:0 0 auto;}',
      '.kad-gfav-label{font-size:11px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;color:#1e293b;display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;user-select:none;}',
      '.kad-gfav-list{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:1 1 auto;min-width:0;}',
      '.kad-gfav-chip{display:inline-flex;align-items:center;gap:6px;min-height:32px;height:32px;padding:0 12px;border-radius:10px;border:1px solid rgba(180,83,9,.55);background:linear-gradient(180deg,#fff8e1,#ffe082);color:#3b2000;font-family:inherit;font-size:12px;font-weight:800;letter-spacing:.02em;text-decoration:none;white-space:nowrap;box-shadow:0 1px 0 rgba(0,0,0,.08);transition:transform .12s ease,background .12s ease,border-color .12s ease,box-shadow .12s ease;}',
      '.kad-gfav-chip:hover{transform:translateY(-1px);border-color:rgba(180,83,9,.88);background:linear-gradient(180deg,#ffe082,#ffd54f);color:#271400;box-shadow:0 4px 10px rgba(180,83,9,.18);}',
      '.kad-gfav-chip.is-current{border-color:#1d4ed8;background:linear-gradient(180deg,#dbeafe,#bfdbfe);color:#1e3a8a;box-shadow:inset 0 0 0 1px rgba(29,78,216,.32);}',
      '.kad-gfav-chip .kad-gfav-star{color:#d97706;font-size:13px;line-height:1;}',
      '.kad-gfav-chip.is-current .kad-gfav-star{color:#1d4ed8;}',
      '.kad-gfav-empty{font-size:12px;font-weight:700;color:#334155;}',
      '@media (max-width:640px){#kadGlobalFavBar{padding:6px 8px;gap:6px;}.kad-gfav-label{display:none;}}',
      '@media print{#kadGlobalFavBar{display:none !important;}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function placeFavBar(bar){
    var alertRow = document.querySelector('.topbar > .top-alert-row');
    if (alertRow) {
      bar.classList.add('is-inline-alert-row');
      if (bar.parentNode !== alertRow || alertRow.firstChild !== bar) {
        alertRow.insertBefore(bar, alertRow.firstChild);
      }
      return;
    }
    bar.classList.remove('is-inline-alert-row');
    var topbarSelectors = [
      '.page > .topbar',
      '.page > header.topbar',
      '.page > .header',
      '.page > .deptHeader',
      '.app > .topbar',
      '.app > header.topbar',
      '.wrap > .topbar',
      '.kad-shell-page-content > .topbar',
      'body > .topbar',
      'header.topbar',
      '.topbar',
      '.deptHeader'
    ];
    for (var i = 0; i < topbarSelectors.length; i += 1) {
      var topEl = document.querySelector(topbarSelectors[i]);
      if (topEl && topEl.parentNode) {
        if (topEl.nextElementSibling !== bar) {
          topEl.insertAdjacentElement('afterend', bar);
        }
        return;
      }
    }
    var host = document.querySelector('.page') || document.querySelector('.kad-shell-page-content') || document.body;
    if (bar.parentNode !== host || host.firstChild !== bar) {
      host.insertBefore(bar, host.firstChild);
    }
  }

  function renderGlobalFavBar(){
    var currentKey = getCurrentPageKey();
    if (EXCLUDED_FAV_BAR_PAGES[currentKey]) return;
    if (!document.body) return;

    ensureFavBarStyle();

    var bar = document.getElementById('kadGlobalFavBar');
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = 'kadGlobalFavBar';
      bar.className = 'kad-global-fav-bar noPrint';
      bar.setAttribute('aria-label', 'Pagini favorite K.A.D');
      bar.setAttribute('data-acl-filter', '1');
    }
    placeFavBar(bar);

    var hiddenSet = getHiddenButtonSet();
    var favKeys = readFavoriteKeys().filter(function(k){ return !hiddenSet.has(k); });
    var isCurrentFav = favKeys.indexOf(currentKey) >= 0;

    var pinTitle = isCurrentFav
      ? 'Scoate pagina curentă (' + getPageLabelByKey(currentKey) + ') de la Favorite'
      : 'Fixează pagina curentă (' + getPageLabelByKey(currentKey) + ') în bara de Favorite';
    var pinLabel = isCurrentFav ? '★ Favorită' : '☆ + Favorite';

    var chipsHtml = '';
    if (favKeys.length) {
      chipsHtml = favKeys.map(function(k){
        var label = getPageLabelByKey(k);
        var href = k + '.html';
        var activeCls = k === currentKey ? ' is-current' : '';
        return '<a class="kad-gfav-chip' + activeCls + '" data-acl-filter="1" data-fav-page-key="' + escapeHtml(k) + '" href="' + escapeHtml(href) + '" title="Deschide ' + escapeHtml(label) + '">'
          + '<span class="kad-gfav-star" aria-hidden="true">★</span>'
          + '<span>' + escapeHtml(label) + '</span>'
          + '</a>';
      }).join('');
    } else {
      chipsHtml = '<span class="kad-gfav-empty">Nicio foaie favorită selectată — apasă pe „☆ + Favorite” sau pe ★ în Index.</span>';
    }

    bar.innerHTML = ''
      + '<div class="kad-gfav-actions" data-acl-filter="1">'
      +   '<button type="button" class="kad-gfav-pin' + (isCurrentFav ? ' is-fav' : '') + '" id="kadGlobalFavToggleBtn" data-acl-filter="1" title="' + escapeHtml(pinTitle) + '">' + escapeHtml(pinLabel) + '</button>'
      + '</div>'
      + '<span class="kad-gfav-sep" aria-hidden="true"></span>'
      + '<span class="kad-gfav-label" aria-hidden="true">★ Favorite:</span>'
      + '<div class="kad-gfav-list" id="kadGlobalFavList" data-acl-filter="1">' + chipsHtml + '</div>';

    var pinBtn = bar.querySelector('#kadGlobalFavToggleBtn');
    if (pinBtn) {
      pinBtn.addEventListener('click', function(ev){
        ev.preventDefault();
        ev.stopPropagation();
        toggleFavoriteKey(currentKey);
      });
    }

    Array.prototype.slice.call(bar.querySelectorAll('a.kad-gfav-chip[data-fav-page-key]')).forEach(function(link){
      link.addEventListener('click', function(){
        var k = link.getAttribute('data-fav-page-key');
        if (k) recordRecentVisit(k);
      });
    });
  }

  function refreshGlobalFavoritesUI(){
    try { renderGlobalFavBar(); } catch (_) {}
    try {
      if (typeof window.__kadSyncShellFavorites === 'function') {
        window.__kadSyncShellFavorites();
      }
    } catch (_) {}
  }

  window.RF_FAVORITES = {
    list: readFavoriteKeys,
    has: function(k){ return readFavoriteKeys().indexOf(String(k || '').trim().toLowerCase()) >= 0; },
    toggle: toggleFavoriteKey,
    getLabel: getPageLabelByKey,
    refresh: refreshGlobalFavoritesUI
  };

  function bootGlobalFavorites(){
    var currentKey = getCurrentPageKey();
    if (!EXCLUDED_FAV_BAR_PAGES[currentKey]) {
      recordRecentVisit(currentKey);
      renderGlobalFavBar();
      window.setTimeout(renderGlobalFavBar, 120);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootGlobalFavorites, { once:true });
  } else {
    bootGlobalFavorites();
  }

  window.addEventListener('pageshow', refreshGlobalFavoritesUI);
  window.addEventListener('storage', function(ev){
    if (!ev || !ev.key || ev.key === FAVORITE_PAGES_STORAGE_KEY || ev.key === 'rf_hidden_index_buttons') {
      refreshGlobalFavoritesUI();
    }
  });
})(window, document);
/* === END K.A.D GLOBAL FAVORITE PAGES BAR === */


/* Load daily action notices on dashboard and authenticated pages. */
(function () {
  if (window.__kadActionNoticeLoader) return;
  window.__kadActionNoticeLoader = true;
  const script = document.createElement('script');
  script.src = new URL('./kad-action-notifications-manual.js?v=20261206-inline', document.currentScript?.src || location.href).href;
  script.defer = true;
  script.onerror = () => { window.__kadActionNoticeLoader = false; };
  document.head.appendChild(script);
})();

/* Beculețe de Crăciun (pornite/oprite din HELPER-ACL) — încarcă kad-lumini.js de lângă rf-config.js */
(function(){
  try {
    if (window.__KAD_LUMINI_LOADER__) return; window.__KAD_LUMINI_LOADER__ = true;
    var me = document.currentScript && document.currentScript.src || '';
    var src = me ? me.replace(/rf-config\.js(\?.*)?$/, 'kad-lumini.js?v=20261211') : './kad-lumini.js?v=20261211';
    var s = document.createElement('script'); s.src = src; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (_) {}
})();
