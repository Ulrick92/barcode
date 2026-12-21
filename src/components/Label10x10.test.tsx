import { render, screen } from "@testing-library/react";
import { sampleLabel, withBiohazard } from "../data/sampleLabel";
import type { LabelData } from "../types/label";
import { Label10x10 } from "./Label10x10";

describe("Label10x10", () => {
  it("affiche le DIN découpé, les dates, le produit et le code SEC", () => {
    render(<Label10x10 label={sampleLabel} />);
    const din = screen.getByTestId("din");
    expect(din).toHaveTextContent("A99961712345600S");
    expect(screen.getByText("31 MAR 2017 12:15")).toBeInTheDocument();
    expect(screen.getByText("(1 APR 2017 10:15 UTC)")).toBeInTheDocument();
    expect(screen.getByText("HPC, MARROW", { exact: false })).toBeInTheDocument();
    expect(screen.getByText(", for transplant")).toBeInTheDocument();
    expect(screen.getByText(/Mononuclear Cell Enriched/)).toBeInTheDocument();
    expect(screen.getByText("Store at 1C to 10C")).toBeInTheDocument();
    expect(screen.getByText("SEC: PL001499Z549917123456 A00T041600320181231")).toBeInTheDocument();
  });

  it("affiche le groupe sanguin et le donneur apparenté", () => {
    render(<Label10x10 label={sampleLabel} />);
    expect(screen.getByText("O")).toBeInTheDocument();
    expect(screen.getByText("RhD positive")).toBeInTheDocument();
    expect(screen.getByText("Related Donor:")).toBeInTheDocument();
    expect(screen.getByText("Donor ID: 1234567")).toBeInTheDocument();
    expect(screen.getByText(/For Use By Intended Recipient Only/)).toBeInTheDocument();
  });

  it("n'affiche pas de logo biohazard au niveau 0", () => {
    render(<Label10x10 label={sampleLabel} />);
    expect(screen.queryByAltText("Biohazard")).not.toBeInTheDocument();
  });

  it.each([
    [1, "Not Evaluated For Infectious Substances"],
    [2, "Warning: Advise Patient Of Communicable Disease Risks"],
  ] as const)("affiche le logo et le message du niveau %i", (level, message) => {
    render(<Label10x10 label={withBiohazard(sampleLabel, level)} />);
    expect(screen.getByAltText("Biohazard")).toBeInTheDocument();
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it("n'affiche que l'identifiant d'un donneur anonyme", () => {
    const anonymous: LabelData = { ...sampleLabel, donation: { ...sampleLabel.donation, anonymous: true } };
    render(<Label10x10 label={anonymous} />);
    expect(screen.getByText("Donor ID: 1234567")).toBeInTheDocument();
    expect(screen.queryByText("Date of Birth: 17 NOV 1983", { selector: "div" })).not.toBeInTheDocument();
  });

  it("adapte les mentions pour un don autologue", () => {
    const autologous: LabelData = { ...sampleLabel, donation: { ...sampleLabel.donation, type: "autologous" } };
    render(<Label10x10 label={autologous} />);
    expect(screen.getByText(/For Autologous Use Only/)).toBeInTheDocument();
    expect(screen.queryByText("Related Donor:")).not.toBeInTheDocument();
    expect(screen.getByText(/Donor\/Recipient:/)).toBeInTheDocument();
  });

  it("génère les codes-barres et le QR code en SVG", () => {
    const { container } = render(<Label10x10 label={sampleLabel} />);
    expect(container.querySelectorAll("svg").length).toBeGreaterThanOrEqual(6);
  });
});
