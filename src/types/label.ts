/** Date d'une étiquette : affichage local, affichage UTC et donnée codée ISBT 128 (cyyjjjhhmm). */
export interface LabelDate {
  local: string;
  utc: string;
  barcode: string;
}

export interface Person {
  name: string;
  firstName: string;
  id: string;
  dateOfBirth: string;
}

export type DonationType = "allogeneic" | "autologous";

/**
 * 0 : aucune mention
 * 1 : logo + « Not evaluated for infectious substances »
 * 2 : logo + « Warning: advise patient of communicable disease risks »
 */
export type BiohazardLevel = 0 | 1 | 2;

export interface LabelData {
  collection: {
    /** Numéro d'identification du don (DIN), parties séparées par des espaces. */
    din: string;
    center: string;
    date: LabelDate;
  };
  product: {
    code: string;
    name: string;
    /** Caractéristiques séparées par « | » ; le premier élément n'est pas affiché. */
    characteristics: string;
    totalVolume: string;
    anticoagulantVolume: string;
    additive: string;
    cryopreserved: boolean;
    temperature: { min: string; max: string };
    forTransplant: boolean;
  };
  donation: {
    aboGroup: string;
    rhD: string;
    /** Donnée codée du groupe sanguin (code-barres ABO/RhD). */
    bloodGroupBarcode: string;
    type: DonationType;
    anonymous: boolean;
    donor: Person;
    biohazardLevel: BiohazardLevel;
  };
  expiry: {
    date: LabelDate;
    recipient: Person;
    processingFacility: string;
  };
  sec: string;
}
