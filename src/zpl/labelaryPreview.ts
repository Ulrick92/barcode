import type { LabelFormat } from "./labelFormats";

/**
 * Aperçu des étiquettes ZPL avec l'API Labelary (rendu en PNG).
 * L'adresse peut être remplacée par une instance auto-hébergée avec la variable VITE_LABELARY_URL.
 * Attention : le code ZPL, données de l'étiquette comprises, est envoyé à ce service.
 */
export const LABELARY_URL: string = import.meta.env.VITE_LABELARY_URL ?? "https://api.labelary.com";

const MM_PER_INCH = 25.4;

/** Dimensions en pouces avec 2 décimales, comme les attend Labelary. */
export const formatInches = (mmValue: number): string => (mmValue / MM_PER_INCH).toFixed(2);

export const labelaryUrl = (format: LabelFormat, dpmm = 8, baseUrl = LABELARY_URL): string =>
  `${baseUrl}/v1/printers/${dpmm}dpmm/labels/${formatInches(format.widthMm)}x${formatInches(format.heightMm)}/0/`;

/** Demande l'image PNG de l'étiquette ; renvoie une URL d'objet à libérer avec URL.revokeObjectURL. */
export const fetchLabelPreview = async (
  zpl: string,
  format: LabelFormat,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<string> => {
  const response = await fetchImpl(labelaryUrl(format), {
    method: "POST",
    headers: { Accept: "image/png", "Content-Type": "application/x-www-form-urlencoded" },
    body: zpl,
    signal,
  });
  if (!response.ok) {
    throw new Error(`Aperçu indisponible (HTTP ${response.status})`);
  }
  return URL.createObjectURL(await response.blob());
};
