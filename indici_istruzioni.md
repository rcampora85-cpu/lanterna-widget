# Come aggiornare `indici.json` (cruscotto del widget)

Il file sta sul ramo `titoli` (non su main) e lo aggiorna ogni mattina la routine della Lanterna, dopo la ricerca delle notizie.

## Regole
- **Mai inventare o stimare.** Ogni valore viene da una fonte trovata con la ricerca di oggi.
- Se un valore non si trova, **lascia quello precedente** con il suo `periodo` invariato: così il widget mostra la data vera del dato.
- Mantieni **ordine e `id`** delle 12 voci: le prime 6 (inflazione Italia, Brent, euro/dollaro, BCE, FTSE MIB, spread) sono il primo gruppo del widget medio, le altre 6 il secondo.
- `dir`: "su", "giu" o "pari" rispetto alla rilevazione precedente. `var`: variazione breve (es. "+1,89%", "−0,02 pp", "da 3,99%", "invariato").
- `meglio`: non cambiarlo (dice al widget se il rialzo è buono o cattivo per una famiglia).
- `periodo`: a cosa si riferisce il dato, breve (es. "27 nov", "ottobre", "settembre").
- `aggiornato`: data di oggi (AAAA-MM-GG).
- Numeri in formato italiano (virgola decimale, punto per le migliaia). Testi corti: entrano in un riquadro piccolo.

## Le 12 voci e dove trovarle
| id | Cosa | Fonte | Frequenza |
|---|---|---|---|
| infl_it | Inflazione Italia NIC, annua | Istat (stima preliminare a fine mese, definitiva a metà mese successivo) | mensile |
| bce | Tasso BCE sui depositi + data prossima riunione in `periodo` | BCE | a ogni riunione |
| pun | PUN Index GME del giorno in €/MWh; in `var` la media del mese in corso | GME (via energyindex.it, QualEnergia) | giornaliero |
| brent | Brent, chiusura in $ | Teleborsa, Money.it, Il Sole 24 Ore | giornaliero |
| spread | Spread BTP-Bund in punti base | Teleborsa, Milano Finanza | giornaliero |
| ftsemib | FTSE MIB, chiusura | Teleborsa, Money.it | giornaliero |
| euribor3m | Euribor 3 mesi (fixing) | EMMI, MutuiOnline | giornaliero |
| mutui | TAEG medio nuovi mutui casa | Banca d'Italia, report "Banche e moneta" | mensile |
| gas | Gas TTF €/MWh | ICE, Teleborsa, Investing | giornaliero |
| infl_ez | Inflazione Eurozona, annua | Eurostat (flash a inizio mese) | mensile |
| eurusd | Cambio euro/dollaro | Teleborsa, Money.it | giornaliero |
| nolo_ge | Drewry WCI Shanghai → Genova, $ per 40' | Drewry (il giovedì) | settimanale |
