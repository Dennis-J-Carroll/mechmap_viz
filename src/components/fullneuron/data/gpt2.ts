import type { ComponentKind } from "../types";

export const MODEL = {
  name: "GPT-2 Small",
  layers: 12,
  headsPerLayer: 12,
  dModel: 768,
};

export const COL_W = 156;
export const ROW_H = 56;
export const HEAD_SIZE = 44;
export const MLP_W = 88;
export const MLP_H = 38;
export const PILL_W = 92;
export const PILL_H = 34;
export const RESID_W = 64;
export const RESID_H = 22;

export const layerX = (layer: number) => layer * COL_W;
export const headY = (head: number) => head * ROW_H;
export const MLP_Y = MODEL.headsPerLayer * ROW_H + 26;
export const RESID_Y = MODEL.headsPerLayer * ROW_H + 112;

export interface StaticNode {
  id: string;
  kind: ComponentKind;
  layer: number;
  head: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function buildStaticNodes(): StaticNode[] {
  const nodes: StaticNode[] = [];
  nodes.push({
    id: "EMBED",
    kind: "embed",
    layer: -1,
    head: -1,
    x: -200,
    y: headY(5) + 10,
    w: PILL_W,
    h: PILL_H,
  });
  for (let l = 0; l < MODEL.layers; l++) {
    for (let h = 0; h < MODEL.headsPerLayer; h++) {
      nodes.push({
        id: `L${l}H${h}`,
        kind: "head",
        layer: l,
        head: h,
        x: layerX(l),
        y: headY(h),
        w: HEAD_SIZE,
        h: HEAD_SIZE,
      });
    }
    nodes.push({
      id: `L${l}MLP`,
      kind: "mlp",
      layer: l,
      head: -1,
      x: layerX(l) - 22,
      y: MLP_Y,
      w: MLP_W,
      h: MLP_H,
    });
    nodes.push({
      id: `R${l}`,
      kind: "resid",
      layer: l,
      head: -1,
      x: layerX(l) - 8,
      y: RESID_Y,
      w: RESID_W,
      h: RESID_H,
    });
  }
  nodes.push({
    id: "LOGITS",
    kind: "logits",
    layer: MODEL.layers,
    head: -1,
    x: layerX(MODEL.layers) + 40,
    y: headY(5) + 10,
    w: PILL_W,
    h: PILL_H,
  });
  return nodes;
}

export const STATIC_NODES = buildStaticNodes();
export const STATIC_BY_ID = new Map(STATIC_NODES.map((n) => [n.id, n]));

export function nodeCenter(id: string): { x: number; y: number } {
  const n = STATIC_BY_ID.get(id);
  if (!n) return { x: 0, y: 0 };
  return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
}

export function boundsOf(ids: string[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const id of ids) {
    const n = STATIC_BY_ID.get(id);
    if (!n) continue;
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.w);
    maxY = Math.max(maxY, n.y + n.h);
  }
  if (!isFinite(minX)) return { x: 0, y: 0, width: 100, height: 100 };
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function componentLabel(id: string): string {
  const n = STATIC_BY_ID.get(id);
  if (!n) return id;
  if (n.kind === "head") return `L${n.layer}H${n.head}`;
  if (n.kind === "mlp") return `L${n.layer} MLP`;
  if (n.kind === "embed") return "Embeddings";
  if (n.kind === "logits") return "Logits";
  return `Residual ${n.layer}`;
}
