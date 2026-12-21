import { LABEL_FORMATS } from "./labelFormats";
import { fetchLabelPreview, formatInches, labelaryUrl } from "./labelaryPreview";

describe("labelaryPreview", () => {
  it("convertit les millimètres en pouces", () => {
    expect(formatInches(95)).toBe("3.74");
    expect(formatInches(25.4)).toBe("1.00");
  });

  it("construit l'adresse de l'API pour chaque format", () => {
    expect(labelaryUrl(LABEL_FORMATS.base10x10, 8, "https://example.test")).toBe(
      "https://example.test/v1/printers/8dpmm/labels/3.74x3.74/0/",
    );
    expect(labelaryUrl(LABEL_FORMATS.partial, 8, "https://x")).toBe("https://x/v1/printers/8dpmm/labels/1.42x0.67/0/");
  });

  it("envoie le ZPL et renvoie une URL d'image", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, blob: async () => new Blob(["png"]) });
    URL.createObjectURL = vi.fn().mockReturnValue("blob:preview");

    await expect(fetchLabelPreview("^XA^XZ", LABEL_FORMATS.cryo, fetchMock)).resolves.toBe("blob:preview");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/labels\/3\.54x1\.38\/0\/$/);
    expect(init.method).toBe("POST");
    expect(init.body).toBe("^XA^XZ");
  });

  it("signale une erreur HTTP", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 400 });
    await expect(fetchLabelPreview("bad", LABEL_FORMATS.cryo, fetchMock)).rejects.toThrow("HTTP 400");
  });
});
