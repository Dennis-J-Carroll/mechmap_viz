'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { useProjects } from '@/hooks/useProjects';
import { FolderOpen, Plus, ChevronDown, Trash2, Download, FileJson, FileText, Database, CloudOff } from 'lucide-react';

const MODEL_PRESETS = [
  { name: 'GPT-2 Small', layers: 12, heads: 12 },
  { name: 'GPT-2 Medium', layers: 24, heads: 16 },
  { name: 'GPT-2 Large', layers: 36, heads: 20 },
  { name: 'GPT-2 XL', layers: 48, heads: 25 },
  { name: 'GPT-3 (175B)', layers: 96, heads: 96 },
  { name: 'Custom', layers: 12, heads: 12 },
];

export function ProjectSelector() {
  const {
    projects,
    currentProject,
    isLoading,
    error,
    createProject,
    loadProject,
    deleteProject,
    exportProject,
  } = useProjects();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    modelName: 'GPT-2 Small',
    numLayers: 12,
    numHeads: 12,
  });

  const handlePresetChange = useCallback((presetName: string) => {
    const preset = MODEL_PRESETS.find((p) => p.name === presetName);
    if (preset) {
      setNewProject((prev) => ({
        ...prev,
        modelName: preset.name,
        numLayers: preset.layers,
        numHeads: preset.heads,
      }));
    }
  }, []);

  const handleCreate = useCallback(async () => {
    if (!newProject.name.trim()) return;
    const project = await createProject(newProject);
    if (project) {
      setIsCreateOpen(false);
      setNewProject({
        name: '',
        description: '',
        modelName: 'GPT-2 Small',
        numLayers: 12,
        numHeads: 12,
      });
      // Auto-load the new project
      loadProject(project.id);
    }
  }, [newProject, createProject, loadProject]);

  const handleDelete = useCallback(async () => {
    if (deleteProjectId) {
      await deleteProject(deleteProjectId);
      setDeleteProjectId(null);
    }
  }, [deleteProjectId, deleteProject]);

  return (
    <div className="flex min-w-0 items-center gap-2">
      {/* Connection Status */}
      <div className="hidden max-w-40 items-center gap-1 text-xs text-djc-muted-text xl:flex">
        <Database className="h-3 w-3" />
        <span className="truncate">
          {currentProject ? currentProject.name : 'No project'}
        </span>
        {currentProject && (
          <Badge variant="outline" className="ml-0.5 text-xs text-slate-200 border-slate-600">
            {currentProject.annotations?.length || 0} annotations
          </Badge>
        )}
      </div>

      {/* Project Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={isLoading} className="h-11 w-11 p-0 xl:h-8 xl:w-auto xl:px-3" aria-label="Projects">
            <FolderOpen className="h-4 w-4 xl:mr-1" />
            <span className="hidden xl:inline">Projects</span>
            <ChevronDown className="ml-1 hidden h-3 w-3 xl:inline" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {error && <p role="alert" className="px-2 py-2 text-xs text-red-400">{error}. Try again.</p>}
          <div className="truncate px-2 py-2 text-xs text-slate-400 xl:hidden">
            {currentProject ? currentProject.name : 'No project selected'}
          </div>
          {projects.length === 0 ? (
            <div className="px-2 py-4 text-center text-sm text-djc-muted-text">
              <CloudOff className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No projects yet</p>
              <p className="text-xs text-slate-400 mt-0.5">Create one to get started</p>
            </div>
          ) : (
            <>
              {projects.map((project) => (
                <DropdownMenuItem
                  key={project.id}
                  onClick={() => loadProject(project.id)}
                  className="flex items-center justify-between min-h-11 xl:min-h-8 py-2 xl:py-1.5"
                >
                  <span className="truncate">{project.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      {project._count?.annotations || 0}
                    </Badge>
                    {currentProject?.id === project.id && (
                      <span
                        className="w-2 h-2 rounded-full bg-green-400"
                        aria-label="Active project"
                      />
                    )}
                  </div>
                </DropdownMenuItem>
              ))}
              {currentProject && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-400 min-h-11 xl:min-h-8 py-2 xl:py-1.5"
                    onClick={() => setDeleteProjectId(currentProject.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" aria-hidden="true" />
                    Delete Current Project
                  </DropdownMenuItem>
                </>
              )}
            </>
          )}
          <DropdownMenuSeparator className="xl:hidden" />
          <DropdownMenuItem className="min-h-11 xl:hidden" onSelect={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </DropdownMenuItem>
          {currentProject && (
            <>
              <DropdownMenuItem className="min-h-11 xl:hidden" onSelect={() => exportProject('json')}>
                <FileJson className="mr-2 h-4 w-4" /> Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-11 xl:hidden" onSelect={() => exportProject('markdown')}>
                <FileText className="mr-2 h-4 w-4" /> Export as Markdown
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Project Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogTrigger asChild>
          <Button variant="default" size="sm" className="hidden xl:inline-flex">
            <Plus className="h-4 w-4 mr-1" />
            New Project
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription className="text-slate-300">
              Create a new project to store your annotations in the database.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                value={newProject.name}
                onChange={(e) =>
                  setNewProject((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., GPT-2 Induction Heads Analysis"
                className="text-base sm:text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newProject.description}
                onChange={(e) =>
                  setNewProject((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Brief description of your research..."
                rows={2}
                className="text-base sm:text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-model-preset">Model Preset</Label>
              <Select
                value={newProject.modelName}
                onValueChange={handlePresetChange}
              >
                <SelectTrigger id="project-model-preset">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MODEL_PRESETS.map((preset) => (
                    <SelectItem key={preset.name} value={preset.name}>
                      {preset.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="layers">Layers</Label>
                <Input
                  id="layers"
                  type="number"
                  min={1}
                  max={128}
                  value={newProject.numLayers}
                  onChange={(e) =>
                    setNewProject((prev) => ({
                      ...prev,
                      numLayers: parseInt(e.target.value) || 12,
                    }))
                  }
                  className="text-base sm:text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="heads">Heads/Layer</Label>
                <Input
                  id="heads"
                  type="number"
                  min={1}
                  max={128}
                  value={newProject.numHeads}
                  onChange={(e) =>
                    setNewProject((prev) => ({
                      ...prev,
                      numHeads: parseInt(e.target.value) || 12,
                    }))
                  }
                  className="text-base sm:text-sm"
                />
              </div>
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}. Try again.</p>}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
              className="min-h-11 sm:min-h-9"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!newProject.name.trim() || isLoading}
              className="min-h-11 sm:min-h-9"
            >
              Create Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dropdown */}
      {currentProject && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="hidden xl:inline-flex">
              <Download className="h-4 w-4 mr-1" />
              Export
              <ChevronDown className="h-3.5 w-3.5 ml-1 shrink-0" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => exportProject('json')}
              className="min-h-11 xl:min-h-8"
            >
              <FileJson className="h-4 w-4 mr-2" aria-hidden="true" />
              Export as JSON
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => exportProject('markdown')}
              className="min-h-11 xl:min-h-8"
            >
              <FileText className="h-4 w-4 mr-2" aria-hidden="true" />
              Export as Markdown
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteProjectId}
        onOpenChange={(open) => !open && setDeleteProjectId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-300">
              This will permanently delete the project and all {currentProject?.annotations?.length || 0} annotations.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
