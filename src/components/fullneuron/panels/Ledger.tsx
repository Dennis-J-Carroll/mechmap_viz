import { ArrowRight } from "lucide-react";
import type { Circuit, Confidence, NodeRole } from "../types";
import { useFNStore } from "../store";
import { componentLabel } from "../data/gpt2";

export const ROLE_NAME: Record<NodeRole, string> = {
  source: "Source",
  relay: "Relay",
  amplifier: "Amplifier",
  inhibitor: "Anti-copy",
  sink: "Sink",
};

export function ConfidenceChip({ value }: { value: Confidence }) {
  const label = { verified: "paper-backed", likely: "illustrative", speculative: "unverified" }[value];
  return <span className={`fn-chip fn-conf--${value}`}>{label}</span>;
}

export function Ledger({ circuit }: { circuit: Circuit }) {
  const select = useFNStore((s) => s.select);
  const setHovered = useFNStore((s) => s.setHovered);
  const selection = useFNStore((s) => s.selection);

  return (
    <div className="fn-ledger">
      <header className="fn-ledger-head">
        <h2>{circuit.name}</h2>
        <p className="fn-ledger-family">{circuit.family}</p>
        <p className="fn-ledger-summary">{circuit.summary}</p>
        <a
          className="fn-ref"
          href={circuit.referenceUrl}
          target="_blank"
          rel="noreferrer"
        >
          {circuit.reference}
        </a>
      </header>

      <h3 className="fn-section-title">
        Components <span className="fn-count">{circuit.nodes.length}</span>
      </h3>
      <ol className="fn-ledger-list">
        {circuit.nodes.map((n, i) => (
          <li key={n.id}>
            <button
              className={`fn-ledger-row ${
                selection?.kind === "node" && selection.id === n.id
                  ? "is-selected"
                  : ""
              }`}
              onClick={() => select({ kind: "node", id: n.id })}
              onMouseEnter={() => setHovered(n.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <span className="fn-ledger-idx">{i + 1}</span>
              <span className="fn-ledger-id">{n.id}</span>
              <span className="fn-ledger-body">
                <span className="fn-ledger-name">{n.label}</span>
                <span className="fn-ledger-meta">
                  <span className={`fn-chip fn-rolechip--${n.role}`}>
                    {ROLE_NAME[n.role]}
                  </span>
                  <ConfidenceChip value={n.confidence} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <h3 className="fn-section-title">
        Edges <span className="fn-count">{circuit.edges.length}</span>
      </h3>
      <ol className="fn-ledger-list">
        {circuit.edges.map((e) => (
          <li key={e.id}>
            <button
              className={`fn-ledger-row fn-ledger-row--edge ${
                selection?.kind === "edge" && selection.id === e.id
                  ? "is-selected"
                  : ""
              }`}
              onClick={() => select({ kind: "edge", id: e.id })}
              onMouseEnter={() => setHovered(e.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <span className="fn-ledger-id fn-ledger-id--edge">
                {componentLabel(e.from)}
                <ArrowRight size={11} aria-hidden />
                {componentLabel(e.to)}
              </span>
              <span className="fn-ledger-body">
                <span className="fn-ledger-meta">
                  <span className="fn-chip">
                    {e.comp === "residual" ? "residual" : `${e.comp.toUpperCase()}-comp`}
                  </span>
                  <span className={`fn-chip ${e.sign < 0 ? "fn-chip--neg" : "fn-chip--pos"}`}>
                    {e.to === "LOGITS" ? (e.sign < 0 ? "negative metric effect" : "positive metric effect") : "information path"}
                  </span>
                  <span className="fn-chip">{e.strength}</span>
                  <ConfidenceChip value={e.confidence} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="fn-ledger-note">
        This map selects representative components and schematic links. Edge
        thickness marks teaching emphasis, not measured ablation strength.
        Check the cited paper and run interventions before treating a specific
        link as established.
      </p>
    </div>
  );
}
