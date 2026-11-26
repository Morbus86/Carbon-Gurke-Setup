'use strict';
/* eMTB-Logbuch – „Mein Rad“: Ausstattung mit Auswahllisten und Grenzwerten für Bremse und Kette.
   Vorgabe: Cube Stereo Hybrid ONE44 HPC Race 800 (2026), Händler-Datenblatt.
   Die Optionen der anderen ONE44-HPC-Modelle 2026 stammen aus Händler-Datenblättern
   (bike24, rabe-bike, BIKE-Magazin, lucky-bike; Stand 26.11.2026), beim TM 800 Reifen, Laufräder
   und Bremse aus der eigenen Kaufplanung. Nur belegte Werte – was nicht belegt ist, bleibt leer.
   Wird vor wartung.js und app.js geladen und nutzt deren Helfer erst zur Laufzeit. */

const RAD_MODELLE = [
  { id: 'race', l: 'Cube Stereo Hybrid ONE44 HPC Race 800 (2026)', kurz: 'Race 800' },
  { id: 'tm', l: 'Cube Stereo Hybrid ONE44 HPC TM 800 (2026)', kurz: 'TM 800' },
  { id: 'slx', l: 'Cube Stereo Hybrid ONE44 HPC SLX 800 (2026)', kurz: 'SLX 800' },
  { id: 'slxevo', l: 'Cube Stereo Hybrid ONE44 HPC SLX Evo 800 (2026)', kurz: 'SLX Evo 800' },
  { id: 'at', l: 'Cube Stereo Hybrid ONE44 HPC AT 800 (2026)', kurz: 'AT 800' },
  { id: 'slt', l: 'Cube Stereo Hybrid ONE44 HPC SLT 800 (2026)', kurz: 'SLT 800' },
];
const RAD_MODELL_KURZ = Object.fromEntries(RAD_MODELLE.map(m => [m.id, m.kurz]));

/* Je Bauteil: v = Bezeichnung, m = Modelle mit diesem Teil ab Werk.
   bremse/scheiben: sys (Hersteller für die Grenzwerte), kette: grenze (%), schaltung: axs */
const REIFEN = [
  { v: 'Schwalbe Nobby Nic Performance 2.6', m: ['race'] },
  { v: 'Schwalbe Hans Dampf 2.6' },
  { v: 'Continental Kryptotal Fr 2.4 Enduro Soft', mv: ['tm'] },
  { v: 'Continental Kryptotal Re 2.4 Downhill Soft', mh: ['tm'] },
  { v: 'Continental Kryptotal 2.4', m: ['slx', 'slxevo'] },
  { v: 'Schwalbe Albert 2.5', m: ['at'] },
  { v: 'Schwalbe Albert Trail Pro 2.5' },
  { v: 'Schwalbe Albert Gravity Pro 2.5' },
];
const RAD_TEILE = [
  { k: 'gabel', l: 'Federgabel', opt: [
    { v: 'Fox 36 Float AWL HD Sport RAIL 2.0 R · 150 mm', m: ['race'] },
    { v: 'Fox 36 Float Performance GRIP · 150 mm', m: ['tm'] },
    { v: 'Fox 36 Float Rhythm · 150 mm', m: ['slx'] },
    { v: 'Fox 36 Float Rhythm GRIP · 150 mm', m: ['slxevo'] },
    { v: 'Fox 36 Float Factory GRIPX · 150 mm', m: ['at'] },
    { v: 'Fox 36 Float Factory GRIPX2 · 150 mm', m: ['slt'] },
  ] },
  { k: 'daempfer', l: 'Dämpfer', opt: [
    { v: 'Fox Float Rhythm R · 230 × 60 mm', m: ['race'] },
    { v: 'Fox Float X Performance', m: ['tm'] },
    { v: 'Fox Float Performance · 230 × 60 mm', m: ['slx', 'slxevo'] },
    { v: 'Fox Float X Factory · 230 × 60 mm, 2-Stufen-Hebel', m: ['at', 'slt'] },
  ] },
  { k: 'motor', l: 'Motor', opt: [
    { v: 'Bosch Performance Line CX (Gen 5, BDU38)', m: ['race', 'tm', 'slxevo'] },
    { v: 'Bosch Performance Line CX-R', m: ['slt'] },
  ] },
  { k: 'akku', l: 'Akku', opt: [
    { v: 'Bosch PowerTube 800', m: ['race', 'tm', 'slx', 'slxevo', 'at', 'slt'] },
  ] },
  { k: 'display', l: 'Display', opt: [
    { v: 'Bosch Purion 400', m: ['race'] },
    { v: 'Bosch Kiox 400C', m: ['tm', 'slx', 'slxevo', 'at'] },
  ] },
  { k: 'bedienung', l: 'Bedienteil', opt: [
    { v: 'Bosch Mini Remote', m: ['race', 'slxevo', 'at'] },
  ] },
  { k: 'schaltung', l: 'Schaltung', opt: [
    { v: 'Shimano XT RD-M8100 · Deore SL-M6100, 12-fach mechanisch', m: ['race'] },
    { v: 'Shimano XT RD-M8100 · XT SL-M8100, 12-fach mechanisch', m: ['slx'] },
    { v: 'Shimano XT Di2 RD-M8260 · SW-M8250, 12-fach elektronisch', m: ['slxevo', 'at'] },
    { v: 'SRAM GX Eagle Transmission AXS, 12-fach elektronisch', m: ['tm'], axs: true },
    { v: 'SRAM XX Eagle AXS Transmission · AXS Pod Ultimate, 12-fach', m: ['slt'], axs: true },
  ] },
  { k: 'kassette', l: 'Kassette', opt: [
    { v: 'Shimano Deore CS-M6100 · 10–51', m: ['race', 'slx', 'slxevo'] },
    { v: 'Shimano XT CS-M8100 · 10–51', m: ['at'] },
    { v: 'SRAM XS-1275 · 10–52', m: ['tm'] },
    { v: 'SRAM XS-1297 · 10–52', m: ['slt'] },
  ] },
  { k: 'kette', l: 'Kette', opt: [
    { v: 'KMC e12', m: ['race', 'slx'], grenze: 0.5 },
    { v: 'Shimano CN-M6100', m: ['slxevo'], grenze: 0.5 },
    { v: 'Shimano CN-M8100', m: ['at'], grenze: 0.5 },
    { v: 'SRAM XX Eagle Transmission Flattop', m: ['slt'], grenze: 0.8 },
  ] },
  { k: 'bremse', l: 'Bremse', opt: [
    { v: 'Shimano BR-MT420 · 4-Kolben', m: ['race'], sys: 'shimano' },
    { v: 'Shimano XT · 4-Kolben', m: ['slx'], sys: 'shimano' },
    { v: 'Shimano XT BR-M8220 · 4-Kolben, ABS vorne', m: ['slxevo'], sys: 'shimano' },
    { v: 'Shimano XT · 4-Kolben, ABS Pro', m: ['at'], sys: 'shimano' },
    { v: 'SRAM Maven Bronze', m: ['tm'], sys: 'sram' },
    { v: 'Magura Gustav Pro', m: ['slt'] },
  ] },
  { k: 'scheiben', l: 'Bremsscheiben', opt: [
    { v: 'Shimano · 203/203 mm', m: ['race'], sys: 'shimano' },
    { v: '203/203 mm', m: ['slx', 'slxevo', 'slt'] },
  ] },
  { k: 'laufraeder', l: 'Laufräder', opt: [
    { v: 'ACID SLX 30 · tubeless ready', m: ['race'] },
    { v: 'Newmen Beskar 30', m: ['tm'] },
    { v: 'Newmen Performance 30', m: ['slx', 'slxevo'] },
    { v: 'Newmen Phase 30', m: ['slt'] },
  ] },
  { k: 'reifen_vorne', l: 'Reifen vorne', opt: REIFEN.map(r => ({ v: r.v, m: [...(r.m || []), ...(r.mv || [])] })) },
  { k: 'reifen_hinten', l: 'Reifen hinten', opt: REIFEN.map(r => ({ v: r.v, m: [...(r.m || []), ...(r.mh || [])] })) },
  { k: 'sattelstuetze', l: 'Sattelstütze', opt: [
    { v: 'CUBE Dropper · 31,6 mm, Hebel am Lenker', m: ['race'] },
    { v: 'CUBE Dropper', m: ['slxevo'] },
    { v: 'Fox Transfer Factory', m: ['slt'] },
  ] },
];
const RAD_TEIL_MAP = new Map(RAD_TEILE.map(t => [t.k, t]));

const radOpt = (k, v) => { const t = RAD_TEIL_MAP.get(k); return (t && v && t.opt.find(o => o.v === v)) || null; };
function radTeileVon(modellId) {
  const out = {};
  for (const t of RAD_TEILE) { const o = t.opt.find(x => (x.m || []).includes(modellId)); if (o) out[t.k] = o.v; }
  return out;
}
/* Vorgabe für dieses Rad: Race 800 ab Werk, Display Kiox 400C (vor der Abholung ins Oberrohr eingebaut, ersetzt den System Controller) */
const RAD_STANDARD = { modell: RAD_MODELLE[0].l, teile: { ...radTeileVon('race'), display: 'Bosch Kiox 400C' } };

/* Grenzwerte aus bekannten Bauteilen. Belege:
   Shimano-Scheibenbremse: Belag ≤ 0,5 mm (nur Belagmaterial), Scheibe ≤ 1,5 mm (Shimano-Anleitungen)
   SRAM: Belag + Trägerplatte ≤ 3 mm; Kette T-Type 0,8 % (bisheriger Wartungsplan, SRAM)
   11–13-fach-Ketten: 0,5 % (Richtwert Park Tool / Unior; KMC nennt keinen Prozentwert) */
function radGrenzenAuto(teile) {
  const b = radOpt('bremse', teile.bremse), s = radOpt('scheiben', teile.scheiben), c = radOpt('kette', teile.kette);
  return {
    belag_mm: b && b.sys === 'shimano' ? 0.5 : b && b.sys === 'sram' ? 3 : null,
    belag_mit_traeger: !!(b && b.sys === 'sram'),
    scheibe_mm: s && s.sys === 'shimano' ? 1.5 : null,
    kette_pct: c && c.grenze ? c.grenze : null,
  };
}
const RAD_SYS_NAME = { shimano: 'Shimano', sram: 'SRAM' };
/** Woher ein Grenzwert stammt: Hersteller (automatisch) oder eigene Angabe */
function radGrenzQuelle(r, art) {
  const g = r.grenzen, auto = radGrenzenAuto(r.teile);
  if (g[art] === null || g[art] === undefined) return null;
  if (g[art] !== auto[art]) return 'eigene Angabe';
  if (art === 'kette_pct') return g[art] === 0.8 ? 'SRAM T-Type' : 'Richtwert Park Tool/Unior für 11–13-fach';
  const sys = art === 'scheibe_mm' ? (radOpt('scheiben', r.teile.scheiben) || {}).sys : (radOpt('bremse', r.teile.bremse) || {}).sys;
  return RAD_SYS_NAME[sys] || 'eigene Angabe';
}

/** Aktuelles Rad: gespeicherter Datensatz „rad“ über der Vorgabe */
function rad() {
  const rec = typeof store !== 'undefined' && store.records.rad && !store.records.rad.geloescht ? store.records.rad.data || {} : {};
  const teile = { ...RAD_STANDARD.teile, ...(rec.teile || {}) };
  for (const k of Object.keys(teile)) if (teile[k] === null || teile[k] === '') delete teile[k];
  const grenzen = rec.grenzen ? { ...radGrenzenAuto(teile), ...rec.grenzen } : radGrenzenAuto(teile);
  const schaltung = radOpt('schaltung', teile.schaltung);
  return {
    modell: rec.modell || RAD_STANDARD.modell,
    teile, grenzen,
    axs: schaltung ? !!schaltung.axs : /\bAXS\b/i.test(teile.schaltung || ''),
    bremsSys: (radOpt('bremse', teile.bremse) || {}).sys || null,
  };
}

/* ---------- Anzeige unter „Mehr“ ---------- */
function radAuswahl(k, opts, val) {
  const bekannt = !val || opts.some(o => o.v === val);
  const optHtml = opts.map(o => {
    const her = (o.m || []).map(id => RAD_MODELL_KURZ[id]).filter(Boolean);
    return `<option value="${esc(o.v)}" ${o.v === val ? 'selected' : ''}>${esc(o.v)}${her.length ? ` (${esc(her.join(', '))})` : ''}</option>`;
  }).join('');
  return `<div class="radwahl">
    <select data-radsel="${k}" aria-label="Auswahl"><option value="">– nicht angegeben –</option>${optHtml}<option value="__frei" ${bekannt ? '' : 'selected'}>Andere – selbst eintragen</option></select>
    <input type="text" data-radfrei="${k}" value="${esc(bekannt ? '' : val)}" placeholder="Bezeichnung eintragen" ${bekannt ? 'hidden' : ''}>
  </div>`;
}
function radKarte() {
  const r = rad();
  const g = r.grenzen;
  const q = art => { const s = radGrenzQuelle(r, art); return s ? ` · ${s}` : ''; };
  return `<details class="card fsec" id="rad-form" ${typeof ui !== 'undefined' && ui.radOffen ? 'open' : ''}>
    <summary><span><strong>Mein Rad</strong><span class="sub">${esc(r.modell)} · Ausstattung für Anzeige, KI-Tipps und Wartung</span></span></summary>
    <div class="radbox">
    <div class="form">
      <div class="frow frow-wide"><div class="flabel"><label>Modell</label></div>
        ${radAuswahl('modell', RAD_MODELLE.map(m => ({ v: m.l })), r.modell)}
        <span class="hint">Mit „Ausstattung übernehmen“ werden alle Bauteile gesetzt, die für dieses Modell belegt sind. Der Rest bleibt, wie er ist.</span>
      </div>
      <div class="actions sm"><button type="button" class="btn sm" data-radact="uebernehmen">Ausstattung des Modells übernehmen</button></div>
      ${RAD_TEILE.map(t => `<div class="frow frow-wide"><div class="flabel"><label>${esc(t.l)}</label></div>${radAuswahl(t.k, t.opt, r.teile[t.k])}</div>`).join('')}
      <h3 class="subhead">Grenzwerte für die Wartung</h3>
      <div class="frow"><div class="flabel"><label>Bremsbelag – Tausch bei</label></div>${stepper('grenzen.belag_mm', g.belag_mm, { u: 'mm', btn: 0.1, min: 0 }, '')}<span class="hint">${g.belag_mm == null ? 'nicht bekannt – Wert aus der Anleitung der Bremse eintragen' : `≤ ${esc(fmtNum(g.belag_mm))} mm${esc(q('belag_mm'))}`}</span></div>
      <div class="frow"><div class="flabel"><label>Belag gemessen</label></div><select data-path="grenzen.belag_mit_traeger" data-kind="bool-select"><option value="0" ${g.belag_mit_traeger ? '' : 'selected'}>nur Belagmaterial</option><option value="1" ${g.belag_mit_traeger ? 'selected' : ''}>Belag + Trägerplatte</option></select></div>
      <div class="frow"><div class="flabel"><label>Bremsscheibe – Tausch bei</label></div>${stepper('grenzen.scheibe_mm', g.scheibe_mm, { u: 'mm', btn: 0.05, min: 0 }, '')}<span class="hint">${g.scheibe_mm == null ? 'nicht bekannt – Mindestdicke steht meist auf der Scheibe' : `≤ ${esc(fmtNum(g.scheibe_mm))} mm${esc(q('scheibe_mm'))}`}</span></div>
      <div class="frow"><div class="flabel"><label>Kettenlängung – Tausch ab</label></div>${stepper('grenzen.kette_pct', g.kette_pct, { u: '%', btn: 0.05, min: 0 }, '')}<span class="hint">${g.kette_pct == null ? 'nicht bekannt – Wert des Kettenherstellers eintragen' : `${esc(fmtNum(g.kette_pct))} %${esc(q('kette_pct'))}`}</span></div>
      <p class="small muted">Wählst du eine bekannte Bremse, Scheibe oder Kette aus, werden die Grenzwerte automatisch gesetzt. Bei eigener Eingabe trägst du sie selbst ein.</p>
    </div>
    <div class="actions">
      <button type="button" class="btn primary" data-radact="speichern">Rad speichern</button>
      <button type="button" class="btn ghost" data-radact="standard">Vorgabe Race 800 wiederherstellen</button>
    </div>
    </div>
  </details>`;
}

function radFormLesen() {
  const root = $('#rad-form');
  const wert = k => {
    const sel = root.querySelector(`[data-radsel="${k}"]`);
    if (!sel) return null;
    if (sel.value === '__frei') { const t = root.querySelector(`[data-radfrei="${k}"]`).value.trim(); return t ? t.slice(0, 120) : null; }
    return sel.value || null;
  };
  const teile = {};
  for (const t of RAD_TEILE) teile[t.k] = wert(t.k);
  const num = p => parseNum(root.querySelector(`[data-path="${p}"]`).value);
  return {
    modell: wert('modell') || RAD_STANDARD.modell,
    teile,
    grenzen: {
      belag_mm: num('grenzen.belag_mm'),
      belag_mit_traeger: root.querySelector('[data-path="grenzen.belag_mit_traeger"]').value === '1',
      scheibe_mm: num('grenzen.scheibe_mm'),
      kette_pct: num('grenzen.kette_pct'),
    },
  };
}
function radSpeichern(daten) {
  const rec = store.records.rad || { id: 'rad', typ: 'rad', created: nowIso(), data: {} };
  rec.data = daten;
  rec.geloescht = false;
  putRecord(rec);
  render();
}
/* Grenzwert-Felder setzen, wenn eine bekannte Bremse/Scheibe/Kette gewählt wurde; bei „selbst eintragen“ leeren */
function radGrenzenNachfuehren(k, wert) {
  const root = $('#rad-form');
  const setz = (p, v) => { const el = root.querySelector(`[data-path="${p}"]`); if (el) el.value = fmtInput(v); };
  const o = radOpt(k, wert);
  if (k === 'bremse') {
    const auto = radGrenzenAuto({ bremse: wert });
    setz('grenzen.belag_mm', o ? auto.belag_mm : null);
    root.querySelector('[data-path="grenzen.belag_mit_traeger"]').value = auto.belag_mit_traeger ? '1' : '0';
  }
  if (k === 'scheiben') setz('grenzen.scheibe_mm', o ? radGrenzenAuto({ scheiben: wert }).scheibe_mm : null);
  if (k === 'kette') setz('grenzen.kette_pct', o ? o.grenze : null);
}

// Auf-/Zugeklappt merken, damit „Mein Rad“ nach dem Speichern offen bleibt
document.addEventListener('toggle', ev => { if (ev.target.id === 'rad-form' && typeof ui !== 'undefined') ui.radOffen = ev.target.open; }, true);

document.addEventListener('change', ev => {
  const sel = ev.target.closest('[data-radsel]');
  if (!sel) return;
  const frei = $(`[data-radfrei="${sel.dataset.radsel}"]`);
  if (frei) { frei.hidden = sel.value !== '__frei'; if (!frei.hidden) frei.focus(); }
  if (['bremse', 'scheiben', 'kette'].includes(sel.dataset.radsel)) radGrenzenNachfuehren(sel.dataset.radsel, sel.value === '__frei' ? null : sel.value);
});

document.addEventListener('click', ev => {
  const btn = ev.target.closest('[data-radact]');
  if (!btn) return;
  const act = btn.dataset.radact;
  if (act === 'speichern') { radSpeichern(radFormLesen()); toast('Rad gespeichert'); return; }
  if (act === 'standard') {
    if (!confirm('Alle Bauteile und Grenzwerte auf die Vorgabe Race 800 (2026) zurücksetzen?')) return;
    radSpeichern({ modell: RAD_STANDARD.modell, teile: { ...RAD_STANDARD.teile }, grenzen: radGrenzenAuto(RAD_STANDARD.teile) });
    toast('Vorgabe wiederhergestellt');
    return;
  }
  if (act === 'uebernehmen') {
    const d = radFormLesen();
    const m = RAD_MODELLE.find(x => x.l === d.modell);
    if (!m) { toast('Für ein selbst eingetragenes Modell gibt es keine Ausstattungsliste.', 'err'); return; }
    const neu = radTeileVon(m.id);
    const teile = { ...d.teile, ...neu };
    radSpeichern({ modell: d.modell, teile, grenzen: radGrenzenAuto(teile) });
    toast(`Ausstattung ${m.kurz} übernommen (${Object.keys(neu).length} Bauteile)`);
  }
});
