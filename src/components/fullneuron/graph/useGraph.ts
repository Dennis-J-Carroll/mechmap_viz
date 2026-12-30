import { useMemo } from "react";
import { MarkerType, type Edge, type Node } from "@xyflow/react";
import { MODEL, STATIC_NODES } from "../data/gpt2";
import { CIRCUIT_BY_ID } from "../data/circuits";
import { useFNStore } from "../store";
import type {
  Circuit,
  ComponentKind,
  Composition,
  Confidence,
  NodeRole,
  Strength,
} from "../types";

export const COLORS = {
  positive: "#00bcd4",
  positiveBright: "#8ee7f1",
  negative: "#e8798f",
  negativeBright: "#ffd3db",
  spine: "#3c4658",
  head: "#00bcd4",
  mlp: "#7c4dff",
  neutral: "#9aa7bd",
  focus: "#eef3fb",
};

export type FNNodeData = {
  kind: ComponentKind;
  layer: number;
  head: number;
  inCircuit: boolean;
  role?: NodeRole;
  confidence?: Confidence;
  classLabel?: string;
  dim: boolean;
  semi: boolean;
  focus: boolean;
  hovered: boolean;
};
export type FNNode = Node<FNNodeData, "neuron">;

export type FNEdgeData = {
  spine: boolean;
  from: string;
  to: string;
  sign: 1 | -1;
  comp: Composition;
  strength: Strength;
  confidence: Confidence;
  dim: boolean;
  focus: boolean;
  flow: boolean;
  selected: boolean;
  hovered: boolean;
};
export type FNEdge = Edge<FNEdgeData, "circuit">;

const WIDTH: Record<Strength, number> = { strong: 2.6, moderate: 1.8, weak: 1.2 };
const DASH: Record<Confidence, string | undefined> = {
  verified: undefined,
  likely: "7 5",
  speculative: "2 6",
};

export function edgeVisuals(d: FNEdgeData) {
  const color = d.spine ? COLORS.spine : d.sign < 0 ? COLORS.negative : COLORS.positive;
  return {
    color,
    width: d.spine ? 2 : WIDTH[d.strength],
    dash: d.spine ? undefined : DASH[d.confidence],
  };
}

export function useGraph(): { nodes: FNNode[]; edges: FNEdge[]; circuit: Circuit } {
  const circuitId = useFNStore((s) => s.circuitId);
  const follow = useFNStore((s) => s.follow);
  const tourStep = useFNStore((s) => s.tourStep);
  const selection = useFNStore((s) => s.selection);
  const hovered = useFNStore((s) => s.hovered);

  return useMemo(() => {
    const circuit = CIRCUIT_BY_ID.get(circuitId)!;
    const infoById = new Map(circuit.nodes.map((n) => [n.id, n]));
    const tourActive = tourStep >= 0 && tourStep < circuit.tour.length;
    const focusSet = new Set(tourActive ? circuit.tour[tourStep].focus : []);

    const nodes: FNNode[] = STATIC_NODES.map((n) => {
      const info = infoById.get(n.id);
      const inCircuit = !!info;
      const focus = tourActive && focusSet.has(n.id);
      return {
        id: n.id,
        type: "neuron",
        position: { x: n.x, y: n.y },
        selected: selection?.kind === "node" && selection.id === n.id,
        draggable: false,
        connectable: false,
        data: {
          kind: n.kind,
          layer: n.layer,
          head: n.head,
          inCircuit,
          role: info?.role,
          confidence: info?.confidence,
          classLabel: info?.label,
          dim: follow && !inCircuit,
          semi: tourActive && inCircuit && !focus && focusSet.size > 0,
          focus,
          hovered: hovered === n.id,
        },
      };
    });

    const edges: FNEdge[] = [];
    const spineIds = ["EMBED", ...Array.from({ length: MODEL.layers }, (_, i) => `R${i}`), "LOGITS"];
    for (let i = 0; i < spineIds.length - 1; i++) {
      edges.push({
        id: `spine-${i}`,
        type: "circuit",
        source: spineIds[i],
        target: spineIds[i + 1],
        selectable: false,
        data: {
          spine: true,
          from: spineIds[i],
          to: spineIds[i + 1],
          sign: 1,
          comp: "residual",
          strength: "weak",
          confidence: "verified",
          dim: false,
          focus: tourActive && (focusSet.has(spineIds[i]) || focusSet.has(spineIds[i + 1])),
          flow: false,
          selected: false,
          hovered: false,
        },
      });
    }
    for (const e of circuit.edges) {
      const focus = tourActive && (focusSet.has(e.from) || focusSet.has(e.to));
      const dim = tourActive && focusSet.size > 0 && !focus;
      const selected = selection?.kind === "edge" && selection.id === e.id;
      const color = e.sign < 0 ? COLORS.negative : COLORS.positive;
      edges.push({
        id: e.id,
        type: "circuit",
        source: e.from,
        target: e.to,
        zIndex: focus || selected ? 2 : 1,
        markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
        data: {
          spine: false,
          from: e.from,
          to: e.to,
          sign: e.sign,
          comp: e.comp,
          strength: e.strength,
          confidence: e.confidence,
          dim,
          focus,
          flow: !dim,
          selected,
          hovered: hovered === e.id,
        },
      });
    }
    return { nodes, edges, circuit };
  }, [circuitId, follow, tourStep, selection, hovered]);
}
