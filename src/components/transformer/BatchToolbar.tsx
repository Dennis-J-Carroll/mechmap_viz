'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { useTransformerStore } from '@/lib/store';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { PREDEFINED_TAGS } from '@/types/transformer';

export function BatchToolbar() {
  const { batchSelected, annotations, currentProject, syncFromProject, applyBatchAnnotation, clearBatch, pushSnapshot, deleteAnnotation } = useTransformerStore();
  const [isDeleting, setIsDeleting] = useState(false);

  if (batchSelected.size < 2) return null;

  const handleSetImportance = async (importance: string) => {
    await applyBatchAnnotation({ importance });
  };

  const handleAddTag = async (tag: string) => {
    await applyBatchAnnotation({ tag });
  };

  const handleDeleteAll = async () => {
    if (!currentProject) {
      pushSnapshot();
      batchSelected.forEach((key) => deleteAnnotation(key));
      pushSnapshot();
      clearBatch();
      return;
    }

    setIsDeleting(true);
    const projectId = currentProject.id;
    const selected = Array.from(batchSelected).map((key) => annotations[key]).filter(Boolean);
    const results = await Promise.allSettled(selected.map(async (annotation) => {
      const response = await fetch(`/api/annotations/${annotation.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete annotation');
    }));
    const failed = results.filter((result) => result.status === 'rejected').length;
    try {
      const response = await fetch(`/api/projects/${projectId}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to reload project');
      const project = await response.json();
      if (useTransformerStore.getState().currentProject?.id === projectId) syncFromProject(project);
    } catch {
      toast({ title: 'Project could not be refreshed', description: 'Reload the project to see which annotations were deleted.', variant: 'destructive' });
    }
    if (failed) {
      toast({ title: `${failed} annotation${failed === 1 ? '' : 's'} could not be deleted`, description: 'The project was reloaded with the changes that succeeded.', variant: 'destructive' });
    }
    clearBatch();
    setIsDeleting(false);
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 px-3 py-2 bg-slate-900/95 border-b border-[rgba(0,188,212,0.3)] backdrop-blur-sm">
      <span className="text-xs text-[#00bcd4] font-medium">{batchSelected.size} selected</span>
      <span className="text-slate-600" aria-hidden="true">|</span>

      <Select onValueChange={handleSetImportance}>
        <SelectTrigger className="h-7 w-32 text-xs" aria-label="Set importance for selected components">
          <SelectValue placeholder="Set importance" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
          <SelectItem value="unknown">Unknown</SelectItem>
        </SelectContent>
      </Select>

      <Select onValueChange={handleAddTag}>
        <SelectTrigger className="h-7 w-36 text-xs" aria-label="Add tag to selected components">
          <SelectValue placeholder="Add tag" />
        </SelectTrigger>
        <SelectContent>
          {PREDEFINED_TAGS.map((tag) => (
            <SelectItem key={tag} value={tag}>{tag}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="sm" className="h-7 text-xs" disabled={isDeleting}>
            Delete all
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {batchSelected.size} annotations?</AlertDialogTitle>
            <AlertDialogDescription>
              {currentProject
                ? 'This action cannot be undone. All selected annotations will be permanently removed from the project.'
                : 'All selected local annotations will be removed. You can use Undo to restore them during this session.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { void handleDeleteAll(); }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={clearBatch}>
        <X className="h-3 w-3 mr-1" aria-hidden="true" /> Clear
      </Button>
    </div>
  );
}
