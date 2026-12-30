"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowLeft, BookOpen, Compass, Eye, EyeOff, PanelRight } from "lucide-react";
import { useFNStore } from "./store";
import { CIRCUITS } from "./data/circuits";
import { MODEL, boundsOf, nodeCenter } from "./data/gpt2";
import { useGraph, COLORS, type FNNode } from "./graph/useGraph";
import { NeuronNode } from "./graph/NeuronNode";
import { CircuitEdge } from "./graph/CircuitEdge";
import { LayerLabels } from "./graph/LayerLabels";
import { PromptStrip } from "./panels/PromptStrip";
import { Ledger } from "./panels/Ledger";
import { InspectPanel } from "./panels/InspectPanel";
import { Legend } from "./panels/Legend";
import { TourBar } from "./panels/TourBar";
import { LearningPanel } from "./panels/LearningPanel";

const nodeTypes = { neuron: NeuronNode };
const edgeTypes = { circuit: CircuitEdge };

function motionDuration() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600;
}

function CameraRig() {
  const rf = useReactFlow();
  const circuitId = useFNStore((s) => s.circuitId);
  const tourStep = useFNStore((s) => s.tourStep);
  const selection = useFNStore((s) => s.selection);
  const prev = useRef({ circuitId, tourStep });

  useEffect(() => {
    const changed =
      prev.current.circuitId !== circuitId || prev.current.tourStep !== tourStep;
    const circuitChanged = prev.current.circuitId !== circuitId;
    prev.current = { circuitId, tourStep };
    if (!changed) return;
    const circuit = CIRCUITS.find((c) => c.id === circuitId);
    if (!circuit) return;
    const step = tourStep >= 0 ? circuit.tour[tourStep] : null;
    const ids =
      step && step.focus.length > 0
        ? step.focus
        : [...circuit.nodes.map((n) => n.id), "EMBED"];
    const t = window.setTimeout(() => {
      rf.fitBounds(boundsOf(ids), {
        padding: step ? "30%" : "18%",
        duration: motionDuration() === 0 ? 0 : circuitChanged ? 700 : 600,
      });
    }, 120);
    return () => window.clearTimeout(t);
  }, [circuitId, tourStep, rf]);

  useEffect(() => {
    if (selection?.kind !== "node") return;
    const p = nodeCenter(selection.id);
    const t = window.setTimeout(() => {
      rf.setCenter(p.x, p.y, { zoom: 1.25, duration: motionDuration() });
    }, 50);
    return () => window.clearTimeout(t);
  }, [selection, rf]);

  return null;
}

function miniMapColor(node: FNNode): string {
  const d = node.data;
  if (d.dim) return "#232b3a";
  if (d.role === "inhibitor") return COLORS.negative;
  if (d.inCircuit) return d.kind === "mlp" ? COLORS.mlp : COLORS.positive;
  if (d.kind === "resid") return COLORS.spine;
  return "#4a5568";
}

function Inner() {
  const { nodes, edges, circuit } = useGraph();
  const circuitId = useFNStore((s) => s.circuitId);
  const setCircuit = useFNStore((s) => s.setCircuit);
  const select = useFNStore((s) => s.select);
  const setHovered = useFNStore((s) => s.setHovered);
  const tourStep = useFNStore((s) => s.tourStep);
  const startTour = useFNStore((s) => s.startTour);
  const stopTour = useFNStore((s) => s.stopTour);
  const tourNext = useFNStore((s) => s.tourNext);
  const tourPrev = useFNStore((s) => s.tourPrev);
  const follow = useFNStore((s) => s.follow);
  const toggleFollow = useFNStore((s) => s.toggleFollow);
  const legendOpen = useFNStore((s) => s.legendOpen);
  const toggleLegend = useFNStore((s) => s.toggleLegend);
  const sidebarOpen = useFNStore((s) => s.sidebarOpen);
  const toggleSidebar = useFNStore((s) => s.toggleSidebar);
  const sidebarTab = useFNStore((s) => s.sidebarTab);
  const setSidebarTab = useFNStore((s) => s.setSidebarTab);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, button, a, [contenteditable='true']")) return;
      if (e.key === "Escape") {
        stopTour();
        select(null);
      } else if (tourStep >= 0 && e.key === "ArrowRight") {
        e.preventDefault();
        tourNext();
      } else if (tourStep >= 0 && e.key === "ArrowLeft") {
        e.preventDefault();
        tourPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tourStep, stopTour, select, tourNext, tourPrev]);

  return (
    <div className="fn-root">
      <header className="fn-header">
        <div className="fn-brand">
          <Link className="fn-back" href="/" aria-label="Back to MechMap workbench">
            <ArrowLeft size={15} aria-hidden />
            <span>Workbench</span>
          </Link>
          <h1>Circuit Map</h1>
          <span className="fn-model-chip">
            {MODEL.name} · {MODEL.layers}L x {MODEL.headsPerLayer}H
          </span>
        </div>
        <nav className="fn-circuit-tabs" aria-label="Circuits">
          {CIRCUITS.map((c) => (
            <button
              key={c.id}
              className={`fn-tab ${c.id === circuitId ? "is-active" : ""}`}
              onClick={() => setCircuit(c.id)}
              aria-pressed={c.id === circuitId}
            >
              {c.id === "ioi" ? "IOI" : c.id === "induction" ? "Induction" : "Greater-Than"}
            </button>
          ))}
        </nav>
        <div className="fn-header-actions">
          <button
            className={`fn-btn ${tourStep >= 0 ? "is-active" : ""}`}
            onClick={tourStep >= 0 ? stopTour : startTour}
            aria-pressed={tourStep >= 0}
          >
            <Compass size={15} aria-hidden />
            {tourStep >= 0 ? "End tour" : "Guided tour"}
          </button>
          <button
            className={`fn-btn ${follow ? "is-active" : ""}`}
            onClick={toggleFollow}
            title="Dim components outside the active circuit"
            aria-pressed={follow}
          >
            {follow ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
            Focus
          </button>
          <button
            className={`fn-btn ${legendOpen ? "is-active" : ""}`}
            onClick={toggleLegend}
            aria-pressed={legendOpen}
          >
            <BookOpen size={15} aria-hidden />
            Legend
          </button>
          <button
            className={`fn-btn ${sidebarOpen ? "is-active" : ""}`}
            onClick={toggleSidebar}
            aria-pressed={sidebarOpen}
          >
            <PanelRight size={15} aria-hidden />
            Panel
          </button>
        </div>
      </header>

      <p className="fn-scope-note">
        Teaching schematic: heads, MLP blocks, and selected circuit paths. No individual neurons or live activations.
      </p>

      <PromptStrip circuit={circuit} />

      <div className="fn-main">
        <div className="fn-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodeClick={(_, n) => select({ kind: "node", id: n.id })}
            onEdgeClick={(_, e) => {
              if (!e.data?.spine) select({ kind: "edge", id: e.id });
            }}
            onPaneClick={() => select(null)}
            onNodeMouseEnter={(_, n) => setHovered(n.id)}
            onNodeMouseLeave={() => setHovered(null)}
            nodesDraggable={false}
            nodesConnectable={false}
            minZoom={0.08}
            maxZoom={2.5}
            fitView
            fitViewOptions={{ padding: "12%" }}
            panOnScroll
            zoomOnDoubleClick
            elevateEdgesOnSelect
          >
            <Background
              variant={BackgroundVariant.Dots}
              color="#1d2534"
              gap={28}
              size={1.4}
            />
            <LayerLabels />
            <Controls showInteractive={false} position="bottom-right" />
            <MiniMap
              pannable
              zoomable
              nodeColor={(n) => miniMapColor(n as FNNode)}
              maskColor="rgba(10, 13, 20, 0.72)"
              bgColor="#10151f"
              position="top-right"
            />
            <CameraRig />
          </ReactFlow>
          {legendOpen && <Legend />}
          <TourBar circuit={circuit} />
        </div>

        {sidebarOpen && (
          <aside className="fn-sidebar">
            <div className="fn-sidebar-tabs" aria-label="Circuit map panels">
              <button
                aria-pressed={sidebarTab === "learn"}
                className={`fn-sidebar-tab ${sidebarTab === "learn" ? "is-active" : ""}`}
                onClick={() => setSidebarTab("learn")}
              >
                Learn
              </button>
              <button
                aria-pressed={sidebarTab === "ledger"}
                className={`fn-sidebar-tab ${sidebarTab === "ledger" ? "is-active" : ""}`}
                onClick={() => setSidebarTab("ledger")}
              >
                Ledger
              </button>
              <button
                aria-pressed={sidebarTab === "inspect"}
                className={`fn-sidebar-tab ${sidebarTab === "inspect" ? "is-active" : ""}`}
                onClick={() => setSidebarTab("inspect")}
              >
                Inspect
              </button>
            </div>
            <div className="fn-sidebar-body">
              {sidebarTab === "learn" ? (
                <LearningPanel circuit={circuit} />
              ) : sidebarTab === "ledger" ? (
                <Ledger circuit={circuit} />
              ) : (
                <InspectPanel circuit={circuit} />
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default function FullNeuronView() {
  return (
    <ReactFlowProvider>
      <Inner />
    </ReactFlowProvider>
  );
}
