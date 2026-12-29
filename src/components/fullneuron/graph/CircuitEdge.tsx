import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import { edgeVisuals, COLORS, type FNEdge } from "./useGraph";

export function CircuitEdge(props: EdgeProps<FNEdge>) {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    markerEnd,
    data,
  } = props;
  if (!data) return null;

  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    curvature: 0.3,
  });

  const v = edgeVisuals(data);
  const opacity = data.dim ? 0.07 : data.spine ? 0.75 : data.focus || data.selected ? 1 : 0.85;
  const bright = data.sign < 0 ? COLORS.negativeBright : COLORS.positiveBright;
  const showLabel = !data.spine && (data.selected || data.hovered);
  const label =
    data.comp === "residual"
      ? data.to !== "LOGITS"
        ? "residual path"
        : data.sign < 0
          ? "negative metric effect"
          : "positive metric effect"
      : `${data.comp.toUpperCase()}-composition`;

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={data.spine ? undefined : markerEnd}
        style={{
          stroke: v.color,
          strokeWidth: data.selected ? v.width + 1 : v.width,
          strokeDasharray: v.dash,
          opacity,
          transition: "opacity 0.35s ease, stroke-width 0.2s ease",
        }}
      />
      {data.flow && !data.spine && (
        <path
          d={path}
          className="fn-flow"
          style={{ stroke: bright, opacity: data.focus ? 0.95 : 0.55 }}
        />
      )}
      {showLabel && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan fn-edge-label"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
