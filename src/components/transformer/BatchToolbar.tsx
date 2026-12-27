'use client';

import { X } from 'lucide-react';
import { useTransformerStore } from '@/lib/store';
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
  const { batchSelected, applyBatchAnnotation, clearBatch, pushSnapshot, commitSnapshot, deleteAnnotation } = useTransformerStore();

  if (batchSelected.size < 2) return null;

  const handleSetImportance = async (importance: string) => {
    await applyBatchAnnotation({ importance });
  };

  const handleAddTag = async (tag: string) => {
    await applyBatchAnnotation({ tag });
  };

  const handleDeleteAll = () => {
    pushSnapshot();
    batchSelected.forEach((key) => deleteAnnotation(key));
    commitSnapshot();
    clearBatch();
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 px-3 py-2 bg-slate-900/95 border-b border-[rgba(0,188,212,0.3)] backdrop-blur-sm">
      <span className="text-xs text-[#00bcd4] font-medium">{batchSelected.size} selected</span>
      <span className="text-slate-600" aria-hidden="true">|</span>

      <Select onValueChange={handleSetImportance}>
        <SelectTrigger className="h-8 w-36 text-xs" aria-label="Batch importance level">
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
        <SelectTrigger className="h-8 w-36 text-xs" aria-label="Batch add tag">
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
          <Button variant="destructive" size="sm" className="h-8 text-xs">
            Delete all
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {batchSelected.size} annotations?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-300">
              All selected annotations will be removed. Local changes can be reversed with Undo (Ctrl+Z).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAll}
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
