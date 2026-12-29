import { create } from "zustand";
import type { Selection } from "./types";
import { CIRCUIT_BY_ID } from "./data/circuits";

export type SidebarTab = "learn" | "ledger" | "inspect";

interface FNState {
  circuitId: string;
  selection: Selection;
  hovered: string | null;
  tourStep: number;
  playing: boolean;
  follow: boolean;
  legendOpen: boolean;
  sidebarOpen: boolean;
  sidebarTab: SidebarTab;
  setCircuit: (id: string) => void;
  select: (sel: Selection) => void;
  setHovered: (id: string | null) => void;
  startTour: () => void;
  stopTour: () => void;
  tourNext: () => void;
  tourPrev: () => void;
  setPlaying: (p: boolean) => void;
  toggleFollow: () => void;
  toggleLegend: () => void;
  toggleSidebar: () => void;
  setSidebarTab: (t: SidebarTab) => void;
}

export const useFNStore = create<FNState>()((set, get) => ({
  circuitId: "ioi",
  selection: null,
  hovered: null,
  tourStep: -1,
  playing: false,
  follow: true,
  legendOpen: false,
  sidebarOpen: true,
  sidebarTab: "learn",
  setCircuit: (id) =>
    set({ circuitId: id, selection: null, tourStep: -1, playing: false }),
  select: (sel) =>
    set({
      selection: sel,
      sidebarOpen: true,
      sidebarTab: sel ? "inspect" : get().sidebarTab,
    }),
  setHovered: (id) => set({ hovered: id }),
  startTour: () => set({ tourStep: 0, playing: false, selection: null }),
  stopTour: () => set({ tourStep: -1, playing: false }),
  tourNext: () => {
    const { circuitId, tourStep } = get();
    const tour = CIRCUIT_BY_ID.get(circuitId)?.tour ?? [];
    if (tourStep < tour.length - 1) set({ tourStep: tourStep + 1 });
    else set({ playing: false });
  },
  tourPrev: () => {
    const { tourStep } = get();
    if (tourStep > 0) set({ tourStep: tourStep - 1 });
  },
  setPlaying: (p) => set({ playing: p }),
  toggleFollow: () => set((s) => ({ follow: !s.follow })),
  toggleLegend: () => set((s) => ({ legendOpen: !s.legendOpen })),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarTab: (t) => set({ sidebarTab: t, sidebarOpen: true }),
}));
