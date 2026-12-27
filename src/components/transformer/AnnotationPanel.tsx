'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTransformerStore } from '@/lib/store';
import { useProjects } from '@/hooks/useProjects';
import { PREDEFINED_TAGS, ImportanceLevel, Annotation, SelectedComponent } from '@/types/transformer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, Plus, Trash2, Download, Upload, Database, CloudOff } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Drawer } from 'vaul';
import { CircuitPanel } from './CircuitPanel';

// Internal form component that manages its own state
// Key prop from parent causes remount when selection changes, resetting state
function AnnotationForm({ 
  componentKey,
  selectedComponent,
  existingAnnotation
}: { 
  componentKey: string;
  selectedComponent: SelectedComponent;
  existingAnnotation?: Annotation;
}) {
  const {
    addAnnotation,
    updateAnnotation,
    deleteAnnotation: localDeleteAnnotation,
    pushSnapshot,
    commitSnapshot,
  } = useTransformerStore();
  const { currentProject, saveAnnotation, deleteAnnotation: dbDeleteAnnotation } = useProjects();

  // Initialize state from existing annotation (component remounts when key or historyVersion changes)
  const [notes, setNotes] = useState(existingAnnotation?.notes ?? '');
  const [tags, setTags] = useState<string[]>(existingAnnotation?.tags ?? []);
  const [importance, setImportance] = useState<ImportanceLevel>(existingAnnotation?.importance ?? 'unknown');
  const [customTag, setCustomTag] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Save annotation
  const handleSave = useCallback(async () => {
    const isUnchanged =
      !!existingAnnotation &&
      existingAnnotation.notes === notes &&
      existingAnnotation.importance === importance &&
      existingAnnotation.tags.length === tags.length &&
      existingAnnotation.tags.every((t, i) => t === tags[i]);

    if (isUnchanged) return;

    pushSnapshot(); // snapshot BEFORE mutating
    setIsSaving(true);
    const annotationData: Annotation = {
      id: componentKey,
      componentType: selectedComponent.type,
      layerIndex: selectedComponent.layerIndex,
      headIndex: selectedComponent.headIndex,
      notes,
      tags,
      importance,
      createdAt: existingAnnotation?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (currentProject) {
      // Save to database
      await saveAnnotation({
        componentType: selectedComponent.type,
        layerIndex: selectedComponent.layerIndex,
        headIndex: selectedComponent.headIndex,
        notes,
        tags,
        importance,
      });
      // Also update local state
      if (existingAnnotation) {
        updateAnnotation(componentKey, annotationData);
      } else {
        addAnnotation(annotationData);
      }
    } else {
      // Save locally only
      if (existingAnnotation) {
        updateAnnotation(componentKey, annotationData);
      } else {
        addAnnotation(annotationData);
      }
    }
    commitSnapshot(); // commit AFTER mutating so Undo immediately reverses this save
    setIsSaving(false);
  }, [componentKey, selectedComponent, notes, tags, importance, existingAnnotation, currentProject, saveAnnotation, addAnnotation, updateAnnotation, pushSnapshot, commitSnapshot]);

  // Delete annotation
  const handleDelete = useCallback(async () => {
    pushSnapshot(); // snapshot BEFORE mutating
    if (currentProject && existingAnnotation) {
      await dbDeleteAnnotation(existingAnnotation.id);
    }
    localDeleteAnnotation(componentKey);
    commitSnapshot(); // commit AFTER mutating so Undo immediately restores deleted local annotation
    setNotes('');
    setTags([]);
    setImportance('unknown');
  }, [componentKey, currentProject, existingAnnotation, dbDeleteAnnotation, localDeleteAnnotation, pushSnapshot, commitSnapshot]);

  // Add tag
  const handleAddTag = useCallback((tag: string) => {
    setTags(prev => prev.includes(tag) ? prev : [...prev, tag]);
  }, []);

  // Remove tag
  const handleRemoveTag = useCallback((tag: string) => {
    setTags(prev => prev.filter((t) => t !== tag));
  }, []);

  const handleAddCustomTag = useCallback(() => {
    if (customTag.trim()) {
      handleAddTag(customTag.trim());
      setCustomTag('');
    }
  }, [customTag, handleAddTag]);

  return (
    <>
      {/* Component Info */}
      <div className="space-y-2">
        <h3 className="font-medium text-sm text-slate-200">
          Selected Component
        </h3>
        <div className="bg-slate-800 rounded-lg p-3 space-y-1">
          <p className="text-sm">
            <span className="text-slate-300">Type:</span>{' '}
            <span className="font-medium text-slate-100">
              {selectedComponent.type === 'attention_head' ? 'Attention Head' : 'MLP Block'}
            </span>
          </p>
          <p className="text-sm">
            <span className="text-slate-300">Layer:</span>{' '}
            <span className="font-medium text-slate-100">{selectedComponent.layerIndex}</span>
          </p>
          {selectedComponent.headIndex !== undefined && (
            <p className="text-sm">
              <span className="text-slate-300">Head:</span>{' '}
              <span className="font-medium text-slate-100">{selectedComponent.headIndex}</span>
            </p>
          )}
        </div>
      </div>

      {/* Storage indicator */}
      {currentProject && (
        <div className="flex items-center gap-2 text-xs text-green-300 bg-green-500/15 rounded p-2">
          <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Saving to: {currentProject.name}
        </div>
      )}

      {/* Importance Selector */}
      <div className="space-y-2">
        <label
          htmlFor="annotation-importance"
          className="text-sm font-medium text-slate-200 block"
        >
          Importance Level
        </label>
        <Select
          value={importance}
          onValueChange={(value) => setImportance(value as ImportanceLevel)}
        >
          <SelectTrigger
            id="annotation-importance"
            aria-label="Importance Level"
            className="w-full"
          >
            <SelectValue placeholder="Select importance" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                High
              </span>
            </SelectItem>
            <SelectItem value="medium">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Medium
              </span>
            </SelectItem>
            <SelectItem value="low">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Low
              </span>
            </SelectItem>
            <SelectItem value="unknown">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                Unknown
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <label
          htmlFor="annotation-predefined-tag"
          className="text-sm font-medium text-slate-200 block"
        >
          Tags
        </label>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="gap-1 pr-1"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="inline-flex items-center justify-center rounded-sm p-0.5 text-slate-300 hover:bg-slate-600 hover:text-white focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </Badge>
            ))}
          </div>
        )}
        <Select onValueChange={handleAddTag}>
          <SelectTrigger
            id="annotation-predefined-tag"
            aria-label="Add predefined tag"
            className="w-full"
          >
            <SelectValue placeholder="Add predefined tag..." />
          </SelectTrigger>
          <SelectContent>
            {PREDEFINED_TAGS.filter((tag) => !tags.includes(tag)).map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Custom tag name"
            placeholder="Custom tag..."
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            className="flex-1 px-2.5 py-1.5 text-base sm:text-sm bg-slate-800 border border-slate-700 rounded-md text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomTag();
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddCustomTag}
            aria-label="Add custom tag"
            title="Add custom tag"
            className="min-h-9 min-w-9"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label
          htmlFor="annotation-notes"
          className="text-sm font-medium text-slate-200 block"
        >
          Notes
        </label>
        <Textarea
          id="annotation-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Document your findings..."
          className="min-h-[120px] text-base sm:text-sm bg-slate-800 border-slate-700 placeholder:text-slate-400"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button onClick={handleSave} className="flex-1 min-h-10 sm:min-h-9" disabled={isSaving} data-save-annotation="">
          {isSaving ? 'Saving...' : 'Save Annotation'}
        </Button>
        {existingAnnotation && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="icon"
                aria-label="Delete annotation"
                title="Delete annotation"
                className="min-h-10 min-w-10 sm:min-h-9 sm:min-w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Annotation</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-300">
                  {currentProject
                    ? 'This removes the annotation, tags, notes, and importance rating from the database.'
                    : 'This removes the annotation from local storage. You can restore it with Undo (Ctrl+Z).'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Timestamps */}
      {existingAnnotation && (
        <div className="text-xs text-slate-400 space-y-0.5 pt-2">
          <p>Created: {new Date(existingAnnotation.createdAt).toLocaleString()}</p>
          <p>Updated: {new Date(existingAnnotation.updatedAt).toLocaleString()}</p>
        </div>
      )}
    </>
  );
}

interface AnnotationPanelProps {
  embedded?: boolean;
}

export function AnnotationPanel({ embedded = false }: AnnotationPanelProps) {
  const {
    selectedComponent,
    annotations,
    getAnnotationKey,
    isPanelOpen,
    setPanelOpen,
    exportAnnotations,
    importAnnotations,
    currentProject,
    activeCircuitId,
    historyVersion,
  } = useTransformerStore();

  const [importError, setImportError] = useState('');

  // Get current annotation - memoized
  const key = useMemo(() =>
    selectedComponent ? getAnnotationKey(selectedComponent) : null,
    [selectedComponent, getAnnotationKey]
  );

  const currentAnnotation = useMemo(() =>
    key ? annotations[key] : undefined,
    [key, annotations]
  );

  // Export
  const handleExport = useCallback(() => {
    const data = exportAnnotations();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transformer-annotations.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportAnnotations]);

  // Import
  const handleImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importAnnotations(content);
      if (!success) {
        setImportError('Failed to parse JSON file');
      } else {
        setImportError('');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [importAnnotations]);

  // When a circuit is active, show CircuitPanel instead (not in embedded mode)
  if (activeCircuitId && !embedded) {
    return <CircuitPanel />;
  }

  // Shared content and footer used in both normal and embedded modes
  const panelContent = (
    <div className="p-4 space-y-4">
      {!currentProject && (
        <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/15 rounded p-2">
          <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          No project loaded. Changes save locally and can be reversed with Undo.
        </div>
      )}

      {selectedComponent && key ? (
        <AnnotationForm
          key={`${key}-${historyVersion}`} // Remount when selection or undo/redo revision changes
          componentKey={key}
          selectedComponent={selectedComponent}
          existingAnnotation={currentAnnotation}
        />
      ) : (
        <div className="text-center py-8 text-slate-300 text-sm">
          <p>Click on a component to view or add annotations</p>
        </div>
      )}
    </div>
  );

  const panelFooter = (
    <div className="p-4 border-t border-slate-800 space-y-2">
      {importError && (
        <p className="text-xs text-red-400">{importError}</p>
      )}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="flex-1 min-h-9"
        >
          <Download className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
          Export Local
        </Button>
        <label className="flex-1">
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
            aria-label="Import annotations JSON file"
          />
          <Button
            variant="outline"
            size="sm"
            className="w-full min-h-9"
            asChild
          >
            <span>
              <Upload className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
              Import
            </span>
          </Button>
        </label>
      </div>
      <p className="text-xs text-slate-400 text-center">
        Use Projects for database sync
      </p>
    </div>
  );

  // Embedded mode: skip outer container and header (used inside MobileAnnotationDrawer)
  if (embedded) {
    return (
      <>
        <ScrollArea className="flex-1">
          {panelContent}
        </ScrollArea>
        {panelFooter}
      </>
    );
  }

  if (!isPanelOpen) {
    return (
      <div className="fixed right-0 top-0 h-full w-12 flex items-center justify-center bg-slate-900 border-l border-slate-800">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setPanelOpen(true)}
          className="rotate-90"
        >
          Annotations
        </Button>
      </div>
    );
  }

  return (
    <div className="w-80 h-full bg-slate-900 border-l border-slate-800 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <h2 className="font-semibold text-lg">Annotations</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setPanelOpen(false)}
          aria-label="Close annotation panel"
          title="Close annotation panel"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        {panelContent}
      </ScrollArea>

      {/* Export/Import Footer */}
      {panelFooter}
    </div>
  );
}

export function MobileAnnotationDrawer() {
  const { isPanelOpen, setPanelOpen } = useTransformerStore();

  return (
    <Drawer.Root open={isPanelOpen} onOpenChange={setPanelOpen}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 rounded-t-xl flex flex-col max-h-[85vh]">
          <div className="flex items-center justify-center pt-3 pb-2">
            <div className="w-10 h-1 rounded-full bg-slate-600" />
          </div>
          <div className="px-4 pb-2 border-b border-slate-800 flex items-center justify-between">
            <Drawer.Title className="font-semibold text-lg text-slate-100">
              Annotations
            </Drawer.Title>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPanelOpen(false)}
              aria-label="Close annotation drawer"
              title="Close annotation drawer"
              className="h-10 w-10 touch-manipulation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <div className="overflow-y-auto flex-1 flex flex-col">
            <AnnotationPanel embedded />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
