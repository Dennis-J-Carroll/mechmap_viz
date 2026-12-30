import { ArrowRight, MousePointerClick } from "lucide-react";
import type { Circuit } from "../types";
import { useFNStore } from "../store";
import { circuitsContaining } from "../data/circuits";
import { componentLabel, STATIC_BY_ID } from "../data/gpt2";
import { ConfidenceChip, ROLE_NAME } from "./Ledger";

const KIND_NAME: Record<string, string> = {
  head: "Attention head",
  mlp: "MLP block",
  embed: "Token embeddings",
  logits: "Output unembedding",
  resid: "Residual stream",
};

export function InspectPanel({ circuit }: { circuit: Circuit }) {
  const selection = useFNStore((s) => s.selection);
  const setCircuit = useFNStore((s) => s.setCircuit);
  const select = useFNStore((s) => s.select);

  if (!selection) {
    return (
      <div className="fn-inspect-empty">
        <MousePointerClick size={28} aria-hidden />
        <h3>Nothing selected</h3>
        <p>
          Click a node or an edge in the map, or a row in the Ledger, to read
          what it does and how it was established.
        </p>
        <p className="fn-inspect-hint">
          Tip: start the guided tour from the header to walk the active circuit
          stage by stage.
        </p>
      </div>
    );
  }

  if (selection.kind === "node") {
    const info = circuit.nodes.find((n) => n.id === selection.id);
    const stat = STATIC_BY_ID.get(selection.id);
    const memberships = circuitsContaining(selection.id);
    return (
      <div className="fn-inspect">
        <header>
          <span className="fn-inspect-id">{selection.id}</span>
          <h2>{info ? info.label : KIND_NAME[stat?.kind ?? "head"]}</h2>
          <p className="fn-inspect-kind">
            {KIND_NAME[stat?.kind ?? "head"]}
            {stat && stat.kind === "head" &&
              ` in layer ${stat.layer}, position ${stat.head}`}
          </p>
        </header>
        {info ? (
          <>
            <div className="fn-chip-row">
              <span className={`fn-chip fn-rolechip--${info.role}`}>
                {ROLE_NAME[info.role]}
              </span>
              <span className="fn-chip">{info.signal} signal</span>
              <ConfidenceChip value={info.confidence} />
            </div>
            <h3 className="fn-section-title">Function</h3>
            <p className="fn-inspect-text">{info.fn}</p>
            <h3 className="fn-section-title">Evidence</h3>
            <p className="fn-inspect-text fn-inspect-evidence">{info.evidence}</p>
          </>
        ) : (
          <p className="fn-inspect-text">
            This component is not part of the active circuit. It is shown dimmed
            so you can see the circuit in the context of the whole model.
            {stat?.kind === "resid" &&
              " The residual stream is the shared bus every head reads from and writes to."}
            {stat?.kind === "mlp" &&
              " MLP blocks process the residual stream. This teaching map does not write to saved MechMap projects."}
          </p>
        )}
        {memberships.length > 0 && (
          <>
            <h3 className="fn-section-title">Appears in circuits</h3>
            <ul className="fn-membership">
              {memberships.map((c) => (
                <li key={c.id}>
                  {c.id === circuit.id ? (
                    <span className="fn-membership-current">{c.name}</span>
                  ) : (
                    <button
                      className="fn-membership-link"
                      onClick={() => {
                        setCircuit(c.id);
                        select({ kind: "node", id: selection.id });
                      }}
                    >
                      {c.name}
                      <ArrowRight size={12} aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }

  const edge = circuit.edges.find((e) => e.id === selection.id);
  if (!edge) return null;
  return (
    <div className="fn-inspect">
      <header>
        <span className="fn-inspect-id fn-inspect-id--edge">
          {componentLabel(edge.from)}
          <ArrowRight size={13} aria-hidden />
          {componentLabel(edge.to)}
        </span>
        <h2>
          {edge.comp === "residual"
            ? "Residual write"
            : `${edge.comp.toUpperCase()}-composition`}
        </h2>
      </header>
      <div className="fn-chip-row">
        <span className={`fn-chip ${edge.sign < 0 ? "fn-chip--neg" : "fn-chip--pos"}`}>
          {edge.to === "LOGITS" ? (edge.sign < 0 ? "negative metric effect" : "positive metric effect") : "information path"}
        </span>
        <span className="fn-chip">{edge.strength} emphasis</span>
        <ConfidenceChip value={edge.confidence} />
      </div>
      <h3 className="fn-section-title">What this edge means</h3>
      <p className="fn-inspect-text">{edge.fn}</p>
      {edge.comp !== "residual" && (
        <p className="fn-inspect-text fn-inspect-evidence">
          {edge.comp.toUpperCase()}-composition means an upstream component
          writes to the residual stream and a downstream head can read that
          write through its {edge.comp === "q" ? "query" : edge.comp === "k" ? "key" : "value"}{" "}
          projection. The drawn pair may be illustrative; check its evidence.
        </p>
      )}
      <h3 className="fn-section-title">Endpoints</h3>
      <div className="fn-chip-row">
        <button className="fn-chip fn-chip--btn" onClick={() => select({ kind: "node", id: edge.from })}>
          {componentLabel(edge.from)}
        </button>
        <button className="fn-chip fn-chip--btn" onClick={() => select({ kind: "node", id: edge.to })}>
          {componentLabel(edge.to)}
        </button>
      </div>
    </div>
  );
}
