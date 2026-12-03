# Carestie nel mondo: visione d'insieme a glifi circolari

Progetto per il corso *Computergrafica per l'Information Design*. Un'unica visualizzazione mostra tutti gli eventi di carestia del dataset, uno per glifo.

## Come avviare

Apri `index.html` nel browser con doppio clic. I dati sono incorporati in `assets/famines-data.js`, quindi non serve un server locale.

## Struttura

```
glifi-carestie/
├── index.html      pagina, contenitore del tooltip e della scheda dettagli
├── style.css       stile di tooltip e scheda
├── sketch.js       dati, codifica, layout, legenda, interazione
├── assets/
│   ├── famines.csv        dataset originale (78 righe)
│   └── famines-data.js    stesso dataset incorporato per il browser
└── libraries/
    └── p5.min.js   libreria p5.js
```

## Dataset

Ogni riga è un evento di carestia. Le colonne usate sono `Country`, `continent`, `Year`, `start`, `end`, `duration`, `Excess Mortality midpoint`, `Excess Mortality lower`, `Excess Mortality upper` e `Source`. La mortalità usata per la codifica è la stima centrale (`midpoint`). La stima va da 1.000 morti (Alaska, 1878-80) a 24.000.000 (Cina, 1959-61). Il periodo copre gli anni 1846–2011.

Note sui dati:
- Il codice `famine_id` 43 compare due volte (Cina, Sichuan, 1934 e 1936-7). Sono due eventi distinti e restano due glifi.
- Nelle righe 56 (Indonesia) e 58 (Sahel) l'intervallo minimo è "-". Il glifo viene disegnato con la stima centrale, mentre l'intervallo nella scheda compare come "n.d.".

## Processo di codifica

Ogni glifo rappresenta un evento. Le variabili visive sono tre, e ciascuna ha una regola precisa.

| Dato | Canale visivo | Regola |
|---|---|---|
| Mortalità stimata (midpoint) | **Area** del cerchio | Scala a radice quadrata tra 6 px e 60 px di diametro. Area proporzionale ai morti, con un leggero scarto dovuto al minimo non nullo. |
| Mortalità stimata (midpoint) | **Colore** | Stessa scala (radice quadrata) interpolata da giallo `(255,214,102)` a rosso `(178,24,43)`. È una codifica ridondante, pensata per leggere le differenze anche a colpo d'occhio. |
| Ordine di gravità | **Posizione** | I glifi sono ordinati dal più grave al meno grave e disposti lungo una circonferenza in senso orario, partendo dall'alto. |

Le variabili descrittive (paese, periodo, durata, intervallo, fonte) non hanno un canale visivo. Si leggono al passaggio del mouse (tooltip) o al click (scheda).

Due regole di lettura fondamentali:
1. La **scala è condivisa**: diametro e colore dipendono dalla stessa funzione. La barra colore nella legenda usa la stessa scala, quindi un valore si legge allo stesso modo sia dalla dimensione sia dal colore.
2. La **scala non è lineare**: un glifo doppio non ha il doppio dei morti. Per questo la legenda mostra cerchi di riferimento (100.000, 1.000.000, 10.000.000) da confrontare con i glifi.

## Processo di decodifica (per il visitatore)

1. Leggi il titolo e il sottotitolo: numero di eventi, periodo, unità (morti in eccesso, stima).
2. Scegli un glifo. Più è grande, più morti sono stimati. Confrontalo con i cerchi di riferimento della legenda per stimare l'ordine di grandezza.
3. Verifica il colore sulla barra: dal giallo (meno morti) al rosso (più morti). Il colore conferma la dimensione.
4. Leggi la posizione: partendo dall'alto e girando in senso orario, la gravità diminuisce. Un glifo più vicino al centro è uscito dalla circonferenza perché il suo posto era occupato da uno più grande.
5. Passa il mouse per il nome del paese e il periodo, oppure clicca per la scheda con intervallo di stima e fonte.

## Interazione

- **Rollover**: il glifo sotto il mouse si evidenzia e compare il tooltip con paese, periodo e stima.
- **Click**: il glifo resta evidenziato e si apre la scheda con periodo, continente, durata, stima, intervallo e fonte. Il pulsante × chiude la scheda.

## Limiti della codifica

- Il posizionamento evita le sovrapposizioni spostando i glifi verso l'esterno. Di conseguenza la distanza dal centro non codifica nulla: è un effetto del layout.
- La stima centrale è un valore con incertezza (vedi `lower` e `upper`). Due glifi di dimensione simile possono differire entro l'intervallo.
- La legenda e il titolo sono in italiano; la fonte dei dati resta in inglese, come nel CSV originale.
