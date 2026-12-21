import { sampleLabel, withBiohazard } from "../data/sampleLabel";
import type { LabelData } from "../types/label";
import {
  biohazardMessage,
  fullName,
  qrPayload,
  recipientHeading,
  relatedDonorLines,
  storageMessage,
  usageMessage,
  volumeLines,
} from "./labelText";

const autologous: LabelData = { ...sampleLabel, donation: { ...sampleLabel.donation, type: "autologous" } };

describe("textes d'étiquette", () => {
  it("biohazardMessage suit les trois niveaux", () => {
    expect(biohazardMessage(0)).toBeNull();
    expect(biohazardMessage(1)).toBe("Not Evaluated For Infectious Substances");
    expect(biohazardMessage(2)).toBe("Warning: Advise Patient Of Communicable Disease Risks");
  });

  it("usageMessage et recipientHeading dépendent du type de don", () => {
    expect(usageMessage(sampleLabel)).toBe("For Use By Intended Recipient Only");
    expect(recipientHeading(sampleLabel)).toBe("Intended Recipient:");
    expect(usageMessage(autologous)).toBe("For Autologous Use Only");
    expect(recipientHeading(autologous)).toBe("Donor/Recipient:");
  });

  it("relatedDonorLines : complet, anonyme, ou vide pour un don autologue", () => {
    expect(relatedDonorLines(sampleLabel)).toEqual([
      "Related Donor:",
      "SMITH, John",
      "Donor ID: 1234567",
      "Date of Birth: 17 NOV 1983",
    ]);
    const anonymous = { ...sampleLabel, donation: { ...sampleLabel.donation, anonymous: true } };
    expect(relatedDonorLines(anonymous)).toEqual(["Related Donor:", "Donor ID: 1234567"]);
    expect(relatedDonorLines(autologous)).toEqual([]);
  });

  it("volumeLines remplace les volumes manquants par __", () => {
    expect(volumeLines(sampleLabel)).toEqual(["Total Volume 250 mL containing", "approx 6 mL Citrate"]);
    const empty = { ...sampleLabel, product: { ...sampleLabel.product, totalVolume: "", anticoagulantVolume: "" } };
    expect(volumeLines(empty)).toEqual(["Total Volume __ mL containing", "approx __ mL Citrate"]);
  });

  it("storageMessage distingue les produits cryoconservés", () => {
    expect(storageMessage(sampleLabel)).toBe("Store at 1C to 10C");
    const cryo = { ...sampleLabel, product: { ...sampleLabel.product, cryopreserved: true } };
    expect(storageMessage(cryo)).toBe("Store at -150C or Colder");
  });

  it("qrPayload assemble DIN, code produit et péremption sans espaces", () => {
    expect(qrPayload(sampleLabel)).toBe("A99961712345600S,S1697400,0170911215");
  });

  it("fullName et withBiohazard", () => {
    expect(fullName(sampleLabel.expiry.recipient)).toBe("SMITH, John");
    expect(withBiohazard(sampleLabel, 2).donation.biohazardLevel).toBe(2);
    expect(sampleLabel.donation.biohazardLevel).toBe(0);
  });
});
