// Cruscotto Italia & Mondo – widget Scriptable
// Riquadri con inflazione, tassi, energia, mercati e noli, aggiornati ogni mattina.
// Widget GRANDE: 12 riquadri. Widget MEDIO: 6 riquadri che si alternano ogni 2 ore. Schermata di blocco (rettangolare): 3 valori.
// Colori della freccia: verde = va bene per una famiglia italiana, rosso = va male, grigio = fermo.

const ORE_TURNO = 2; // ogni quante ore il widget medio cambia gruppo di riquadri
const URL_DATI = "https://raw.githubusercontent.com/rcampora85-cpu/lanterna-widget/titoli/indici.json";

const COLORI_GRUPPO = {
  prezzi: "#c0563f",
  tassi: "#3d6fb0",
  energia: "#d39a2a",
  mercati: "#3f8a5f",
  shipping: "#2c8a8f",
};
const VERDE = new Color("#5fd38a");
const ROSSO = new Color("#ff7a6b");
const GRIGIO = new Color("#ffffff", 0.55);

const fm = FileManager.local();
const cache = fm.joinPath(fm.cacheDirectory(), "cruscotto_indici.json");

async function carica() {
  try {
    const r = new Request(URL_DATI + "?t=" + Date.now());
    r.timeoutInterval = 15;
    const d = await r.loadJSON();
    if (d && Array.isArray(d.indici)) {
      fm.writeString(cache, JSON.stringify(d));
      return d;
    }
  } catch (e) { /* offline: uso la copia salvata */ }
  if (fm.fileExists(cache)) return JSON.parse(fm.readString(cache));
  return { aggiornato: "", indici: [] };
}

function freccia(it) {
  if (it.dir === "su") return "▲";
  if (it.dir === "giu") return "▼";
  return "■";
}

function coloreVar(it) {
  if (!it.dir || it.dir === "pari" || !it.meglio) return GRIGIO;
  return it.dir === it.meglio ? VERDE : ROSSO;
}

function dataBreve(iso) {
  if (!iso) return "";
  const p = iso.split("-");
  return `${p[2]}/${p[1]}`;
}

function riquadro(riga, it, w, h, compatto) {
  const t = riga.addStack();
  t.layoutVertically();
  t.size = new Size(w, h);
  t.setPadding(6, 8, 6, 6);
  t.cornerRadius = 12;
  t.backgroundColor = new Color(COLORI_GRUPPO[it.gruppo] || "#555555", 0.32);
  t.borderColor = new Color(COLORI_GRUPPO[it.gruppo] || "#555555", 0.8);
  t.borderWidth = 1;

  const l = t.addText(it.etichetta.toUpperCase());
  l.font = Font.semiboldSystemFont(compatto ? 7.5 : 8);
  l.textColor = new Color("#ffffff", 0.75);
  l.lineLimit = 1;
  l.minimumScaleFactor = 0.7;

  t.addSpacer();
  const v = t.addText(it.valore);
  v.font = Font.boldRoundedSystemFont(compatto ? 15 : 17);
  v.textColor = Color.white();
  v.lineLimit = 1;
  v.minimumScaleFactor = 0.6;

  const r = t.addStack();
  r.layoutHorizontally();
  r.centerAlignContent();
  const f = r.addText(freccia(it) + " ");
  f.font = Font.systemFont(8);
  f.textColor = coloreVar(it);
  const vv = r.addText(it.var || it.periodo || "");
  vv.font = Font.mediumSystemFont(8.5);
  vv.textColor = coloreVar(it);
  vv.lineLimit = 1;
  vv.minimumScaleFactor = 0.7;

  if (!compatto && it.var && it.periodo) {
    const pp = t.addText(it.periodo);
    pp.font = Font.systemFont(7.5);
    pp.textColor = new Color("#ffffff", 0.45);
    pp.lineLimit = 1;
    pp.minimumScaleFactor = 0.7;
  }
}

function sfondo(w) {
  const g = new LinearGradient();
  g.colors = [new Color("#121a26"), new Color("#1d2a3b")];
  g.locations = [0, 1];
  w.backgroundGradient = g;
}

async function main() {
  const d = await carica();
  const fam = config.widgetFamily || "large";
  const w = new ListWidget();

  if (fam === "accessoryRectangular" || fam === "accessoryInline") {
    const scelti = d.indici.slice(0, 3);
    for (const it of scelti) {
      const t = w.addText(`${it.etichetta.split(" ")[0]} ${it.valore} ${freccia(it)}`);
      t.font = Font.semiboldSystemFont(12);
      t.lineLimit = 1;
      t.minimumScaleFactor = 0.7;
    }
    return w;
  }

  sfondo(w);
  const medio = fam === "medium" || fam === "small";
  w.setPadding(10, 10, 10, 10);

  const colonne = 3;
  const righe = medio ? 2 : 4;
  const L = 100, H = medio ? 58 : 70, GAP = 6;
  // Widget medio: turnazione fra gruppi di 6 riquadri ogni ORE_TURNO ore
  const perPagina = colonne * righe;
  const pagine = Math.max(1, Math.ceil(d.indici.length / perPagina));
  const adesso = new Date();
  const pagina = medio ? Math.floor((adesso.getHours() + adesso.getDate() * 24) / ORE_TURNO) % pagine : 0;
  const lista = d.indici.slice(pagina * perPagina, pagina * perPagina + perPagina);

  if (!medio) {
    const testa = w.addStack();
    testa.layoutHorizontally();
    const t1 = testa.addText("CRUSCOTTO ITALIA & MONDO");
    t1.font = Font.heavySystemFont(10);
    t1.textColor = new Color("#f2c14e");
    testa.addSpacer();
    const t2 = testa.addText("agg. " + dataBreve(d.aggiornato));
    t2.font = Font.systemFont(9);
    t2.textColor = new Color("#ffffff", 0.5);
    w.addSpacer(6);
  }

  if (lista.length === 0) {
    const t = w.addText("Dati non disponibili: riprova più tardi.");
    t.font = Font.systemFont(12);
    t.textColor = Color.white();
  }

  for (let r = 0; r < righe; r++) {
    const pezzi = lista.slice(r * colonne, r * colonne + colonne);
    if (!pezzi.length) break;
    const riga = w.addStack();
    riga.layoutHorizontally();
    pezzi.forEach((it, i) => {
      riquadro(riga, it, L, H, medio);
      if (i < pezzi.length - 1) riga.addSpacer(GAP);
    });
    if (r < righe - 1) w.addSpacer(GAP);
  }

  // aggiornamento all'inizio del prossimo turno (al massimo fra ORE_TURNO ore)
  const prossimo = new Date(adesso);
  prossimo.setMinutes(0, 5, 0);
  prossimo.setHours(adesso.getHours() - (adesso.getHours() % ORE_TURNO) + ORE_TURNO);
  w.refreshAfterDate = prossimo;
  return w;
}

const widget = await main();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentLarge();
}
Script.complete();
