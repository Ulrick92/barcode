import { useMemo, useState } from "react";
import "./App.css";
import { Label10x10 } from "./components/Label10x10";
import { LabelCryo } from "./components/LabelCryo";
import { LabelPartial } from "./components/LabelPartial";
import { ZebraLabelView } from "./components/ZebraLabelView";
import { defaultLabels, type AppLabels } from "./data/demoLabels";
import { buildZebraLabels } from "./zpl/labels";

interface AppProps {
  labels?: AppLabels;
  /** Aperçu Labelary en mode Zebra (désactivable pour les tests ou hors ligne). */
  enableZebraPreview?: boolean;
}

function App({ labels = defaultLabels, enableZebraPreview = true }: AppProps) {
  const [zebraMode, setZebraMode] = useState(false);
  const zebraLabels = useMemo(() => buildZebraLabels(labels), [labels]);

  return (
    <div className="content">
      <div className="toolbar">
        <button type="button" onClick={() => window.print()}>
          PRINT
        </button>
        <button type="button" aria-pressed={zebraMode} onClick={() => setZebraMode((on) => !on)}>
          {zebraMode ? "Mode web" : "Mode zebra"}
        </button>
      </div>
      {zebraMode ? (
        <div className="all-labels zebra">
          {zebraLabels.map((label) => (
            <ZebraLabelView key={label.id} label={label} enablePreview={enableZebraPreview} />
          ))}
        </div>
      ) : (
        <div className="all-labels">
          <Label10x10 label={labels.base10x10} />
          <LabelPartial label={labels.partial} />
          <LabelCryo label={labels.cryo} />
        </div>
      )}
    </div>
  );
}

export default App;
