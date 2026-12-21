import { sampleLabel, withBiohazard } from "../data/sampleLabel";
import { BIOHAZARD_GFA_LARGE, BIOHAZARD_GFA_SMALL } from "./biohazardGraphic";
import {
  base10x10Zpl,
  buildZebraLabels,
  cryoDetailZpl,
  cryoMainZpl,
  partialBarcodeZpl,
  partialQrZpl,
} from "./labels";

const generators = {
  base10x10: { fn: base10x10Zpl, size: ["^PW760", "^LL760"] },
  partialBarcode: { fn: partialBarcodeZpl, size: ["^PW288", "^LL136"] },
  partialQr: { fn: partialQrZpl, size: ["^PW288", "^LL136"] },
  cryoMain: { fn: cryoMainZpl, size: ["^PW720", "^LL280"] },
  cryoDetail: { fn: cryoDetailZpl, size: ["^PW720", "^LL280"] },
};

describe.each(Object.entries(generators))("ZPL %s", (_name, { fn, size }) => {
  const zpl = fn(sampleLabel);

  it("est une étiquette ZPL complète à la bonne taille", () => {
    expect(zpl.startsWith("^XA\n^CI28")).toBe(true);
    expect(zpl.endsWith("^XZ")).toBe(true);
    size.forEach((command) => expect(zpl).toContain(command));
  });

  it("contient le DIN lisible et le nom du receveur", () => {
    expect(zpl).toContain("A9996 17 123456");
    expect(zpl).toContain("SMITH, John");
  });

  it("n'utilise que des champs fermés", () => {
    const opened = (zpl.match(/\^FD/g) ?? []).length;
    const closed = (zpl.match(/\^FS/g) ?? []).length;
    expect(closed).toBeGreaterThanOrEqual(opened);
  });

  it("n'affiche le logo biohazard que si le niveau est supérieur à 0", () => {
    expect(zpl).not.toContain("^GFA");
    expect(fn(withBiohazard(sampleLabel, 1))).toContain("^GFA");
  });
});

describe("étiquette de base 10 × 10", () => {
  const zpl = base10x10Zpl(sampleLabel);

  it("code le DIN, les dates, le produit et le groupe sanguin en Code 128", () => {
    expect(zpl).toContain("^FDA99961712345600S^FS");
    expect(zpl).toContain("^FD0170901215^FS");
    expect(zpl).toContain("^FD0170911215^FS");
    expect(zpl).toContain("^FDS1697400^FS");
    expect(zpl).toContain("^FD4700^FS");
  });

  it("contient le QR code et le code SEC", () => {
    expect(zpl).toContain("^BQN,2,2^FDMA,A99961712345600S,S1697400,0170911215^FS");
    expect(zpl).toContain("SEC: PL001499Z549917123456 A00T041600320181231");
  });

  it("reprend les textes produit et conservation", () => {
    expect(zpl).toContain("HPC, MARROW, for transplant");
    expect(zpl).toContain("Mononuclear Cell Enriched");
    expect(zpl).toContain("Total Volume 250 mL containing");
    expect(zpl).toContain("Store at 1C to 10C");
    expect(zpl).toContain("Related Donor:");
  });

  it("affiche le message de niveau 2 avec le grand logo", () => {
    const level2 = base10x10Zpl(withBiohazard(sampleLabel, 2));
    expect(level2).toContain(BIOHAZARD_GFA_LARGE);
    expect(level2).toContain("WARNING: ADVISE PATIENT OF COMMUNICABLE DISEASE RISKS");
  });

  it("échappe les caractères spéciaux saisis dans les données", () => {
    const zpl2 = base10x10Zpl({ ...sampleLabel, collection: { ...sampleLabel.collection, center: "Lyon ^ Nord" } });
    expect(zpl2).toContain("Lyon \\5E Nord");
  });

  it("reste identique à la référence", () => {
    expect(zpl).toMatchSnapshot();
  });
});

describe("étiquettes partielles et cryo", () => {
  it("la variante code-barres code le DIN, la variante QR code le contenu du QR", () => {
    expect(partialBarcodeZpl(sampleLabel)).toContain("^BCN,30,N,N,N,A^FDA99961712345600S^FS");
    expect(partialQrZpl(sampleLabel)).toContain("^FDMA,A99961712345600S,S1697400,0170911215^FS");
  });

  it("les étiquettes partielles utilisent le petit logo et le texte BIOHAZARD", () => {
    const zpl = partialBarcodeZpl(withBiohazard(sampleLabel, 1));
    expect(zpl).toContain(BIOHAZARD_GFA_SMALL);
    expect(zpl).toContain("BIOHAZARD");
  });

  it("les étiquettes cryo affichent les dates sans heure", () => {
    expect(cryoMainZpl(sampleLabel)).toContain("Collection Date: 31 MAR 2017");
    expect(cryoMainZpl(sampleLabel)).toContain("Expiry Date: 1 APR 2017");
    expect(cryoDetailZpl(sampleLabel)).toContain("Store at 1C to 10C");
  });
});

describe("buildZebraLabels", () => {
  it("produit les cinq étiquettes de l'application", () => {
    const labels = buildZebraLabels({ base10x10: sampleLabel, partial: sampleLabel, cryo: sampleLabel });
    expect(labels.map((label) => label.id)).toEqual([
      "base10x10",
      "partialBarcode",
      "partialQr",
      "cryoMain",
      "cryoDetail",
    ]);
    labels.forEach((label) => expect(label.zpl).toMatch(/^\^XA[\s\S]*\^XZ$/));
  });
});
