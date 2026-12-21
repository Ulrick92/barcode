/** Met une majuscule au début de chaque mot (« mononuclear cell » → « Mononuclear Cell »). */
export const capitalizeWords = (value: string): string =>
  value
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/** Parties d'un DIN ISBT 128 : préfixe établissement, année, numéro de séquence, drapeau, caractère de contrôle. */
export interface DinParts {
  facility: string;
  year: string;
  sequence: string;
  flag: string;
  check: string;
}

export const splitDin = (din: string): DinParts => {
  const [facility = "", year = "", sequence = "", flag = "", check = ""] = din.trim().split(/\s+/);
  return { facility, year, sequence, flag, check };
};

/** DIN sans espaces, tel qu'il est codé dans le code-barres. */
export const compactDin = (din: string): string => din.replace(/\s+/g, "");

/** Caractéristiques produit à afficher (le premier élément de la liste n'est pas affiché). */
export const displayedCharacteristics = (characteristics: string): string[] =>
  characteristics
    .split("|")
    .slice(1)
    .map((item) => capitalizeWords(item.trim()))
    .filter(Boolean);

/** Retire le dernier élément (l'heure) d'une date « 31 MAR 2017 12:15 ». */
export const removeTime = (date: string): string => date.trim().split(/\s+/).slice(0, -1).join(" ");
