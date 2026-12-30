import { X } from "lucide-react";
import { useFNStore } from "../store";
import { COLORS } from "../graph/useGraph";

function EdgeSample({
  color,
  dash,
  width = 2,
}: {
  color: string;
  dash?: string;
  width?: number;
}) {
  return (
    <svg width="44" height="12" viewBox="0 0 44 12" aria-hidden>
      <line
        x1="2"
        y1="6"
        x2="36"
        y2="6"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      <path d="M36 2 L42 6 L36 10 Z" fill={color} />
    </svg>
  );
}

export function Legend() {
  const toggleLegend = useFNStore((s) => s.toggleLegend);
  return (
    <aside className="fn-legend" aria-label="Legend">
      <header className="fn-legend-head">
        <h2>How to read this map</h2>
        <button className="fn-icon-btn" onClick={toggleLegend} aria-label="Close legend">
          <X size={14} />
        </button>
      </header>

      <p className="fn-legend-intro">
        Columns are layers, left to right. The gray spine at the bottom is the
        residual stream: the shared bus every component reads from and writes
        to. Edges jump across layers because all communication rides that
        stream. Dimmed nodes are outside the active circuit.
      </p>

      <h3>Components</h3>
      <ul className="fn-legend-list">
        <li>
          <span className="fn-swatch fn-swatch--head" /> Attention head (number = head index)
        </li>
        <li>
          <span className="fn-swatch fn-swatch--mlp" /> MLP block
        </li>
        <li>
          <span className="fn-swatch fn-swatch--pill" /> Embeddings / output logits
        </li>
        <li>
          <span className="fn-swatch fn-swatch--resid" /> Residual stream segment
        </li>
      </ul>

      <h3>Roles in a circuit</h3>
      <ul className="fn-legend-list">
        <li><span className="fn-role-chip fn-role--source">S</span> Source: information starts here</li>
        <li><span className="fn-role-chip fn-role--relay">R</span> Relay: transforms and passes the signal</li>
        <li><span className="fn-role-chip fn-role--amplifier">A</span> Amplifier: boosts the answer</li>
        <li><span className="fn-role-chip fn-role--inhibitor">I</span> Anti-copy: writes against an attended name</li>
        <li><span className="fn-role-chip fn-role--sink">K</span> Sink: the output</li>
      </ul>

      <h3>Edges</h3>
      <ul className="fn-legend-list">
        <li><EdgeSample color={COLORS.positive} /> Teal: information path or positive output contribution</li>
        <li><EdgeSample color={COLORS.negative} /> Rose: negative contribution to the chosen output metric</li>
        <li><EdgeSample color={COLORS.positive} width={3} /> Thick: teaching emphasis, not measured effect size</li>
        <li><EdgeSample color={COLORS.positive} width={1.2} /> Thin: lower teaching emphasis</li>
        <li><EdgeSample color={COLORS.positive} /> Solid: paper-backed class or pathway</li>
        <li><EdgeSample color={COLORS.positive} dash="7 5" /> Dashed: plausible illustration</li>
        <li><EdgeSample color={COLORS.positive} dash="2 6" /> Dotted: unverified sketch</li>
      </ul>
      <p className="fn-legend-note">
        Moving dashes show the intended reading direction. These edges are schematic
        residual-stream paths, not direct wires or live measurements. Q, K or V
        labels name the downstream projection that may read an upstream write.
      </p>

      <h3>Prompt tags</h3>
      <ul className="fn-legend-list">
        <li><span className="fn-token fn-token--IO">IO</span> Indirect object, the correct answer</li>
        <li><span className="fn-token fn-token--S">S</span> Subject, the repeated name</li>
        <li><span className="fn-token fn-token--A">A</span><span className="fn-token fn-token--B">B</span> Induction pattern tokens</li>
      </ul>
    </aside>
  );
}
