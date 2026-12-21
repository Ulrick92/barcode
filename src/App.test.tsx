import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("App", () => {
  it("affiche les étiquettes web par défaut", () => {
    render(<App enableZebraPreview={false} />);
    expect(screen.getByTestId("label-10x10")).toBeInTheDocument();
    expect(screen.getByTestId("label-partial-barcode")).toBeInTheDocument();
    expect(screen.getByTestId("label-cryo-main")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mode zebra" })).toHaveAttribute("aria-pressed", "false");
  });

  it("le bouton Mode zebra affiche toutes les étiquettes en ZPL, puis revient au mode web", async () => {
    const user = userEvent.setup();
    render(<App enableZebraPreview={false} />);

    await user.click(screen.getByRole("button", { name: "Mode zebra" }));
    for (const id of ["base10x10", "partialBarcode", "partialQr", "cryoMain", "cryoDetail"]) {
      expect(screen.getByTestId(`zebra-${id}`)).toBeInTheDocument();
    }
    expect(screen.getAllByLabelText(/Code ZPL/)).toHaveLength(5);
    expect(screen.queryByTestId("label-10x10")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Mode web" }));
    expect(screen.getByTestId("label-10x10")).toBeInTheDocument();
  });

  it("le bouton PRINT lance l'impression", async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    render(<App enableZebraPreview={false} />);
    await user.click(screen.getByRole("button", { name: "PRINT" }));
    expect(print).toHaveBeenCalled();
  });
});
