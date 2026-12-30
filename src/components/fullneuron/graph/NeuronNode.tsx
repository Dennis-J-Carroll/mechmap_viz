import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { FNNode } from "./useGraph";
import type { NodeRole } from "../types";

const ROLE_GLYPH: Record<NodeRole, string> = {
  source: "S",
  relay: "R",
  amplifier: "A",
  inhibitor: "I",
  sink: "K",
};

export function NeuronNode({ id, data }: NodeProps<FNNode>) {
  const cls = [
    "fn-node",
    `fn-node--${data.kind}`,
    data.inCircuit ? "is-circuit" : "",
    data.role === "inhibitor" ? "is-inhibitor" : "",
    data.dim ? "is-dim" : "",
    data.semi ? "is-semi" : "",
    data.focus ? "is-focus" : "",
    data.hovered ? "is-hovered" : "",
  ]
    .filter(Boolean)
    .join(" ");

  let text = "";
  if (data.kind === "head") text = String(data.head);
  else if (data.kind === "mlp") text = "MLP";
  else if (data.kind === "embed") text = "EMBED";
  else if (data.kind === "logits") text = "LOGITS";
  else text = "resid";

  return (
    <div className={cls} title={id} aria-label={id}>
      <Handle type="target" position={Position.Left} className="fn-handle" />
      <span className="fn-node-text">{text}</span>
      {data.inCircuit && data.role && (
        <span className={`fn-role-chip fn-role--${data.role}`}>
          {ROLE_GLYPH[data.role]}
        </span>
      )}
      <Handle type="source" position={Position.Right} className="fn-handle" />
    </div>
  );
}
