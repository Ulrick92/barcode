/**
 * Formats d'étiquettes, en millimètres. Les dimensions reprennent celles de l'aperçu web
 * (1 mm = 3,7795 px CSS). Elles peuvent être ajustées ici si votre rouleau d'étiquettes diffère.
 */
export type LabelFormatId = "base10x10" | "partial" | "cryo";

export interface LabelFormat {
  id: LabelFormatId;
  name: string;
  widthMm: number;
  heightMm: number;
}

export const LABEL_FORMATS: Record<LabelFormatId, LabelFormat> = {
  base10x10: { id: "base10x10", name: "Étiquette de base 10 × 10", widthMm: 95, heightMm: 95 },
  partial: { id: "partial", name: "Étiquette partielle 3 × 4", widthMm: 36, heightMm: 17 },
  cryo: { id: "cryo", name: "Étiquette cryo", widthMm: 90, heightMm: 35 },
};
