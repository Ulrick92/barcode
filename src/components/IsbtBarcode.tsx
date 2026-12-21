import Barcode from "react-barcode";

interface IsbtBarcodeProps {
  value: string;
  /** Largeur du module le plus fin, en pixels. */
  width: number;
  height: number;
  /** Taille du texte lisible ; 0 pour ne pas l'afficher. */
  fontSize?: number;
}

/** Code-barres Code 128 utilisé sur les étiquettes ISBT 128. */
export const IsbtBarcode = ({ value, width, height, fontSize = 0 }: IsbtBarcodeProps) => (
  <Barcode
    value={value}
    format="CODE128"
    width={width}
    height={height}
    margin={0}
    fontSize={fontSize || undefined}
    displayValue={fontSize > 0}
    textAlign="left"
    renderer="svg"
  />
);
