const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;

const pad = (value: number, size = 2): string => String(value).padStart(size, "0");

/** Date affichée sur l'étiquette : heure locale et heure UTC (« 31 MAR 2017 12:15 »). */
export const formatLabelDate = (date: Date): { local: string; utc: string } => ({
  local: `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`,
  utc: `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`,
});

/** Jour de l'année (1 à 366) en heure locale. */
export const dayOfYear = (date: Date): number => {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() - startOfYear.getTime() + (startOfYear.getTimezoneOffset() - date.getTimezoneOffset()) * 60_000;
  return Math.floor(diff / 86_400_000);
};

/**
 * Donnée de date et heure ISBT 128 au format cyyjjjhhmm :
 * c = 0, yy = année sur 2 chiffres, jjj = jour de l'année, hhmm = heure locale.
 */
export const isbtDateTimeCode = (date: Date): string =>
  `0${String(date.getFullYear()).slice(-2)}${pad(dayOfYear(date), 3)}${pad(date.getHours())}${pad(date.getMinutes())}`;

/** Date de péremption : `days` jours si `days` > 0, sinon `hours` heures. */
export const computeExpiry = (date: Date, days: number, hours: number): Date => {
  const totalHours = days > 0 ? days * 24 : hours;
  return new Date(date.getTime() + totalHours * 3_600_000);
};
