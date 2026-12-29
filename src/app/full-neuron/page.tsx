import type { Metadata } from "next";
import FullNeuronView from "@/components/fullneuron/FullNeuronView";
import "@/components/fullneuron/fullneuron.css";

export const metadata: Metadata = {
  title: "Circuit Map | MechMap",
  description:
    "Explore a GPT-2 Small component map, guided circuit sketches, mechanistic interpretability methods, and primary research sources.",
};

export default function CircuitMapPage() {
  return <FullNeuronView />;
}
