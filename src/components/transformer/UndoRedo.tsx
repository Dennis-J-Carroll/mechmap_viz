'use client';

import { Undo2, Redo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTransformerStore } from '@/lib/store';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function UndoRedo() {
  const { history, historyPointer, undo, redo, currentProject } = useTransformerStore();

  const canUndo = historyPointer > 0;
  const canRedo = historyPointer < history.length - 1;

  const undoTooltip = currentProject
    ? 'Undo local annotation change (Ctrl+Z) — re-save to sync DB'
    : 'Undo annotation change (Ctrl+Z)';
  const redoTooltip = currentProject
    ? 'Redo local annotation change (Ctrl+Shift+Z) — re-save to sync DB'
    : 'Redo annotation change (Ctrl+Shift+Z)';

  return (
    <TooltipProvider>
      <div className="flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={undo}
              disabled={!canUndo}
              className="h-10 w-9 xl:h-8 xl:w-8 text-slate-200 hover:text-white disabled:opacity-35 touch-manipulation"
              aria-label="Undo last annotation change"
              title={undoTooltip}
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{undoTooltip}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={redo}
              disabled={!canRedo}
              className="h-10 w-9 xl:h-8 xl:w-8 text-slate-200 hover:text-white disabled:opacity-35 touch-manipulation"
              aria-label="Redo last undone change"
              title={redoTooltip}
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{redoTooltip}</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
