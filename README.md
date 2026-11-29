# lanterna-widget

Titoli del giorno de *La Lanterna*, letti dal widget Scriptable su iPhone e iPad.
Il file `titoli.json` viene aggiornato ogni mattina.

## Widget
`widget.js` è lo script per [Scriptable](https://scriptable.app): copialo in un nuovo script
chiamato "La Lanterna" e aggiungi un widget Scriptable medio che lo usa. Legge `titoli.json`
da questo deposito, mostra 3 titoli a caso che cambiano ogni ~5 ore e, a sinistra,
una tazza di caffè (5–16) o di camomilla (16–5) con l'ora. Toccando un titolo si apre la fonte.

## Cruscotto Italia & Mondo
`cruscotto.js` è un secondo widget Scriptable (meglio **grande**: 12 riquadri; medio: i primi 6;
anche schermata di blocco rettangolare). Legge `indici.json`: inflazione, tassi BCE/Euribor/mutui,
luce, gas, Brent, spread, FTSE MIB, euro/dollaro e nolo Shanghai→Genova. Verde = buono per le
famiglie, rosso = cattivo. Le regole di aggiornamento sono in `indici_istruzioni.md`.
