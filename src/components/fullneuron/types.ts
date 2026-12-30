export type ComponentKind = "head" | "mlp" | "embed" | "logits" | "resid";
export type NodeRole = "source" | "relay" | "amplifier" | "inhibitor" | "sink";
export type SignalType = "positional" | "content" | "name" | "fact" | "numeric";
export type Confidence = "verified" | "likely" | "speculative";
export type Composition = "q" | "k" | "v" | "residual";
export type Strength = "strong" | "moderate" | "weak";

export interface CircuitNodeInfo {
  id: string;
  label: string;
  role: NodeRole;
  signal: SignalType;
  confidence: Confidence;
  fn: string;
  evidence: string;
}

export interface CircuitEdgeInfo {
  id: string;
  from: string;
  to: string;
  comp: Composition;
  sign: 1 | -1;
  strength: Strength;
  confidence: Confidence;
  fn: string;
}

export interface TourStep {
  title: string;
  body: string;
  focus: string[];
}

export interface PromptToken {
  t: string;
  tag?: "IO" | "S" | "A" | "B" | "YEAR";
}

export interface Circuit {
  id: string;
  name: string;
  family: string;
  reference: string;
  referenceUrl: string;
  prompt: PromptToken[];
  completion: string;
  task: string;
  summary: string;
  nodes: CircuitNodeInfo[];
  edges: CircuitEdgeInfo[];
  tour: TourStep[];
}

export type Selection = { kind: "node" | "edge"; id: string } | null;
