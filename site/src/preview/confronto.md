---
title: Il sito attuale e il nuovo, a confronto
---

Per Angelo. Misurato il 2 dicembre 2026, stesso computer, stesso Chrome, schermo da
telefono (390 px). Il sito attuale è www.purpleinkgames.com; il nuovo è questo che
stai guardando: un'anteprima, che non tocca il dominio finché non decidi tu.

## In breve

- **Il nuovo sito pesa da 6 a 17 volte meno** e non scarica nessuno script: le pagine
  si aprono in circa mezzo secondo anche su un telefono lento, contro 2,5–6 secondi.
- **I contapunti diventano pagine del sito**: 32–90 KB invece di 42–82 MB, funzionano
  in verticale, senza rete al tavolo, e si installano sul telefono come un'app
  (anche su iPhone, che oggi non ha l'app Android).
- **Il nuovo sito ha anche l'inglese**, con le tue parole dove esistevano.
- **Il sito attuale lo modifichi da solo.** Il nuovo, oggi, no: ogni modifica passa da
  noi. È il vero punto della scelta (vedi in fondo).

## Peso e velocità, pagina per pagina

Dati scaricati a cache vuota. Il nuovo sito è misurato in locale **senza compressione**,
quindi i suoi numeri sono per eccesso: online peserà ancora meno.

| Pagina | Attuale | Nuovo | Richieste (attuale → nuovo) | Script |
| --- | ---: | ---: | ---: | ---: |
| Home | 957 KB | 121 KB | 37 → 8 | 13 → 0 |
| Crystal Echoes | 1.021 KB | 78 KB | 37 → 9 | 15 → 0 |
| SketchINK | 786 KB | 76 KB | 30 → 6 | 11 → 0 |
| Le creature | 1.260 KB | 173 KB | 36 → 20 | 13 → 0 |
| Impara a giocare | 594 KB | 95 KB | 29 → 7 | 11 → 0 |
| Diario di sviluppo | 1.174 KB | 66 KB | 36 → 5 | 11 → 0 |
| Contatti | 638 KB | 38 KB | 34 → 4 | 15 → 0 |
| Home in inglese | 1.169 KB | 114 KB | 40 → 7 | 16 → 0 |

**Telefono lento simulato** (rete 4G lenta e processore 4 volte più lento, come fa
Google per misurare i siti). Tempo prima che compaia il contenuto principale:

| Pagina | Attuale | Nuovo |
| --- | ---: | ---: |
| Home | 6,3 s | 0,6 s |
| Crystal Echoes | 5,0 s | 0,7 s |
| Diario di sviluppo | 6,1 s | 0,6 s |
| Le creature | 2,4 s (pagina completa: 6,2 s) | pagina completa: 0,5 s |

Google usa questa misura (LCP) nel posizionamento: sotto i 2,5 s è "buono".

## I contapunti

| | Attuale (app web Godot) | Nuovo |
| --- | --- | --- |
| Crystal Echoes | 82 MB da scaricare | 32 KB il segnapunti, 39 KB il calcolatore |
| SketchINK | 42 MB | 90 KB |
| Sul telefono | solo in orizzontale, con bande nere | verticale, pensato per il telefono |
| Senza rete | no | sì, una volta aperto |
| Installabile | app Android da Google Drive; niente per iPhone | "Installa sul telefono" (Android) o Condividi → Aggiungi alla Home (iPhone) |
| Tornare al sito | — | pulsante "Torna a…" sempre in alto |

Il calcolatore di Crystal Echoes ha le 31 carte con le loro abilità: tocchi una casella,
scegli la carta, il punteggio si aggiorna; poi "Scrivi e torna al segnapunti" porta il
totale nel segnapunti, che applica anche gli spareggi del regolamento.

## Accessibilità, Google e motori di risposta

- Ogni pagina del nuovo sito passa un controllo automatico WCAG 2 AA (lo standard
  europeo di accessibilità) in tema chiaro **e** scuro, e un controllo che non
  scorra di lato né abbia pulsanti troppo piccoli a 320, 390, 768 e 1280 px.
- Il sito attuale ha **due titoli principali** in home e **nessuno** nella pagina di
  SketchINK: Google e gli assistenti (ChatGPT, Perplexity…) capiscono peggio di cosa
  parla la pagina. Nel nuovo, uno per pagina.
- Il nuovo sito descrive ogni gioco a Google in modo strutturato (giocatori, durata,
  età, autori, Gamefound, BoardGameGeek) e ha un riassunto per gli assistenti AI.
- La guida "Impara a giocare" oggi è solo nelle immagini: chi usa un lettore di
  schermo, o Google, non la legge. Nel nuovo è anche testo.

## L'inglese

Il sito attuale traduce con TranslatePress. Il nuovo usa **le tue traduzioni** dove
c'erano (home, giochi, famiglie, le 16 creature, la guida con le tue immagini in
inglese, il diario intero), e ne corregge i difetti:

- nella pagina delle creature, la Kurma "make the **الأرض** tremble": una parola araba
  al posto di "ground", lasciata da una traduzione automatica;
- la citazione di Silvia, una riga del diario ("Fino a 10 giocatori") e un paragrafo
  di SketchINK erano ancora in italiano;
- "Calya" e "Calia" mescolati, "Ferrambrati" dentro il testo degli Ironamber.

Restano in italiano Privacy e Termini (sono testi tuoi, da tradurre solo se vuoi) e i
contapunti. Da rileggere: le righe scritte da noi (te le mandiamo a parte).

## Cosa fa meglio il sito attuale

- **Lo modifichi da solo**, quando vuoi, senza chiedere a nessuno.
- La **newsletter Brevo** funziona già (nel nuovo serve il link del modulo Brevo).
- Il **modulo di contatto** (nel nuovo c'è un pulsante email e i social).
- La pagina **News** (nel nuovo non c'è ancora).

## La scelta

Non è "quale sito è più bello". È: **controllo** (WordPress, lo cambi tu) contro
**un sito veloce, accessibile e pensato per il telefono** (questo, che oggi aggiorniamo
noi). Se a pesare è il controllo, la domanda giusta è come darti un modo semplice per
cambiare i testi del nuovo sito, non lucidarlo ancora.

Se scegli il nuovo: gli indirizzi di oggi (anche quelli dei contapunti, che stanno nel
QR del regolamento) continueranno a funzionare con dei reindirizzamenti, e WordPress
resta raggiungibile per qualche settimana prima di spegnerlo.
