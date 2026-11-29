// La Lanterna – widget Scriptable (iPhone / iPad)
// Mostra 3 titoli a caso del numero di oggi, che cambiano ogni ~5 ore.
// A sinistra: tazza di caffè fumante (5–16) o camomilla (16–5) e l'ora.
// Installazione: Scriptable → "+" → incolla questo codice → nome "La Lanterna".
// Poi aggiungi un widget Scriptable MEDIO e scegli lo script "La Lanterna".

const URL_TITOLI = "https://raw.githubusercontent.com/rcampora85-cpu/lanterna-widget/titoli/titoli.json";
const ORE_ROTAZIONE = 5;
const QUANTI = 3;

const fm = FileManager.local();
const cache = fm.joinPath(fm.cacheDirectory(), "lanterna_titoli.json");

async function caricaTitoli() {
  try {
    const req = new Request(URL_TITOLI + "?t=" + Date.now());
    req.timeoutInterval = 15;
    const dati = await req.loadJSON();
    if (dati && Array.isArray(dati.titoli)) {
      fm.writeString(cache, JSON.stringify(dati));
      return dati;
    }
  } catch (e) { /* offline: uso la copia salvata */ }
  if (fm.fileExists(cache)) return JSON.parse(fm.readString(cache));
  return { data: "", titoli: [] };
}

// Generatore pseudo-casuale con seme: stessi titoli per tutta la fascia di 5 ore
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scegli(titoli, quanti, ora) {
  const fascia = Math.floor(ora.getHours() / ORE_ROTAZIONE);
  const seed = Number(`${ora.getFullYear()}${ora.getMonth() + 1}${ora.getDate()}`) * 10 + fascia;
  const r = rng(seed);
  const copia = titoli.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, quanti);
}

function pulisci(t) {
  return String(t || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

// Disegna la tazza con il vapore
function disegnaTazza(caffe) {
  const W = 120, H = 120;
  const dc = new DrawContext();
  dc.size = new Size(W, H);
  dc.opaque = false;
  dc.respectScreenScale = true;

  const vapore = new Color("#ffffff", 0.75);
  dc.setStrokeColor(vapore);
  dc.setLineWidth(4);
  for (const x of [44, 60, 76]) {
    const p = new Path();
    p.move(new Point(x, 50));
    p.addCurve(new Point(x, 30), new Point(x - 9, 43), new Point(x + 9, 37));
    p.addCurve(new Point(x, 10), new Point(x - 9, 23), new Point(x + 9, 17));
    dc.addPath(p);
    dc.strokePath();
  }

  const corpo = caffe ? new Color("#f4ede4") : new Color("#fdfaf0");
  const bordo = caffe ? new Color("#6b4226") : new Color("#9a8a3a");
  const liquido = caffe ? new Color("#4a2c17") : new Color("#e8c85a");

  // manico
  dc.setStrokeColor(corpo);
  dc.setLineWidth(7);
  dc.strokeEllipse(new Rect(78, 66, 26, 26));

  // tazza
  const tazza = new Path();
  tazza.move(new Point(24, 58));
  tazza.addLine(new Point(92, 58));
  tazza.addCurve(new Point(70, 100), new Point(92, 84), new Point(84, 100));
  tazza.addLine(new Point(46, 100));
  tazza.addCurve(new Point(24, 58), new Point(32, 100), new Point(24, 84));
  tazza.closeSubpath();
  dc.addPath(tazza);
  dc.setFillColor(corpo);
  dc.fillPath();

  // superficie della bevanda
  dc.setFillColor(liquido);
  dc.fillEllipse(new Rect(26, 53, 64, 11));

  // piattino
  dc.setFillColor(bordo);
  dc.fillEllipse(new Rect(14, 100, 88, 10));

  // camomilla: un fiorellino sulla tazza
  if (!caffe) {
    dc.setFillColor(Color.white());
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      dc.fillEllipse(new Rect(58 + Math.cos(ang) * 7 - 3, 78 + Math.sin(ang) * 7 - 3, 6, 6));
    }
    dc.setFillColor(new Color("#f2b705"));
    dc.fillEllipse(new Rect(54, 74, 8, 8));
  }
  return dc.getImage();
}

async function creaWidget() {
  const ora = new Date();
  const h = ora.getHours();
  const caffe = h >= 5 && h < 16;
  const dati = await caricaTitoli();
  const scelti = scegli(dati.titoli || [], QUANTI, ora);

  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = caffe ? [new Color("#1d2b3a"), new Color("#2f4a5e")] : [new Color("#1a1633"), new Color("#3a2f55")];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(12, 12, 12, 14);

  const riga = w.addStack();
  riga.layoutHorizontally();
  riga.centerAlignContent();

  // colonna sinistra: tazza + ora
  const sx = riga.addStack();
  sx.layoutVertically();
  sx.size = new Size(70, 0);
  sx.centerAlignContent();
  const img = sx.addImage(disegnaTazza(caffe));
  img.imageSize = new Size(58, 58);
  img.centerAlignImage();
  sx.addSpacer(2);
  const df = new DateFormatter();
  df.dateFormat = "HH:mm";
  const tOra = sx.addText(df.string(ora));
  tOra.font = Font.boldRoundedSystemFont(17);
  tOra.textColor = Color.white();
  tOra.centerAlignText();
  const tBev = sx.addText(caffe ? "caffè" : "camomilla");
  tBev.font = Font.systemFont(9);
  tBev.textColor = new Color("#ffffff", 0.6);
  tBev.centerAlignText();

  riga.addSpacer(10);

  // colonna destra: titoli
  const dx = riga.addStack();
  dx.layoutVertically();
  const testata = dx.addText("LA LANTERNA");
  testata.font = Font.heavySystemFont(10);
  testata.textColor = new Color("#f2c14e");
  dx.addSpacer(4);

  if (scelti.length === 0) {
    const t = dx.addText("I titoli di oggi arrivano con il numero del mattino.");
    t.font = Font.systemFont(12);
    t.textColor = new Color("#ffffff", 0.8);
  } else {
    scelti.forEach((it, i) => {
      const s = dx.addStack();
      s.layoutVertically();
      if (it.url) s.url = it.url;
      const k = s.addText(pulisci(it.kicker || it.sezione).toUpperCase());
      k.font = Font.semiboldSystemFont(8);
      k.textColor = new Color("#a9c1d9");
      k.lineLimit = 1;
      const t = s.addText(pulisci(it.titolo));
      t.font = Font.semiboldSystemFont(12);
      t.textColor = Color.white();
      t.lineLimit = 2;
      t.minimumScaleFactor = 0.8;
      if (i < scelti.length - 1) dx.addSpacer(5);
    });
  }
  dx.addSpacer();

  // prossimo aggiornamento: inizio della prossima fascia o fra 30 minuti (per l'ora)
  const prossimo = new Date(ora.getTime() + 30 * 60 * 1000);
  w.refreshAfterDate = prossimo;
  if (scelti[0] && scelti[0].url) w.url = scelti[0].url;
  return w;
}

const widget = await creaWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
