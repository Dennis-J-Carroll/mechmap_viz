import { ViewportPortal } from "@xyflow/react";
import { MODEL, layerX, RESID_Y } from "../data/gpt2";

export function LayerLabels() {
  return (
    <ViewportPortal>
      {Array.from({ length: MODEL.layers }, (_, l) => (
        <div
          key={l}
          className="fn-layer-label"
          style={{ transform: `translate(${layerX(l) - 2}px, -44px)` }}
        >
          L{l}
        </div>
      ))}
      <div
        className="fn-layer-label fn-layer-label--muted"
        style={{ transform: "translate(-200px, -44px)" }}
      >
        input
      </div>
      <div
        className="fn-layer-label fn-layer-label--muted"
        style={{ transform: `translate(${layerX(MODEL.layers) + 40}px, -44px)` }}
      >
        output
      </div>
      <div
        className="fn-layer-label fn-layer-label--muted"
        style={{ transform: `translate(-200px, ${RESID_Y + 2}px)` }}
      >
        residual stream
      </div>
    </ViewportPortal>
  );
}
