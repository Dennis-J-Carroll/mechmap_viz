'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useCircuits } from '@/hooks/useCircuits';
import { TransformerVisualization, AnnotationPanel, ConfigPanel, Legend, Stats, ProjectSelector, LayeredNetworkIcon, UndoRedo, SearchBar, AutoBackupIndicator, MobileAnnotationDrawer, CircuitTemplates, CircuitBuildBanner } from '@/components/transformer';
import { Button } from '@/components/ui/button';
import { useTransformerStore } from '@/lib/store';
import { useIsMobile } from '@/hooks/use-mobile';
import { Github, HelpCircle, LayoutGrid, AlignJustify, Layers, PenLine, BarChart3, Menu, Settings, BookOpen } from 'lucide-react';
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export default function Home() {
  const { isPanelOpen, setPanelOpen, setConfigPanelOpen, currentProject, history, historyPointer, isRestoring, undo, redo, view, setView, batchMode, toggleBatchMode, circuitBuildMode, toggleCircuitBuildMode, activeCircuitId, setActiveCircuit } = useTransformerStore();
  const { loadCircuits } = useCircuits();
  const projectId = currentProject?.id;
  const isMobile = useIsMobile();
  const [mobileTab, setMobileTab] = useState<'viz' | 'notes' | 'stats'>('viz');
  const visibleMobileTab = mobileTab === 'notes' && !isPanelOpen ? 'viz' : mobileTab;
  const [circuitModalOpen, setCircuitModalOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Load circuits when the shared project selection changes.
  useEffect(() => {
    if (projectId) {
      loadCircuits(projectId);
    }
  }, [projectId, loadCircuits]);

  // Announce helper for screen readers
  const announce = useCallback((msg: string) => {
    const el = document.getElementById('sr-live');
    if (el) {
      el.textContent = msg;
      setTimeout(() => { el.textContent = ''; }, 1000);
    }
  }, []);

  // Global Ctrl+Z / Ctrl+Shift+Z / Ctrl+S handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement;
      const inInput = ['INPUT', 'TEXTAREA'].includes(target.tagName);

      if (isCtrl && e.key.toLowerCase() === 'z' && !e.shiftKey && !inInput) {
        e.preventDefault();
        const { historyPointer, currentProject } = useTransformerStore.getState();
        if (!currentProject && historyPointer > 0) {
          undo();
          announce('Undid last annotation change');
        }
      } else if (isCtrl && e.key.toLowerCase() === 'z' && e.shiftKey && !inInput) {
        e.preventDefault();
        const { history, historyPointer, currentProject } = useTransformerStore.getState();
        if (!currentProject && historyPointer < history.length - 1) {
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
      <header role="banner" className="border-b border-djc-border bg-djc-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto grid grid-cols-[minmax(0,1fr)_auto_auto] xl:grid-cols-[auto_minmax(12rem,1fr)_auto_auto_auto] items-center gap-x-2 gap-y-2 px-4 py-2 xl:gap-x-3 xl:py-3">
          <div className="flex min-w-0 items-center gap-2 xl:gap-3">
            <LayeredNetworkIcon className="w-6 h-6 shrink-0 text-primary" />
            <h1 className="whitespace-nowrap text-base font-bold xl:text-lg">Mech Interp Viz</h1>
            <span className="hidden text-xs text-djc-muted-text 2xl:inline">
              Mechanistic Interpretability Visualization
            </span>
            <div className="hidden xl:block"><CircuitBuildBanner /></div>
          </div>
          <div className="col-span-3 row-start-2 min-w-0 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:mx-2 xl:w-56">
            <SearchBar />
          </div>

          <div className="hidden items-center gap-2 xl:col-start-3 xl:row-start-1 xl:flex">
            <div className="flex items-center gap-0.5 border border-[rgba(0,188,212,0.2)] rounded-md">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView('flow')}
                className={cn('h-8 w-8 rounded-r-none', view === 'flow' && 'bg-[rgba(0,188,212,0.15)] text-[#00bcd4]')}
                aria-label="Flow view"
                aria-pressed={view === 'flow'}
              >
                <AlignJustify className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView('heatmap')}
                className={cn('h-8 w-8 rounded-l-none', view === 'heatmap' && 'bg-[rgba(0,188,212,0.15)] text-[#00bcd4]')}
                aria-label="Heatmap view"
                aria-pressed={view === 'heatmap'}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleBatchMode}
              className={cn('h-8 w-8', batchMode && 'bg-[rgba(0,188,212,0.15)] text-[#00bcd4]')}
              aria-label="Toggle batch annotation mode"
              aria-pressed={batchMode}
              title="Batch mode (B)"
            >
              <Layers className="h-3.5 w-3.5" />
            </Button>
            <UndoRedo />
          </div>

          <div className="col-start-2 row-start-1 xl:col-start-4">
            <ProjectSelector />
          </div>

          <div className="hidden items-center gap-2 xl:col-start-5 xl:row-start-1 xl:flex">
            <Button variant="outline" size="sm" asChild className="border-djc-border text-djc-cyan hover:bg-djc-cyan/10">
              <Link href="/full-neuron">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Learn
              </Link>
            </Button>
            {/* Help Dialog */}
            <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="How to use">
                  <HelpCircle className="h-4 w-4" />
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
                  <Button variant="ghost" size="icon" asChild>
                    <a href="https://github.com/Dennis-J-Carroll/mechmap_viz" target="_blank" rel="noopener noreferrer" aria-label="View Mech Interp Viz on GitHub">
                      <Github className="h-4 w-4" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View on GitHub</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <Sheet open={toolsOpen} onOpenChange={setToolsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="col-start-3 row-start-1 h-11 w-11 xl:hidden"
                aria-label="Open workspace tools"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[min(100vw,24rem)] overflow-y-auto p-4">
              <SheetHeader className="p-0 pr-8">
                <SheetTitle>Workspace tools</SheetTitle>
                <SheetDescription>Views, annotations, and model settings</SheetDescription>
              </SheetHeader>
              <div className="space-y-5">
                <div className="space-y-2">
                  <p id="mobile-view-label" className="text-sm font-medium">View</p>
                  <div role="group" aria-labelledby="mobile-view-label" className="grid grid-cols-2 gap-2">
                    <Button
                      variant={view === 'flow' ? 'default' : 'outline'}
                      className="h-11"
                      aria-pressed={view === 'flow'}
                      onClick={() => { setView('flow'); setToolsOpen(false); }}
                    >
                      <AlignJustify className="h-4 w-4" /> Flow
                    </Button>
                    <Button
                      variant={view === 'heatmap' ? 'default' : 'outline'}
                      className="h-11"
                      aria-pressed={view === 'heatmap'}
                      onClick={() => { setView('heatmap'); setToolsOpen(false); }}
                    >
                      <LayoutGrid className="h-4 w-4" /> Heatmap
                    </Button>
                  </div>
                </div>
                <Button
                  variant={batchMode ? 'default' : 'outline'}
                  className="h-11 w-full justify-start"
                  aria-pressed={batchMode}
                  onClick={() => { toggleBatchMode(); setToolsOpen(false); }}
                >
                  <Layers className="h-4 w-4" /> Batch annotation
                </Button>
                <div className="space-y-2">
                  <p className="text-sm font-medium">History</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="h-11" disabled={isRestoring || historyPointer <= 0} onClick={() => { void undo(); setToolsOpen(false); }}>Undo</Button>
                    <Button variant="outline" className="h-11" disabled={isRestoring || historyPointer >= history.length - 1} onClick={() => { void redo(); setToolsOpen(false); }}>Redo</Button>
                  </div>
                  {currentProject && <p className="text-xs text-slate-400">Project changes save immediately. Undo and Redo are available for local annotations.</p>}
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">More</p>
                  <Button variant="outline" className="h-11 w-full justify-start" asChild>
                    <Link href="/full-neuron" onClick={() => setToolsOpen(false)}>
                      <BookOpen className="h-4 w-4" /> Explore circuits
                    </Link>
                  </Button>
                  <Button variant="outline" className="h-11 w-full justify-start" onClick={() => { setToolsOpen(false); setConfigPanelOpen(true); }}>
                    <Settings className="h-4 w-4" /> Model settings
                  </Button>
                  <Button variant="outline" className="h-11 w-full justify-start" onClick={() => { setToolsOpen(false); setHelpOpen(true); }}>
                    <HelpCircle className="h-4 w-4" /> How to use
                  </Button>
                  <Button variant="outline" className="h-11 w-full justify-start" asChild>
                    <a href="https://github.com/Dennis-J-Carroll/mechmap_viz" target="_blank" rel="noopener noreferrer">
                      <Github className="h-4 w-4" /> View on GitHub
                    </a>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar — compact layouts use the Stats tab */}
        <aside
          role="complementary"
          aria-label="Legend and statistics"
          className="w-64 border-r border-[rgba(0,188,212,0.1)] bg-[#0f1419]/30 hidden lg:block overflow-y-auto"
        >
          <div className="p-4 space-y-4">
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
                'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-4 py-1 transition-colors',
                visibleMobileTab === id ? 'bg-[#00bcd4]/10 text-[#00bcd4]' : 'text-djc-muted-text hover:text-slate-300'
              )}
              aria-current={visibleMobileTab === id ? 'page' : undefined}
            >
              {icon}
              <span className="text-xs leading-none">{label}</span>
            </button>
          ))}
          <Link
            href="/full-neuron"
            className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-4 py-1 text-djc-muted-text hover:text-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-djc-cyan"
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs leading-none">Learn</span>
          </Link>
        </nav>
      )}

      {/* Footer */}
      <footer className="border-t border-[rgba(0,188,212,0.1)] bg-[#0f1419]/30 py-2">
        <div className="container mx-auto px-4 flex items-center justify-between text-xs text-djc-muted-text">
          <span>Mech Interp Viz — Mechanistic Interpretability Research</span>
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
