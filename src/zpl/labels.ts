import type { LabelData } from "../types/label";
import { compactDin, displayedCharacteristics, removeTime, splitDin } from "../utils/format";
import {
  biohazardMessage,
  fullName,
  qrPayload,
  recipientHeading,
  relatedDonorLines,
  storageMessage,
  usageMessage,
  volumeLines,
} from "../utils/labelText";
import { BIOHAZARD_GFA_LARGE, BIOHAZARD_GFA_SMALL } from "./biohazardGraphic";
import { LABEL_FORMATS, type LabelFormatId } from "./labelFormats";
import { ZplLabel, mm } from "./zplBuilder";

const createLabel = (id: LabelFormatId): ZplLabel => {
  const format = LABEL_FORMATS[id];
  return new ZplLabel(mm(format.widthMm), mm(format.heightMm));
};

/** DIN lisible : « A9996 17 123456 », drapeau tourné de 90° et caractère de contrôle encadré. */
const drawDinText = (zpl: ZplLabel, x: number, y: number, din: string, size: number): void => {
  const parts = splitDin(din);
  const main = `${parts.facility} ${parts.year} ${parts.sequence}`;
  const charWidth = Math.round(size * 0.5);
  const mainWidth = main.length * charWidth;
  zpl.text(x, y, main, { size });
  const flagX = x + mainWidth + Math.round(charWidth / 2);
  zpl.text(flagX, y, parts.flag, { size: Math.round(size * 0.7), rotation: "R" });
  const checkX = flagX + Math.round(size * 0.9);
  zpl.box(checkX - 2, y - 2, size, size + 2, 1);
  zpl.text(checkX, y, parts.check, { size: Math.round(size * 0.8), blockWidth: size - 4, align: "C" });
};

/** Étiquette de base 10 × 10 : quatre quadrants ISBT 128, QR code et code SEC. */
export const base10x10Zpl = (label: LabelData): string => {
  const zpl = createLabel("base10x10");
  const half = zpl.widthDots / 2;
  const leftX = 16;
  const rightX = half + 26;
  const colWidth = half - 42;
  const { collection, product, donation, expiry } = label;

  // Quadrant 1 : DIN, centre de prélèvement, date de prélèvement
  zpl.comment("Quadrant 1 - DIN et prelevement");
  zpl.code128(leftX, 16, compactDin(collection.din), { height: 72, moduleWidth: 2 });
  drawDinText(zpl, leftX, 96, collection.din, 26);
  zpl.text(leftX, 132, "Collection Center or Registry", { size: 20, blockWidth: colWidth, align: "C" });
  zpl.text(leftX, 156, collection.center, { size: 18, blockWidth: colWidth, align: "C" });
  zpl.text(leftX, 192, "Collection", { size: 16 });
  zpl.text(leftX, 210, "Date/Time", { size: 16 });
  zpl.code128(leftX + 90, 184, collection.date.barcode, { height: 56, moduleWidth: 2, humanReadable: true });
  zpl.text(leftX, 272, collection.date.local.toUpperCase(), { size: 18, blockWidth: colWidth, align: "C" });
  zpl.text(leftX, 294, `(${collection.date.utc.toUpperCase()})`, { size: 18, blockWidth: colWidth, align: "C" });
  zpl.text(leftX, 326, "Do Not Irradiate", { size: 20, blockWidth: colWidth, align: "C" });
  zpl.text(leftX, 350, "Do Not Use Leukoreduction Filter", { size: 20, blockWidth: colWidth, align: "C" });

  // Quadrant 2 : groupe sanguin, risque biologique, donneur
  zpl.comment("Quadrant 2 - groupe sanguin et donneur");
  zpl.code128(rightX, 16, donation.bloodGroupBarcode, { height: 72, moduleWidth: 3, humanReadable: true });
  zpl.text(rightX + 200, 20, donation.aboGroup, { size: 64, blockWidth: 140, align: "C" });
  zpl.text(rightX + 200, 90, `RhD ${donation.rhD}`, { size: 24, blockWidth: 140, align: "C" });
  let y = 136;
  const biohazard = biohazardMessage(donation.biohazardLevel);
  if (biohazard) {
    zpl.graphic(rightX + Math.round((colWidth - 80) / 2), y, BIOHAZARD_GFA_LARGE);
    y += 86;
    zpl.text(rightX, y, biohazard.toUpperCase(), { size: 18, blockWidth: colWidth, maxLines: 2, align: "C" });
    y += 46;
  }
  zpl.text(rightX, y, usageMessage(label), { size: 18, blockWidth: colWidth, maxLines: 2 });
  y += 30;
  zpl.lines(rightX, y, relatedDonorLines(label), { size: 20 });

  // Quadrant 3 : produit
  zpl.comment("Quadrant 3 - produit");
  const q3 = half + 16;
  zpl.code128(leftX + 60, q3, product.code, { height: 56, moduleWidth: 2, humanReadable: true });
  zpl.text(leftX, q3 + 92, `${product.name.toUpperCase()}${product.forTransplant ? ", for transplant" : ""}`, {
    size: 22,
    blockWidth: colWidth,
    maxLines: 2,
  });
  y = zpl.lines(leftX, q3 + 122, [...displayedCharacteristics(product.characteristics), "See Accompanying Documentation"], {
    size: 16,
    lineHeight: 18,
  });
  y = zpl.lines(leftX, y + 4, volumeLines(label), { size: 16, lineHeight: 18 });
  zpl.text(leftX, y, storageMessage(label), { size: 16 });

  // Quadrant 4 : péremption et receveur
  zpl.comment("Quadrant 4 - peremption et receveur");
  zpl.code128(rightX, q3, expiry.date.barcode, { height: 56, moduleWidth: 2, humanReadable: true });
  zpl.text(rightX + 250, q3 + 6, "Expiry Date", { size: 16 });
  zpl.text(rightX + 250, q3 + 24, "and Time", { size: 16 });
  zpl.text(rightX, q3 + 88, expiry.date.local.toUpperCase(), { size: 18, blockWidth: colWidth, align: "C" });
  zpl.text(rightX, q3 + 110, `(${expiry.date.utc.toUpperCase()})`, { size: 18, blockWidth: colWidth, align: "C" });
  zpl.lines(
    rightX,
    q3 + 144,
    [
      recipientHeading(label),
      fullName(expiry.recipient),
      `Recipient ID: ${expiry.recipient.id}`,
      `Date of Birth: ${expiry.recipient.dateOfBirth}`,
    ],
    { size: 20 },
  );
  zpl.text(rightX, q3 + 250, expiry.processingFacility, { size: 18 });

  // Bas de l'étiquette : QR code et code SEC
  zpl.comment("QR code et SEC");
  zpl.qrCode(leftX + 4, zpl.heightDots - 92, qrPayload(label), 2);
  zpl.text(leftX + 110, zpl.heightDots - 36, `SEC: ${label.sec}`.toUpperCase(), { size: 22 });

  return zpl.toString();
};

const partialFooter = (zpl: ZplLabel, label: LabelData, y: number, withProductLine: boolean): void => {
  const hasBiohazard = label.donation.biohazardLevel > 0;
  const textWidth = hasBiohazard ? 200 : 260;
  const lines = [
    label.product.name,
    ...(withProductLine ? [`Product: ${label.product.code}`] : []),
    `${recipientHeading(label)} ${fullName(label.expiry.recipient)}`,
    `Recipient ID: ${label.expiry.recipient.id}`,
  ];
  zpl.lines(8, y, lines, { size: 13, blockWidth: textWidth, lineHeight: 14 });
  if (hasBiohazard) {
    zpl.graphic(222, y - 4, BIOHAZARD_GFA_SMALL);
    zpl.text(204, y + 38, "BIOHAZARD", { size: 12, blockWidth: 76, align: "C" });
  }
  // Mention verticale « Partial Label » sur le bord droit
  zpl.text(zpl.widthDots - 16, 6, "Partial Label", { size: 11, rotation: "R" });
};

/** Étiquette partielle 3 × 4, variante avec code-barres du DIN. */
export const partialBarcodeZpl = (label: LabelData): string => {
  const zpl = createLabel("partial");
  zpl.code128(8, 4, compactDin(label.collection.din), { height: 30, moduleWidth: 1 });
  drawDinText(zpl, 8, 36, label.collection.din, 14);
  partialFooter(zpl, label, 56, true);
  return zpl.toString();
};

/** Étiquette partielle 3 × 4, variante avec QR code. */
export const partialQrZpl = (label: LabelData): string => {
  const zpl = createLabel("partial");
  zpl.qrCode(4, 0, qrPayload(label), 1);
  drawDinText(zpl, 76, 12, label.collection.din, 14);
  zpl.text(76, 32, `Product: ${label.product.code}`, { size: 13 });
  partialFooter(zpl, label, 66, false);
  return zpl.toString();
};

const productTitle = (label: LabelData): string =>
  `${label.product.name.toUpperCase()}${label.product.forTransplant ? ", for transplant" : ""}`;

/** Colonne droite commune aux deux étiquettes cryo. */
const cryoRightColumn = (zpl: ZplLabel, label: LabelData): void => {
  const half = zpl.widthDots / 2;
  const x = half + 16;
  const hasBiohazard = label.donation.biohazardLevel > 0;
  if (hasBiohazard) {
    zpl.graphic(x, 10, BIOHAZARD_GFA_SMALL);
    zpl.text(x + 50, 12, "BIOHAZARD", { size: 18 });
  }
  zpl.text(hasBiohazard ? x + 50 : x, hasBiohazard ? 34 : 14, usageMessage(label).toUpperCase(), {
    size: 16,
    blockWidth: hasBiohazard ? half - 74 : half - 24,
    maxLines: 2,
  });
  zpl.lines(
    x,
    84,
    [
      recipientHeading(label),
      fullName(label.expiry.recipient),
      `Recipient ID: ${label.expiry.recipient.id}`,
      `Date of Birth: ${label.expiry.recipient.dateOfBirth}`,
    ],
    { size: 20 },
  );
  zpl.lines(x, 200, ["Processing Facility", label.expiry.processingFacility], { size: 16 });
};

const cryoDates = (zpl: ZplLabel, label: LabelData, y: number): void => {
  zpl.text(16, y, `Collection Date: ${removeTime(label.collection.date.local)}`, { size: 16 });
  zpl.text(16, y + 19, `Expiry Date: ${removeTime(label.expiry.date.local)}`, { size: 16 });
  zpl.text(zpl.widthDots / 2 - 104, zpl.heightDots - 22, "Partial Label", { size: 15 });
};

/** Étiquette cryo, première partie : DIN, code produit, dates, receveur. */
export const cryoMainZpl = (label: LabelData): string => {
  const zpl = createLabel("cryo");
  const half = zpl.widthDots / 2;
  zpl.code128(16, 12, compactDin(label.collection.din), { height: 48, moduleWidth: 2 });
  drawDinText(zpl, 16, 64, label.collection.din, 20);
  zpl.code128(16, 92, label.product.code, { height: 52, moduleWidth: 2, humanReadable: true });
  zpl.text(16, 172, productTitle(label), { size: 20, blockWidth: half - 24 });
  cryoDates(zpl, label, 202);
  cryoRightColumn(zpl, label);
  return zpl.toString();
};

/** Étiquette cryo, deuxième partie : QR code, DIN, description complète du produit. */
export const cryoDetailZpl = (label: LabelData): string => {
  const zpl = createLabel("cryo");
  const half = zpl.widthDots / 2;
  zpl.qrCode(12, 4, qrPayload(label), 2);
  drawDinText(zpl, 104, 14, label.collection.din, 18);
  zpl.text(104, 40, `Product: ${label.product.code}`, { size: 16 });
  zpl.text(16, 84, productTitle(label), { size: 18, blockWidth: half - 24 });
  zpl.lines(
    16,
    106,
    [
      ...displayedCharacteristics(label.product.characteristics),
      ...volumeLines(label),
      storageMessage(label),
      "Collection Center or Registry",
      label.expiry.processingFacility,
    ],
    { size: 13, lineHeight: 14 },
  );
  cryoDates(zpl, label, 222);
  cryoRightColumn(zpl, label);
  return zpl.toString();
};

export type ZebraLabelId = "base10x10" | "partialBarcode" | "partialQr" | "cryoMain" | "cryoDetail";

export interface ZebraLabel {
  id: ZebraLabelId;
  format: LabelFormatId;
  title: string;
  zpl: string;
}

/** Toutes les étiquettes de l'application, au format ZPL. */
export const buildZebraLabels = (data: {
  base10x10: LabelData;
  partial: LabelData;
  cryo: LabelData;
}): ZebraLabel[] => [
  { id: "base10x10", format: "base10x10", title: "Étiquette de base 10 × 10", zpl: base10x10Zpl(data.base10x10) },
  { id: "partialBarcode", format: "partial", title: "Étiquette partielle (code-barres)", zpl: partialBarcodeZpl(data.partial) },
  { id: "partialQr", format: "partial", title: "Étiquette partielle (QR code)", zpl: partialQrZpl(data.partial) },
  { id: "cryoMain", format: "cryo", title: "Étiquette cryo (1/2)", zpl: cryoMainZpl(data.cryo) },
  { id: "cryoDetail", format: "cryo", title: "Étiquette cryo (2/2)", zpl: cryoDetailZpl(data.cryo) },
];
