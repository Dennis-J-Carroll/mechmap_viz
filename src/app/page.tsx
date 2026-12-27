'use client';

import { useCallback, useEffect, useState } from 'react';
import { useCircuits } from '@/hooks/useCircuits';
import { TransformerVisualization, AnnotationPanel, ConfigPanel, Legend, Stats, ProjectSelector, LayeredNetworkIcon, UndoRedo, SearchBar, AutoBackupIndicator, MobileAnnotationDrawer, CircuitTemplates, CircuitBuildBanner } from '@/components/transformer';
import { Button } from '@/components/ui/button';
import { useTransformerStore } from '@/lib/store';
import { useProjects } from '@/hooks/useProjects';
import { useIsMobile } from '@/hooks/use-mobile';
import { Github, HelpCircle, LayoutGrid, AlignJustify, Layers, PenLine, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function Home() {
  const { isPanelOpen, setPanelOpen, syncFromProject, undo, redo, view, setView, batchMode, toggleBatchMode, circuitBuildMode, toggleCircuitBuildMode, activeCircuitId, setActiveCircuit } = useTransformerStore();
  const { currentProject } = useProjects();
  const { loadCircuits } = useCircuits();
  const isMobile = useIsMobile();
  const [mobileTab, setMobileTab] = useState<'viz' | 'notes' | 'stats'>('viz');
  const [circuitModalOpen, setCircuitModalOpen] = useState(false);

  // Sync store when project changes
  useEffect(() => {
    syncFromProject(currentProject);
    if (currentProject) {
      loadCircuits(currentProject.id);
    }
  }, [currentProject, syncFromProject, loadCircuits]);

  // Announce helper for screen readers
  const announce = useCallback((msg: string) => {
    const el = document.getElementById('sr-live');
    if (el) {
      el.textContent = msg;
      setTimeout(() => { el.textContent = ''; }, 1000);
    }
  }, []);

  // Sync mobile tab when drawer closes
  useEffect(() => {
    if (isMobile && !isPanelOpen && mobileTab === 'notes') {
      setMobileTab('viz');
    }
  }, [isMobile, isPanelOpen, mobileTab]);

  // Global Ctrl+Z / Ctrl+Shift+Z / Ctrl+S handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement;
      const inInput = ['INPUT', 'TEXTAREA'].includes(target.tagName);

      if (isCtrl && e.key.toLowerCase() === 'z' && !e.shiftKey && !inInput) {
        e.preventDefault();
        const { historyPointer } = useTransformerStore.getState();
        if (historyPointer > 0) {
          undo();
          announce('Undid last annotation change');
        }
      } else if (isCtrl && e.key.toLowerCase() === 'z' && e.shiftKey && !inInput) {
        e.preventDefault();
        const { history, historyPointer } = useTransformerStore.getState();
        if (historyPointer < history.length - 1) {
          redo();
          announce('Redid annotation change');
        }
      } else if (isCtrl && e.key.toLowerCase() === 's' && !inInput) {
        e.preventDefault();
        const saveBtn = document.querySelector<HTMLButtonElement>('[data-save-annotation]');
        saveBtn?.click();
      } else if (e.key === 'Escape') {
        if (circuitBuildMode) {
          // Escape exits build mode without deselecting circuit
          toggleCircuitBuildMode();
        } else if (activeCircuitId) {
          // Second Escape deselects circuit
          setActiveCircuit(null);
        }
      } else if ((e.key === 'h' || e.key === 'H') && !inInput) {
        setView(view === 'flow' ? 'heatmap' : 'flow');
      } else if ((e.key === 'b' || e.key === 'B') && !inInput) {
        if (activeCircuitId) {
          // B toggles circuit build mode when circuit is active
          toggleCircuitBuildMode();
        } else {
          // B toggles batch mode when no circuit active
          toggleBatchMode();
        }
      } else if ((e.key === 'c' || e.key === 'C') && !inInput) {
        setCircuitModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, announce, view, setView, toggleBatchMode, setCircuitModalOpen, circuitBuildMode, toggleCircuitBuildMode, activeCircuitId, setActiveCircuit]);

  return (
    <div className="h-[calc(100dvh-40px)] overflow-hidden bg-djc-navy text-slate-100 flex flex-col">
      {/* Header */}
      <header role="banner" className="border-b border-djc-border bg-djc-surface/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-3 sm:px-4 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-2 gap-y-2">
          {/* Group 1: Brand */}
          <div className="order-1 flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <LayeredNetworkIcon className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
            <h1 className="text-base sm:text-lg font-bold whitespace-nowrap">Mech Interp Viz</h1>
            <span className="text-xs text-slate-400 hidden 2xl:inline whitespace-nowrap">
              Mechanistic Interpretability Visualization
            </span>
          </div>

          {/* Group 2: Global utility icon actions (top-right on mobile, far-right on tablet/desktop) */}
          <div className="order-2 md:order-3 xl:order-4 flex items-center gap-1 shrink-0">
            {/* Help Dialog */}
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open help guide"
                  title="Help"
                  className="h-10 w-10 xl:h-8 xl:w-8 touch-manipulation"
                >
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>How to Use</DialogTitle>
                  <DialogDescription className="text-slate-300">
                    A guide to using the Mechanistic Interpretability Visualization Tool
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 text-sm text-slate-200">
                  <div>
                    <h4 className="font-medium mb-1">📁 Projects &amp; Database</h4>
                    <p className="text-slate-300">
                      Create a project to save annotations to the database. Projects store your model configuration and all findings. Multiple researchers can share the same database.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">🔍 Exploring the Architecture</h4>
                    <p className="text-slate-300">
                      The visualization shows transformer layers stacked vertically. Each layer contains attention heads (circles) and an MLP block. Click any component to select it.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">📝 Adding Annotations</h4>
                    <p className="text-slate-300">
                      Select a component and use the right panel to add notes, tags, and importance ratings. When a project is loaded, annotations sync to the database automatically.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">🎨 Color Coding</h4>
                    <p className="text-slate-300">
                      Red = High importance, Amber = Medium, Green = Low, Gray = Unknown. Components with notes show a white dot indicator.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">📤 Export Options</h4>
                    <p className="text-slate-300">
                      Export projects as JSON (for backup/sharing) or Markdown (for documentation). Local annotations can also be exported/imported via the panel.
                    </p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Config Panel */}
            <ConfigPanel />

            {/* GitHub Link */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 xl:h-8 xl:w-8 touch-manipulation"
                    asChild
                  >
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="View on GitHub"
                      title="View on GitHub"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View on GitHub</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Group 3: Projects & New Project (dedicated touch row on mobile, top row on tablet, right cluster on desktop) */}
          <div className="order-3 md:order-2 xl:order-3 w-full md:w-auto flex items-center">
            <ProjectSelector />
          </div>

          {/* Group 4: Search & Workspace Controls */}
          <div className="order-4 xl:order-2 w-full xl:w-auto xl:flex-1 flex items-center gap-1.5 sm:gap-2 min-w-0">
            <CircuitBuildBanner />
            <SearchBar />
            <div className="flex items-center gap-1 shrink-0 ml-auto xl:ml-0">
              <div className="flex items-center border border-[rgba(0,188,212,0.25)] rounded-md">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setView('flow')}
                  className={cn(
                    'h-10 w-9 xl:h-8 xl:w-8 rounded-r-none touch-manipulation',
                    view === 'flow' && 'bg-[rgba(0,188,212,0.15)] text-[#00bcd4]'
                  )}
                  aria-label="Flow view"
                  aria-pressed={view === 'flow'}
                  title="Flow view (H)"
                >
                  <AlignJustify className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setView('heatmap')}
                  className={cn(
                    'h-10 w-9 xl:h-8 xl:w-8 rounded-l-none touch-manipulation',
                    view === 'heatmap' && 'bg-[rgba(0,188,212,0.15)] text-[#00bcd4]'
                  )}
                  aria-label="Heatmap view"
                  aria-pressed={view === 'heatmap'}
                  title="Heatmap view (H)"
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleBatchMode}
                className={cn(
                  'h-10 w-9 xl:h-8 xl:w-8 touch-manipulation',
                  batchMode && 'bg-[rgba(0,188,212,0.15)] text-[#00bcd4]'
                )}
                aria-label="Toggle batch annotation mode"
                aria-pressed={batchMode}
                title="Batch mode (B)"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <UndoRedo />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar — hidden on mobile, visible on tablet and desktop */}
        <aside
          role="complementary"
          aria-label="Legend and statistics"
          className="md:w-56 lg:w-64 border-r border-[rgba(0,188,212,0.1)] bg-[#0f1419]/30 hidden md:block overflow-y-auto shrink-0"
        >
          <div className="p-3 lg:p-4 space-y-4">
            <Legend onNewCircuit={() => setCircuitModalOpen(true)} />
            <Stats />
          </div>
        </aside>

        {/* Center — Visualization (hidden on mobile when on stats tab) */}
        <section
          data-viz-region="true"
          aria-label="Transformer architecture visualization"
          className={cn(
            'flex-1 overflow-hidden transition-all duration-300',
            isMobile && mobileTab === 'stats' ? 'hidden' : ''
          )}
        >
          <TransformerVisualization />
        </section>

        {/* Right panel — hidden on mobile (use drawer instead) */}
        {!isMobile && isPanelOpen && (
          <div role="complementary" aria-label="Annotation panel">
            <AnnotationPanel />
          </div>
        )}

        {/* Mobile: Stats tab content */}
        {isMobile && mobileTab === 'stats' && (
          <aside
            aria-label="Legend and statistics"
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            <Legend onNewCircuit={() => setCircuitModalOpen(true)} />
            <Stats />
          </aside>
        )}
      </main>

      {/* Mobile: Vaul annotation drawer */}
      {isMobile && <MobileAnnotationDrawer />}

      <CircuitTemplates open={circuitModalOpen} onOpenChange={setCircuitModalOpen} />

      {/* Mobile tab bar */}
      {isMobile && (
        <nav
          className="border-t border-[rgba(0,188,212,0.15)] bg-[#0f1419] flex items-center justify-around py-1.5 px-2"
          aria-label="Mobile navigation"
        >
          {[
            { id: 'viz' as const, icon: <LayoutGrid className="h-5 w-5" aria-hidden="true" />, label: 'Viz' },
            { id: 'notes' as const, icon: <PenLine className="h-5 w-5" aria-hidden="true" />, label: 'Notes' },
            { id: 'stats' as const, icon: <BarChart3 className="h-5 w-5" aria-hidden="true" />, label: 'Stats' },
          ].map(({ id, icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMobileTab(id);
                if (id === 'notes') {
                  setPanelOpen(true);
                } else {
                  setPanelOpen(false);
                }
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 min-h-11 min-w-20 px-4 py-1.5 rounded-lg transition-colors touch-manipulation',
                mobileTab === id
                  ? 'text-[#00bcd4] bg-[rgba(0,188,212,0.12)] font-medium'
                  : 'text-slate-300 hover:text-slate-100'
              )}
              aria-current={mobileTab === id ? 'page' : undefined}
            >
              {icon}
              <span className="text-xs leading-none">{label}</span>
            </button>
          ))}
        </nav>
      )}

      {/* Footer */}
      <footer className="border-t border-[rgba(0,188,212,0.1)] bg-[#0f1419]/30 py-2">
        <div className="container mx-auto px-3 sm:px-4 flex items-center justify-between text-xs text-slate-400">
          <span className="truncate">Mech Interp Viz — Mechanistic Interpretability Research</span>
          <AutoBackupIndicator />
        </div>
      </footer>

      {/* ARIA live region for screen reader announcements */}
      <div
        id="sr-live"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
    </div>
  );
}
