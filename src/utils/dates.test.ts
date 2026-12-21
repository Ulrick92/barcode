import { computeExpiry, dayOfYear, formatLabelDate, isbtDateTimeCode } from "./dates";

describe("dayOfYear", () => {
  it("vaut 1 le 1er janvier et 90 le 31 mars d'une année non bissextile", () => {
    expect(dayOfYear(new Date(2017, 0, 1, 0, 0))).toBe(1);
    expect(dayOfYear(new Date(2017, 2, 31, 12, 15))).toBe(90);
  });
  it("tient compte des années bissextiles", () => {
    expect(dayOfYear(new Date(2020, 11, 31, 23, 59))).toBe(366);
  });
  it("n'est pas faussé par le passage à l'heure d'été", () => {
    expect(dayOfYear(new Date(2017, 2, 26, 12, 0))).toBe(85);
  });
});

describe("isbtDateTimeCode", () => {
  it("produit le format cyyjjjhhmm des données d'exemple", () => {
    expect(isbtDateTimeCode(new Date(2017, 2, 31, 12, 15))).toBe("0170901215");
    expect(isbtDateTimeCode(new Date(2017, 3, 1, 12, 15))).toBe("0170911215");
  });
  it("complète le jour et l'heure avec des zéros", () => {
    expect(isbtDateTimeCode(new Date(2026, 0, 5, 8, 3))).toBe("0260050803");
  });
});

describe("formatLabelDate", () => {
  it("donne l'heure locale (Paris) et l'heure UTC", () => {
    expect(formatLabelDate(new Date(Date.UTC(2017, 2, 31, 10, 15)))).toEqual({
      local: "31 MAR 2017 12:15",
      utc: "31 MAR 2017 10:15 UTC",
    });
  });
  it("utilise la date UTC quand elle diffère de la date locale", () => {
    expect(formatLabelDate(new Date(Date.UTC(2017, 0, 1, 23, 30)))).toEqual({
      local: "2 JAN 2017 00:30",
      utc: "1 JAN 2017 23:30 UTC",
    });
  });
});

describe("computeExpiry", () => {
  const start = new Date(Date.UTC(2017, 2, 31, 10, 15));
  it("ajoute des jours quand ils sont fournis", () => {
    expect(computeExpiry(start, 14, 72).toISOString()).toBe("2017-04-14T10:15:00.000Z");
  });
  it("ajoute des heures quand le nombre de jours est nul", () => {
    expect(computeExpiry(start, 0, 24).toISOString()).toBe("2017-04-01T10:15:00.000Z");
  });
});
