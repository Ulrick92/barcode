import type { LabelData } from "../types/label";
import { sampleLabel, withBiohazard } from "./sampleLabel";

export interface AppLabels {
  base10x10: LabelData;
  partial: LabelData;
  cryo: LabelData;
}

/** Jeu de démonstration : identique à la version d'origine (risque biologique de niveau 1 sur l'étiquette partielle). */
export const defaultLabels: AppLabels = {
  base10x10: sampleLabel,
  partial: withBiohazard(sampleLabel, 1),
  cryo: sampleLabel,
};
