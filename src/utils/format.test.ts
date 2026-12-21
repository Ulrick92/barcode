import { capitalizeWords, compactDin, displayedCharacteristics, removeTime, splitDin } from "./format";

describe("capitalizeWords", () => {
  it("met une majuscule à chaque mot", () => {
    expect(capitalizeWords("mononuclear cell enriched")).toBe("Mononuclear Cell Enriched");
  });
  it("met le reste du mot en minuscules", () => {
    expect(capitalizeWords("OTHER ADDITIVES:YES")).toBe("Other Additives:yes");
  });
  it("gère une chaîne vide", () => {
    expect(capitalizeWords("")).toBe("");
  });
});

describe("splitDin", () => {
  it("découpe un DIN ISBT 128 en ses cinq parties", () => {
    expect(splitDin("A9996 17 123456 00 S")).toEqual({
      facility: "A9996",
      year: "17",
      sequence: "123456",
      flag: "00",
      check: "S",
    });
  });
  it("tolère les espaces multiples et les parties manquantes", () => {
    expect(splitDin("  A9996   17 ")).toEqual({ facility: "A9996", year: "17", sequence: "", flag: "", check: "" });
  });
});

describe("compactDin", () => {
  it("supprime tous les espaces", () => {
    expect(compactDin("A9996 17 123456 00 S")).toBe("A99961712345600S");
  });
});

describe("displayedCharacteristics", () => {
  it("ignore le premier élément et capitalise les suivants", () => {
    expect(displayedCharacteristics("Heparin/XX/rt|3rd Party Comp:Yes|Other Additives:Yes|Mononuclear cell enriched")).toEqual([
      "3rd Party Comp:yes",
      "Other Additives:yes",
      "Mononuclear Cell Enriched",
    ]);
  });
  it("renvoie une liste vide sans caractéristique", () => {
    expect(displayedCharacteristics("")).toEqual([]);
    expect(displayedCharacteristics("Heparin/XX/rt")).toEqual([]);
  });
});

describe("removeTime", () => {
  it("retire l'heure d'une date", () => {
    expect(removeTime("31 MAR 2017 12:15")).toBe("31 MAR 2017");
  });
});
