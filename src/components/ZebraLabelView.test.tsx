import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { sampleLabel } from "../data/sampleLabel";
import { buildZebraLabels } from "../zpl/labels";
import { ZebraLabelView } from "./ZebraLabelView";

const [baseLabel] = buildZebraLabels({ base10x10: sampleLabel, partial: sampleLabel, cryo: sampleLabel });

describe("ZebraLabelView", () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn().mockReturnValue("blob:preview");
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("affiche le code ZPL et les dimensions", () => {
    render(<ZebraLabelView label={baseLabel!} enablePreview={false} />);
    expect(screen.getByText(/95 × 95 mm, 203 dpi/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Code ZPL/)).toHaveTextContent("^XA");
  });

  it("affiche l'aperçu renvoyé par le service", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, blob: async () => new Blob(["png"]) }));
    render(<ZebraLabelView label={baseLabel!} />);
    expect(await screen.findByAltText(/Aperçu Zebra/)).toHaveAttribute("src", "blob:preview");
  });

  it("garde le code ZPL si l'aperçu échoue", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    render(<ZebraLabelView label={baseLabel!} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 503");
    expect(screen.getByLabelText(/Code ZPL/)).toBeInTheDocument();
  });

  it("copie le ZPL dans le presse-papiers", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    render(<ZebraLabelView label={baseLabel!} enablePreview={false} />);
    await user.click(screen.getByRole("button", { name: "Copier le ZPL" }));
    expect(writeText).toHaveBeenCalledWith(baseLabel!.zpl);
    await waitFor(() => expect(screen.getByRole("button", { name: "Copié" })).toBeInTheDocument());
  });
});
