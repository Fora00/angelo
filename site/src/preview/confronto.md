---
title: Il sito attuale e il nuovo, a confronto
---

Per Angelo. Misurato l'8 dicembre 2026 con **Lighthouse**, lo strumento di Google
(lo stesso di PageSpeed Insights), in modalità telefono, tre volte per pagina (contiamo
il valore di mezzo); tutti e due i siti online, nelle stesse condizioni. Il sito attuale è www.purpleinkgames.com; il nuovo è questo che
stai guardando: un'anteprima, che non tocca il dominio finché non decidi tu.

## In breve

- **Il nuovo sito pesa da 4 a 15 volte meno** e non scarica nessuno script (l'attuale
  ne scarica 12–17 per pagina, circa 275 KB). Lighthouse gli dà **100 in prestazioni e
  in accessibilità su ogni pagina**.
- **Il sito attuale per Google è già veloce** (94–100 in prestazioni): la differenza si
  vede su un telefono lento davvero, dove il diario compare in 6,8 secondi contro 1,8.
- **I contapunti diventano pagine del sito**: 32–90 KB invece di 42–82 MB, funzionano
  in verticale, senza rete al tavolo, e si installano sul telefono come un'app
  (anche su iPhone, che oggi non ha l'app Android).
- **Il nuovo sito ha anche l'inglese**, con le tue parole dove esistevano.
- **Il sito attuale lo modifichi da solo.** Il nuovo, oggi, no: ogni modifica passa da
  noi. È il vero punto della scelta (vedi in fondo).

## I voti di Lighthouse

Da 0 a 100; sopra 90 è "buono". Attuale → nuovo.

| Pagina | Prestazioni | Accessibilità | Buone pratiche | SEO |
| --- | ---: | ---: | ---: | ---: |
| Home | 99 → 100 | 94 → 100 | 96 → 96 | 100 → 66* |
| Crystal Echoes | 97 → 100 | 96 → 100 | 96 → 96 | 100 → 66* |
| SketchINK | 99 → 100 | 96 → 100 | 96 → 96 | 100 → 66* |
| Le creature | 96 → 100 | 96 → 100 | 96 → 96 | 100 → 66* |
| Impara a giocare | 100 → 100 | 96 → 100 | 96 → 96 | 100 → 66* |
| Diario di sviluppo | 95 → 100 | 96 → 100 | 96 → 96 | 100 → 66* |
| Contatti | 94 → 100 | 96 → 100 | 96 → 96 | 100 → 66* |
| Home in inglese | 98 → 100 | 94 → 100 | 96 → 96 | 92 → 66* |

\* Il 66 viene da un solo controllo: questa anteprima chiede apposta a Google di non
indicizzarla, per non fare concorrenza al sito vero. È l'unico che non passa; sul
dominio vero sarebbe 100.

Cosa trova Lighthouse nel sito attuale: un link riconoscibile solo dal colore (chi non
distingue bene i colori non lo vede), in home titoli che saltano un livello, ruoli sbagliati
per i lettori di schermo; nella home inglese, un link con testo generico ("Learn more").
Le "buone pratiche" a 96 in tutti e due: immagini un po' piccole per gli schermi
molto nitidi (nel nuovo è solo il logo in alto, corretto dopo questa misura).

## Peso, pagina per pagina

Tutto quello che il telefono scarica alla prima visita, già compresso.

| Pagina | Attuale | Nuovo | Richieste (attuale → nuovo) | Script |
| --- | ---: | ---: | ---: | ---: |
| Home | 970 KB | 139 KB | 38 → 8 | 14 → 0 |
| Crystal Echoes | 1.036 KB | 124 KB | 39 → 7 | 16 → 0 |
| SketchINK | 802 KB | 138 KB | 32 → 7 | 12 → 0 |
| Le creature | 1.060 KB | 288 KB | 36 → 21 | 14 → 0 |
| Impara a giocare | 609 KB | 142 KB | 31 → 8 | 12 → 0 |
| Diario di sviluppo | 1.098 KB | 112 KB | 35 → 6 | 12 → 0 |
| Contatti | 654 KB | 45 KB | 36 → 5 | 16 → 0 |
| Home in inglese | 1.185 KB | 140 KB | 42 → 8 | 17 → 0 |

Il peso conta per chi ha pochi giga o poco segnale, e per il tempo di caricamento
reale; il voto "Prestazioni" di Lighthouse invece è una stima, e per il sito attuale
è generosa.

## Su un telefono lento davvero

Lighthouse con rete 4G lenta e processore 4 volte più lento applicati davvero (non
stimati). Tempo prima che compaia il contenuto principale (LCP): Google lo usa nel
posizionamento, e sotto i 2,5 s è "buono".

| Pagina | Attuale | Nuovo |
| --- | ---: | ---: |
| Home | 2,4 s | 1,6 s |
| Crystal Echoes | 3,1 s | 1,8 s |
| Diario di sviluppo | 6,8 s | 1,8 s |

Voto Prestazioni in queste condizioni: attuale 93, 91 e 69; nuovo 99 su tutte e tre.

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
