/**
 * Petit constructeur de code ZPL II (imprimantes Zebra).
 * Toutes les coordonnées sont en points (dots). Résolution par défaut : 203 dpi = 8 points/mm.
 */

export const DOTS_PER_MM = 8;

export const mm = (value: number, dotsPerMm = DOTS_PER_MM): number => Math.round(value * dotsPerMm);

/**
 * Échappe une donnée de champ pour ^FH : les caractères ^ ~ \ seraient interprétés par l'imprimante.
 * Ils sont remplacés par leur code hexadécimal précédé de « \ ».
 */
export const escapeFieldData = (value: string): string =>
  value.replace(/[\\^~]/g, (char) => `\\${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);

export type Align = "L" | "C" | "R" | "J";

export interface TextOptions {
  /** Hauteur de la police en points. */
  size?: number;
  /** Largeur de la police en points (par défaut égale à la hauteur). */
  width?: number;
  /** Largeur du bloc pour le retour à la ligne et l'alignement (^FB). */
  blockWidth?: number;
  maxLines?: number;
  align?: Align;
  /** Rotation : N normal, R 90°, I 180°, B 270°. */
  rotation?: "N" | "R" | "I" | "B";
  /** Texte blanc sur fond noir (^FR, à combiner avec une zone noire). */
  reverse?: boolean;
}

export interface BarcodeOptions {
  /** Hauteur des barres en points. */
  height: number;
  /** Largeur du module le plus fin en points (^BY). */
  moduleWidth?: number;
  /** Afficher le texte lisible sous le code-barres. */
  humanReadable?: boolean;
}

export class ZplLabel {
  private readonly commands: string[] = [];

  constructor(
    readonly widthDots: number,
    readonly heightDots: number,
  ) {}

  text(x: number, y: number, value: string, options: TextOptions = {}): this {
    const { size = 20, width = size, blockWidth, maxLines = 1, align = "L", rotation = "N", reverse = false } = options;
    const block = blockWidth ? `^FB${blockWidth},${maxLines},0,${align},0` : "";
    this.commands.push(
      `^FO${x},${y}^A0${rotation},${size},${width}${block}${reverse ? "^FR" : ""}^FH\\^FD${escapeFieldData(value)}^FS`,
    );
    return this;
  }

  /** Plusieurs lignes de texte les unes sous les autres ; renvoie la position y suivante. */
  lines(x: number, y: number, values: string[], options: TextOptions & { lineHeight?: number } = {}): number {
    const lineHeight = options.lineHeight ?? Math.round((options.size ?? 20) * 1.2);
    values.forEach((value, index) => this.text(x, y + index * lineHeight, value, options));
    return y + values.length * lineHeight;
  }

  /** Code-barres Code 128, sous-ensembles choisis automatiquement (mode A). */
  code128(x: number, y: number, data: string, options: BarcodeOptions): this {
    const { height, moduleWidth = 2, humanReadable = false } = options;
    const hr = humanReadable ? "Y" : "N";
    this.commands.push(`^BY${moduleWidth},3,${height}^FO${x},${y}^BCN,${height},${hr},N,N,A^FD${data}^FS`);
    return this;
  }

  /** QR code, correction d'erreur M, saisie automatique. */
  qrCode(x: number, y: number, data: string, magnification = 3): this {
    this.commands.push(`^FO${x},${y}^BQN,2,${magnification}^FDMA,${data}^FS`);
    return this;
  }

  /** Rectangle ou trait (^GB). */
  box(x: number, y: number, width: number, height: number, thickness = 2): this {
    this.commands.push(`^FO${x},${y}^GB${width},${height},${thickness}^FS`);
    return this;
  }

  /** Graphique déjà encodé en ^GFA. */
  graphic(x: number, y: number, gfa: string): this {
    this.commands.push(`^FO${x},${y}${gfa}^FS`);
    return this;
  }

  comment(value: string): this {
    this.commands.push(`^FX ${value.replace(/[\\^~]/g, " ")}`);
    return this;
  }

  /** Code ZPL complet : ^XA … ^XZ, encodage UTF-8 (^CI28), taille de l'étiquette. */
  toString(): string {
    return ["^XA", "^CI28", `^PW${this.widthDots}`, `^LL${this.heightDots}`, "^LH0,0", ...this.commands, "^XZ"].join(
      "\n",
    );
  }
}
