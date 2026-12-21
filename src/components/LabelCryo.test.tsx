import { render, screen } from "@testing-library/react";
import { sampleLabel, withBiohazard } from "../data/sampleLabel";
import type { LabelData } from "../types/label";
import { LabelCryo } from "./LabelCryo";

describe("LabelCryo", () => {
  it("affiche les deux parties avec les dates sans heure", () => {
    render(<LabelCryo label={sampleLabel} />);
    expect(screen.getByTestId("label-cryo-main")).toBeInTheDocument();
    expect(screen.getByTestId("label-cryo-detail")).toBeInTheDocument();
    expect(screen.getAllByText("31 MAR 2017")).toHaveLength(2);
    expect(screen.getAllByText("1 APR 2017")).toHaveLength(2);
    expect(screen.getAllByText("FOR USE BY INTENDED RECIPIENT ONLY")).toHaveLength(2);
  });

  it("affiche la description complète du produit sur la deuxième partie", () => {
    render(<LabelCryo label={sampleLabel} />);
    const detail = screen.getByTestId("label-cryo-detail");
    expect(detail).toHaveTextContent("Total Volume 250 mL containing");
    expect(detail).toHaveTextContent("Store at 1C to 10C");
  });

  it("indique la conservation cryogénique", () => {
    const cryo: LabelData = { ...sampleLabel, product: { ...sampleLabel.product, cryopreserved: true } };
    render(<LabelCryo label={cryo} />);
    expect(screen.getByTestId("label-cryo-detail")).toHaveTextContent("Store at -150C or Colder");
  });

  it("affiche le logo biohazard si besoin", () => {
    render(<LabelCryo label={withBiohazard(sampleLabel, 2)} />);
    expect(screen.getAllByAltText("Biohazard")).toHaveLength(2);
  });
});
