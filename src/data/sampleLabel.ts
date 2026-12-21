import type { BiohazardLevel, LabelData } from "../types/label";

/** Données de démonstration (reprises à l'identique de la version d'origine). */
export const sampleLabel: LabelData = {
  collection: {
    din: "A9996 17 123456 00 S",
    center: "City,State, ZIP Code",
    date: {
      local: "31 MAR 2017 12:15",
      utc: "31 MAR 2017 10:15 UTC",
      barcode: "0170901215",
    },
  },
  product: {
    code: "S1697400",
    name: "HPC, MARROW",
    characteristics: "Heparin/XX/rt|3rd Party Comp:Yes|Other Additives:Yes|Mononuclear cell enriched",
    totalVolume: "250",
    anticoagulantVolume: "6",
    additive: "Citrate",
    cryopreserved: false,
    temperature: { min: "1", max: "10" },
    forTransplant: true,
  },
  donation: {
    aboGroup: "O",
    rhD: "positive",
    bloodGroupBarcode: "4700",
    type: "allogeneic",
    anonymous: false,
    donor: { name: "SMITH", firstName: "John", id: "1234567", dateOfBirth: "17 NOV 1983" },
    biohazardLevel: 0,
  },
  expiry: {
    date: {
      local: "1 APR 2017 12:15",
      utc: "1 APR 2017 10:15 UTC",
      barcode: "0170911215",
    },
    recipient: { name: "SMITH", firstName: "John", id: "1234567", dateOfBirth: "17 NOV 1983" },
    processingFacility: "Elsewhere, worldwide",
  },
  sec: "PL001499Z549917123456 A00T041600320181231",
};

/** Copie des données avec un niveau de risque biologique différent. */
export const withBiohazard = (label: LabelData, level: BiohazardLevel): LabelData => ({
  ...label,
  donation: { ...label.donation, biohazardLevel: level },
});
