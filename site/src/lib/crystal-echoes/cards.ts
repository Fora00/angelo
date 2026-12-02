/**
 * The 31 Crystal Echoes cards, as printed (plan/carte-crystal-echoes.md,
 * transcribed from the card images of the live web scorer, which are the final
 * cards). `max` is the printed "punti massimi": Echo + the most Armonia the
 * ability can give. Pure data, no DOM: read by the scorer page and by the tests.
 */

export type Family = "F" | "O" | "R" | "V";

export const FAMILIES: readonly Family[] = ["F", "O", "R", "V"];

export const FAMILY_NAMES: Record<Family, string> = {
  F: "Ferrambrati",
  O: "Ombrosquame",
  R: "Rubisciame",
  V: "Verdischegge",
};

export type CardId =
  | "byte" | "maxwell" | "dummy" | "otto" | "bulbo" | "sophion"
  | "rozea" | "sterco" | "stecco" | "morph" | "venomea" | "rubelia"
  | "leon" | "geko" | "lizz" | "soggy" | "leviathan" | "yumenyx"
  | "sid" | "calia" | "ruth" | "finfer" | "silvia" | "radikan"
  | "kelvin" | "kurma" | "s-na1l" | "kalsifer" | "ulisse" | "krass-e-buzz" | "glisper";

export interface Card {
  id: CardId;
  name: string;
  families: readonly Family[];
  echo: number;
  max: number;
  /** ♛: at most one per Community with the same name (rulebook p. 3). */
  special: boolean;
  /** The ability as printed, for the picker and the breakdown. */
  text: string;
}

const card = (
  id: CardId, name: string, families: Family[], echo: number, max: number, text: string, special = false,
): Card => ({ id, name, families, echo, max, special, text });

export const CARDS: readonly Card[] = [
  // Ferrambrati
  card("byte", "Byte", ["F"], 5, 26, "Se si trova in un lato +5. Scegli una famiglia: per ogni carta di quella famiglia nella prima riga +2. Scegli un'altra famiglia: per ogni carta di quella famiglia nell'ultima riga +2."),
  card("maxwell", "Maxwell", ["F"], 6, 30, "Per ogni carta non speciale adiacente ortogonalmente ottieni 10 meno l'Echo di quella carta (Echo 10 o più: 0)."),
  card("dummy", "Dummy", ["F"], 8, 26, "Se si trova in un angolo +6. Scegli una famiglia: per ogni altra carta di quella famiglia in questa riga e colonna +2."),
  card("otto", "Otto", ["F"], 6, 22, "Se si trova al centro +6. Scegli una famiglia: se ci sono 5 carte con nomi diversi di quella famiglia +10."),
  card("bulbo", "Bulbo", ["F"], 10, 26, "Scegli una famiglia: per ogni carta adiacente di quella famiglia +2."),
  card("sophion", "Sophion", ["F"], 0, 35, "Se ci sono altre 8 carte Ferrambrati +35.", true),
  // Rubisciame
  card("rozea", "Rozea", ["R"], 5, 23, "In base a quante Rozea ci sono: 1 → +7, 2 → +13, 3 → +15, 4 → +18, 5 → +15, 6 → +13."),
  card("sterco", "Sterco", ["R"], 10, 22, "Scegli una famiglia e una riga o una colonna: per ogni carta di quella famiglia lì +3."),
  card("stecco", "Stecco", ["R"], 8, 22, "Se ci sono almeno 3 carte di famiglie diverse in questa riga o colonna +14. A fine partita puoi spostarla."),
  card("morph", "Morph", ["R"], 6, 22, "Scegli una famiglia e una diagonale: per ogni carta di quella famiglia lì +2. Se almeno 2 carte non Morph al centro ottengono il massimo punteggio +8."),
  card("venomea", "Venomea", ["R"], 6, 30, "Scegli una carta adiacente non speciale e non Venomea: ottieni i suoi stessi punti Armonia."),
  card("rubelia", "Rubelia", ["R"], 0, 48, "Per ogni carta Rubisciame +3.", true),
  // Ombrosquame
  card("leon", "Leon", ["O"], 12, 24, "Per ogni famiglia diversa adiacente diagonalmente +3."),
  card("geko", "Geko", ["O"], 7, 23, "Ottieni Armonia pari all'Echo più alto tra le carte adiacenti non speciali."),
  card("lizz", "Lizz", ["O"], 4, 22, "Se la somma degli Echo in questa riga è 22 o più +9. Se lo è in questa colonna +9."),
  card("soggy", "Soggy", ["O"], 7, 23, "Per ogni carta con Echo 8 o più negli angoli +4."),
  card("leviathan", "Leviathan", ["O"], 16, 16, "Nessuna abilità."),
  card("yumenyx", "Yumenyx", ["O"], 35, 35, "Per ogni carta non Ombrosquame −1.", true),
  // Verdischegge
  card("sid", "Sid", ["V"], 5, 23, "Se c'è una riga con 4 carte con Echo diversi +9. Se c'è una colonna così +9."),
  card("calia", "Calia", ["V"], 7, 23, "Se c'è una riga con almeno 3 carte con Echo uguali +8. Se c'è una colonna così +8."),
  card("ruth", "Ruth", ["V"], 10, 26, "Per ogni carta adiacente con Echo 7 o meno +2."),
  card("finfer", "Finfer", ["V"], 4, 20, "Scegli una diagonale: per ogni Echo diverso lì +4. Scegli un Echo da 4 a 16: per le altre carte ogni Finfer ha quell'Echo."),
  card("silvia", "Silvia", ["V"], 7, 31, "Scegli un Echo: per ogni carta adiacente con quell'Echo +3."),
  card("radikan", "Radikan", ["V"], 0, 44, "Per ogni Echo diverso nella Comunità +4.", true),
  // Multifamiglia
  card("kelvin", "Kelvin", ["O", "F"], 8, 28, "Scegli una famiglia: per ogni carta di quella famiglia con nome diverso +2."),
  card("kurma", "Kurma", ["V", "O"], 8, 24, "Se in questa riga ci sono almeno 3 carte con Echo 8 o più +8. Se in questa colonna +8."),
  card("s-na1l", "S-NA1L", ["R", "F"], 12, 28, "Scegli una famiglia: per ogni carta di quella famiglia nella regione continua più grande (adiacenza ortogonale) +1."),
  card("kalsifer", "Kalsifer", ["V", "R"], 12, 36, "Per ogni coppia di carte con lo stesso nome +3."),
  card("ulisse", "Ulisse", ["V", "F"], 4, 22, "Scegli una famiglia: se ne hai almeno una in ogni riga +9; in ogni colonna +9."),
  card("krass-e-buzz", "Krass & Buzz", ["R", "O"], 10, 26, "Ottieni Armonia pari all'Echo più basso tra le carte adiacenti ortogonalmente non speciali."),
  card("glisper", "Glisper", ["F", "O", "R", "V"], 10, 26, "Appartiene a tutte le famiglie. Per ogni carta con nome diverso +1."),
];

export const CARD: Record<CardId, Card> = Object.fromEntries(CARDS.map((c) => [c.id, c])) as Record<CardId, Card>;

/** Picker groups, in the live app's order: four families, then the multi-family cards. */
export const GROUPS: readonly { id: Family | "M"; name: string; cards: readonly Card[] }[] = [
  { id: "F", name: FAMILY_NAMES.F, cards: CARDS.filter((c) => c.families.length === 1 && c.families[0] === "F") },
  { id: "O", name: FAMILY_NAMES.O, cards: CARDS.filter((c) => c.families.length === 1 && c.families[0] === "O") },
  { id: "R", name: FAMILY_NAMES.R, cards: CARDS.filter((c) => c.families.length === 1 && c.families[0] === "R") },
  { id: "V", name: FAMILY_NAMES.V, cards: CARDS.filter((c) => c.families.length === 1 && c.families[0] === "V") },
  { id: "M", name: "Multifamiglia", cards: CARDS.filter((c) => c.families.length > 1) },
];

export const isCardId = (value: unknown): value is CardId => typeof value === "string" && value in CARD;
