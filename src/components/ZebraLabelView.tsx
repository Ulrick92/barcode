import { useEffect, useState } from "react";
import styled from "styled-components";
import { fetchLabelPreview } from "../zpl/labelaryPreview";
import { LABEL_FORMATS } from "../zpl/labelFormats";
import type { ZebraLabel } from "../zpl/labels";

const Card = styled.section`
  border: 1px solid #d0d4dc;
  border-radius: 6px;
  padding: 12px;
  background: #fff;
  max-width: 560px;
`;
const Heading = styled.h2`
  font-size: 15px;
  margin: 0 0 8px;
`;
const Preview = styled.div`
  min-height: 60px;
  margin-bottom: 8px;
  img {
    max-width: 100%;
    border: 1px dashed #9aa0ab;
    image-rendering: pixelated;
  }
`;
const Code = styled.pre`
  max-height: 220px;
  overflow: auto;
  background: #1e1e2e;
  color: #e6e6f0;
  font-size: 11px;
  padding: 8px;
  border-radius: 4px;
  white-space: pre-wrap;
  word-break: break-all;
`;
const Actions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 8px;
`;

type PreviewState = { status: "loading" } | { status: "ready"; url: string } | { status: "error"; message: string };

interface ZebraLabelViewProps {
  label: ZebraLabel;
  /** Désactive l'appel au service d'aperçu (tests, utilisation hors ligne). */
  enablePreview?: boolean;
}

/** Étiquette en mode Zebra : aperçu du rendu imprimante et code ZPL à copier ou télécharger. */
export const ZebraLabelView = ({ label, enablePreview = true }: ZebraLabelViewProps) => {
  const format = LABEL_FORMATS[label.format];
  const [preview, setPreview] = useState<PreviewState>({ status: "loading" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!enablePreview) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;
    fetchLabelPreview(label.zpl, format, fetch, controller.signal)
      .then((url) => {
        objectUrl = url;
        setPreview({ status: "ready", url });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setPreview({ status: "error", message: error instanceof Error ? error.message : "Aperçu indisponible" });
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [label.zpl, format, enablePreview]);

  const copy = async () => {
    await navigator.clipboard.writeText(label.zpl);
    setCopied(true);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([label.zpl], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${label.id}.zpl`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card data-testid={`zebra-${label.id}`}>
      <Heading>
        {label.title} — {format.widthMm} × {format.heightMm} mm, 203 dpi
      </Heading>
      {enablePreview && (
        <Preview>
          {preview.status === "loading" && <span>Génération de l’aperçu…</span>}
          {preview.status === "ready" && <img src={preview.url} alt={`Aperçu Zebra : ${label.title}`} />}
          {preview.status === "error" && <span role="alert">{preview.message}. Le code ZPL reste utilisable.</span>}
        </Preview>
      )}
      <Code aria-label={`Code ZPL : ${label.title}`}>{label.zpl}</Code>
      <Actions>
        <button type="button" onClick={copy}>
          {copied ? "Copié" : "Copier le ZPL"}
        </button>
        <button type="button" onClick={download}>
          Télécharger .zpl
        </button>
      </Actions>
    </Card>
  );
};
