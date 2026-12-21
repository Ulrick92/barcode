import type { LabelData, Person } from "../types/label";
import { compactDin } from "./format";

/** Textes partagés entre l'aperçu web et le code ZPL, pour garantir le même contenu. */

export const biohazardMessage = (level: LabelData["donation"]["biohazardLevel"]): string | null => {
  if (level === 1) return "Not Evaluated For Infectious Substances";
  if (level === 2) return "Warning: Advise Patient Of Communicable Disease Risks";
  return null;
};

export const usageMessage = (label: LabelData): string =>
  label.donation.type === "allogeneic" ? "For Use By Intended Recipient Only" : "For Autologous Use Only";

export const recipientHeading = (label: LabelData): string =>
  label.donation.type === "allogeneic" ? "Intended Recipient:" : "Donor/Recipient:";

export const fullName = (person: Person): string => `${person.name}, ${person.firstName}`;

/** Lignes « Related Donor » (dons allogéniques uniquement). */
export const relatedDonorLines = (label: LabelData): string[] => {
  const { type, anonymous, donor } = label.donation;
  if (type !== "allogeneic") return [];
  if (anonymous) return ["Related Donor:", `Donor ID: ${donor.id}`];
  return ["Related Donor:", fullName(donor), `Donor ID: ${donor.id}`, `Date of Birth: ${donor.dateOfBirth}`];
};

export const volumeLines = (label: LabelData): [string, string] => [
  `Total Volume ${label.product.totalVolume || "__"} mL containing`,
  `approx ${label.product.anticoagulantVolume || "__"} mL ${label.product.additive}`,
];

export const storageMessage = (label: LabelData): string =>
  label.product.cryopreserved
    ? "Store at -150C or Colder"
    : `Store at ${label.product.temperature.min}C to ${label.product.temperature.max}C`;

/** Contenu du QR code : DIN, code produit et date de péremption. */
export const qrPayload = (label: LabelData): string =>
  [compactDin(label.collection.din), label.product.code, label.expiry.date.barcode].join(",");
