/**
 * What Angelo still has to supply or confirm, as red review marks
 * (`<PreviewNote>`) on the pages they concern. Shown in dev and in the preview
 * build only; `pnpm golive` refuses to go live while any mark is left in src/.
 * Same list as plan/PER-ANGELO.md, written to him, informally (the user's voice).
 */
export const review = {
  label: "Da confermare",
  font: "Il font dei titoli (Cinzel) l'ho scelto io, vicino allo stile del tuo logo. Ti piace?",
  english:
    "L'inglese è il tuo, preso dal sito attuale (con qualche refuso corretto). Le righe scritte da noi — sottotitoli, riassunti, FAQ, alcuni titoli del diario — te le mando a parte da rileggere.",
  contactEmail:
    "Ho messo l'indirizzo della tua privacy policy. Va bene questo o ne preferisci un altro, magari uno @purpleinkgames.com?",
  newsletter:
    "Per far funzionare l'iscrizione mi serve il link di un modulo Brevo: in Brevo vai su Contatti → Moduli, crea un modulo e mandami il link per condividerlo.",
  faq: "Queste domande le ho scritte io, usando solo informazioni già sul tuo sito. Ti vanno bene? Vuoi cambiare o aggiungere qualcosa?",
  verdischegge: "Nel tuo documento e sul sito è «Verdischegge», nel regolamento «Verdischeggia»: qual è giusto?",
  sketchinkAge: "Il banner del sito attuale dice 12+, la pagina 14+: qual è giusto? Per ora ho messo 14+.",
  privacy:
    "È la tua, parola per parola, tranne la parte sui cookie (riscritta per il banner nuovo) e quella su Complianz e WordPress, tolta. Ti va bene? E vuoi tenere Google Analytics? Se no lo togliamo e sparisce anche il banner.",
  terms:
    "Sono i tuoi, tranne due frasi rimaste in inglese (§10 e §17), che ho tradotto, e il rimando alla Cookie Policy e al PDF, tolti. Ok così?",
  scorer: "Rifatto da zero: provalo in una partita vera e dimmi se i conti tornano come con l'app di adesso.",
  calculator:
    "Due dubbi: i punti della Rozea (+7, +13, +15…) sono per ogni Rozea o in totale? E le famiglie delle carte multifamiglia (Kelvin, Kurma, S-NA1L, Kalsifer, Ulisse, Krass & Buzz) le ho dedotte dai colori: me le confermi?",
  creatures: {
    yumenix: "Sulle carte è scritto «Yumenyx», sul sito «Yumenix»: quale usiamo?",
    "s-nail": "Sulle carte è scritto «S-NA1L», sul sito «S-NAIL»: quale usiamo?",
  } as Record<string, string>,
  sterco: "Nella poesia resta «My name is Sterco»: lo lasciamo così o diventa Dung?",
};
