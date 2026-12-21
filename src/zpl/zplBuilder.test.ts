import { ZplLabel, escapeFieldData, mm } from "./zplBuilder";

describe("mm", () => {
  it("convertit les millimètres en points à 203 dpi (8 points/mm)", () => {
    expect(mm(95)).toBe(760);
    expect(mm(2.5)).toBe(20);
    expect(mm(10, 12)).toBe(120);
  });
});

describe("escapeFieldData", () => {
  it("échappe ^, ~ et \\ en hexadécimal pour ^FH", () => {
    expect(escapeFieldData("A^B~C\\D")).toBe("A\\5EB\\7EC\\5CD");
  });
  it("laisse le texte ordinaire intact", () => {
    expect(escapeFieldData("SMITH, John 17 NOV 1983")).toBe("SMITH, John 17 NOV 1983");
  });
});

describe("ZplLabel", () => {
  it("encadre les commandes par ^XA/^XZ avec la taille de l'étiquette", () => {
    const zpl = new ZplLabel(760, 760).toString();
    expect(zpl.split("\n")).toEqual(["^XA", "^CI28", "^PW760", "^LL760", "^LH0,0", "^XZ"]);
  });

  it("génère un champ texte, avec bloc et rotation", () => {
    const zpl = new ZplLabel(100, 100)
      .text(10, 20, "Hello", { size: 18 })
      .text(0, 0, "Centre", { size: 20, width: 16, blockWidth: 300, maxLines: 2, align: "C", rotation: "R" })
      .toString();
    expect(zpl).toContain("^FO10,20^A0N,18,18^FH\\^FDHello^FS");
    expect(zpl).toContain("^FO0,0^A0R,20,16^FB300,2,0,C,0^FH\\^FDCentre^FS");
  });

  it("génère un Code 128 avec ou sans texte lisible", () => {
    const zpl = new ZplLabel(100, 100)
      .code128(5, 6, "S1697400", { height: 56 })
      .code128(5, 6, "0170911215", { height: 40, moduleWidth: 3, humanReadable: true })
      .toString();
    expect(zpl).toContain("^BY2,3,56^FO5,6^BCN,56,N,N,N,A^FDS1697400^FS");
    expect(zpl).toContain("^BY3,3,40^FO5,6^BCN,40,Y,N,N,A^FD0170911215^FS");
  });

  it("génère QR code, cadre, graphique et commentaire", () => {
    const zpl = new ZplLabel(100, 100)
      .qrCode(1, 2, "DATA", 4)
      .box(0, 0, 50, 20, 1)
      .graphic(3, 4, "^GFA,2,2,1,FF00")
      .comment("Quadrant ^1")
      .toString();
    expect(zpl).toContain("^FO1,2^BQN,2,4^FDMA,DATA^FS");
    expect(zpl).toContain("^FO0,0^GB50,20,1^FS");
    expect(zpl).toContain("^FO3,4^GFA,2,2,1,FF00^FS");
    expect(zpl).toContain("^FX Quadrant  1");
  });

  it("lines renvoie la position suivante", () => {
    const label = new ZplLabel(100, 100);
    expect(label.lines(0, 10, ["a", "b", "c"], { size: 20 })).toBe(10 + 3 * 24);
    expect(label.lines(0, 0, ["a"], { size: 10, lineHeight: 15 })).toBe(15);
  });
});
