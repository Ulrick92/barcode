import { render, screen } from "@testing-library/react";
import { sampleLabel, withBiohazard } from "../data/sampleLabel";
import { LabelPartial } from "./LabelPartial";

describe("LabelPartial", () => {
  it("affiche les deux variantes avec DIN, produit et receveur", () => {
    render(<LabelPartial label={sampleLabel} />);
    expect(screen.getByTestId("label-partial-barcode")).toBeInTheDocument();
    expect(screen.getByTestId("label-partial-qr")).toBeInTheDocument();
    expect(screen.getAllByTestId("din")).toHaveLength(2);
    expect(screen.getAllByText("Partial Label")).toHaveLength(2);
    expect(screen.getAllByText(/Product: S1697400/)).toHaveLength(2);
    expect(screen.getAllByText(/Recipient ID: 1234567/)).toHaveLength(2);
  });

  it("affiche BIOHAZARD uniquement si le niveau est supérieur à 0", () => {
    const { unmount } = render(<LabelPartial label={sampleLabel} />);
    expect(screen.queryByText("BIOHAZARD")).not.toBeInTheDocument();
    unmount();
    render(<LabelPartial label={withBiohazard(sampleLabel, 1)} />);
    expect(screen.getAllByText("BIOHAZARD")).toHaveLength(2);
  });
});
