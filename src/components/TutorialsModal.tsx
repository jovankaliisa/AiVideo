import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FolderOpen,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { PaceMode, TutorialProject } from '../types';

export interface UploadedDraftSlide {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
}

interface TutorialsModalProps {
  isOpen: boolean;
  projects: TutorialProject[];
  activeProjectId: string;
  isCreating: boolean;
  creationStatus: string;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateProject: (payload: {
    title: string;
    subtitle: string;
    goal: string;
    pace: PaceMode;
    slides: UploadedDraftSlide[];
    autoScript: boolean;
    includeIntroOutro: boolean;
  }) => Promise<void>;
}

export const TutorialsModal: React.FC<TutorialsModalProps> = ({
  isOpen,
  projects,
  activeProjectId,
  isCreating,
  creationStatus,
  onClose,
  onSelectProject,
  onDeleteProject,
  onCreateProject,
}) => {
  const [view, setView] = useState<'list' | 'create'>('list');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('Access UG · Support Guide');
  const [goal, setGoal] = useState('');
  const [pace, setPace] = useState<PaceMode>('fast');
  const [autoScript, setAutoScript] = useState(true);
  const [includeIntroOutro, setIncludeIntroOutro] = useState(true);
  const [slides, setSlides] = useState<UploadedDraftSlide[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFilesSelected = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(ev.target.files ?? []);
    if (fileList.length === 0) return;

    const sorted = fileList.sort((a, b) => a.name.localeCompare(b.name));
    void Promise.all(
      sorted.map(
        (file) =>
          new Promise<UploadedDraftSlide | null>((resolve) => {
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
              resolve(null);
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve({
                  id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  name: file.name,
                  dataUrl: reader.result,
                  mimeType: file.type,
                });
              } else {
                resolve(null);
              }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((loaded) => {
      const valid = loaded.filter(Boolean) as UploadedDraftSlide[];
      setSlides((prev) => [...prev, ...valid]);
      setFormError(null);
    });

    ev.target.value = '';
  };

  const moveSlide = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setSlides(next);
  };

  const removeSlide = (id: string) => {
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (slides.length === 0) {
      setFormError('Upload at least one screenshot to build your tutorial.');
      return;
    }
    if (!title.trim() && !autoScript) {
      setFormError('Enter a tutorial title, or keep Auto-analyze enabled so AI names it for you.');
      return;
    }
    setFormError(null);
    await onCreateProject({
      title: title.trim(),
      subtitle: subtitle.trim() || 'Access UG · Support Guide',
      goal: goal.trim(),
      pace,
      slides,
      autoScript,
      includeIntroOutro,
    });
    setTitle('');
    setGoal('');
    setSlides([]);
    setView('list');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tutorials menu"
      onClick={() => {
        if (!isCreating) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#0F172A] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-base font-semibold text-slate-100">
            {view === 'list' ? 'My Tutorials' : 'Create New Tutorial'}
          </h2>

          <div className="flex items-center gap-2">
            {view === 'list' ? (
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setView('create');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Tutorial
              </button>
            ) : (
              <button
                type="button"
                disabled={isCreating}
                onClick={() => setView('list')}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Back to list
              </button>
            )}
            <button
              type="button"
              disabled={isCreating}
              onClick={onClose}
              aria-label="Close tutorials menu"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain p-5 min-h-0">
            {view === 'list' && (
              <div className="divide-y divide-slate-800/80">
                {projects.map((proj) => {
                  const isActive = proj.id === activeProjectId;
                  const thumb =
                    proj.scenes.find((s) => s.kind === 'screenshot')?.imageUrl ??
                    proj.scenes[0]?.imageUrl;
                  const stepCount = proj.scenes.filter((s) => s.kind === 'screenshot').length;

                  return (
                    <div
                      key={proj.id}
                      className={`flex items-center gap-4 py-3.5 px-3 rounded-lg transition-colors ${
                        isActive ? 'bg-blue-600/12' : 'hover:bg-slate-800/45'
                      }`}
                    >
                      <div className="w-11 h-16 rounded-md overflow-hidden bg-slate-900 border border-slate-700/70 shrink-0">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={proj.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-500">
                            <FolderOpen className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-100 truncate">
                          {proj.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {proj.subtitle} · {stepCount} {stepCount === 1 ? 'screen' : 'screens'} ·{' '}
                          {proj.settings.pace === 'fast' ? 'Fast' : 'Detailed'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProject(proj.id);
                            onClose();
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-slate-800 text-blue-300 border border-blue-500/40'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          {isActive ? 'Open' : 'Load'}
                        </button>

                        {!proj.isDefault && (
                          <button
                            type="button"
                            onClick={() => onDeleteProject(proj.id)}
                            aria-label={`Delete ${proj.title}`}
                            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                <p className="pt-5 text-xs text-slate-400 text-center leading-relaxed">
                  Click <strong className="text-slate-200">New Tutorial</strong> to upload screenshots for another course or feature—AI can analyze the screens and write the narration automatically.
                </p>
              </div>
            )}

            {view === 'create' && (
              <div className="space-y-4 pb-2">
                <p className="text-xs text-slate-300 bg-slate-900/70 border border-slate-800 rounded-lg px-3.5 py-2.5 leading-relaxed">
                  1. Upload your screenshots in order &nbsp;→&nbsp; 2. Leave title/goal blank to let AI figure it out, or type what to explain &nbsp;→&nbsp; 3. Click <strong className="text-white">Create Tutorial</strong>.
                </p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">
                      Screenshots ({slides.length})
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFilesSelected}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload Screenshots
                    </button>
                  </div>

                  {slides.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-7 px-4 border border-dashed border-slate-700 hover:border-blue-500/70 bg-slate-900/60 rounded-lg text-center transition-colors cursor-pointer"
                    >
                      <Upload className="w-5 h-5 mx-auto text-slate-400 mb-2" />
                      <p className="text-sm font-medium text-slate-200">
                        Select screenshots in step order
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        JPEG, PNG, or WebP · Pick multiple files at once
                      </p>
                    </button>
                  ) : (
                    <div className="max-h-48 overflow-y-auto overscroll-contain divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-slate-900/50">
                      {slides.map((slide, idx) => (
                        <div key={slide.id} className="flex items-center gap-3 px-3 py-2">
                          <span className="text-xs font-mono-tabular text-slate-400 w-5">
                            {idx + 1}.
                          </span>
                          <img
                            src={slide.dataUrl}
                            alt={slide.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-12 rounded object-cover object-top border border-slate-700 shrink-0"
                          />
                          <span className="flex-1 text-xs text-slate-200 truncate">
                            {slide.name}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => moveSlide(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move screenshot up"
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSlide(idx, 1)}
                              disabled={idx === slides.length - 1}
                              aria-label="Move screenshot down"
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSlide(slide.id)}
                              aria-label="Remove screenshot"
                              className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="new-tut-goal" className="block text-xs font-medium text-slate-300">
                    What should the AI explain? (Optional — leave blank to auto-detect)
                  </label>
                  <textarea
                    id="new-tut-goal"
                    rows={2}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g. Explain how to mark student attendance and save the register"
                    className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="new-tut-title" className="block text-xs font-medium text-slate-300">
                      Tutorial Title (Optional — AI names it if blank)
                    </label>
                    <input
                      id="new-tut-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Auto-named by AI"
                      className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="new-tut-sub" className="block text-xs font-medium text-slate-300">
                      Course or System Label
                    </label>
                    <input
                      id="new-tut-sub"
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="e.g. Access UG · Staff Training"
                      className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-medium text-slate-300">Video Length & Pacing</span>
                  <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg max-w-xs">
                    <button
                      type="button"
                      onClick={() => setPace('fast')}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        pace === 'fast'
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Fast (~15–20s)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPace('detailed')}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        pace === 'detailed'
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Detailed
                    </button>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoScript}
                      onChange={(e) => setAutoScript(e.target.checked)}
                      className="w-4 h-4 rounded accent-blue-600"
                    />
                    Auto-analyze screenshots & write welcoming AI narration
                  </label>

                  <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeIntroOutro}
                      onChange={(e) => setIncludeIntroOutro(e.target.checked)}
                      className="w-4 h-4 rounded accent-blue-600"
                    />
                    Include quick welcome title card & completion screen
                  </label>
                </div>

                {formError && <p className="text-xs text-rose-400">{formError}</p>}

                {isCreating && (
                  <div className="flex items-center gap-2 text-xs text-blue-300">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{creationStatus || 'Creating your tutorial...'}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {view === 'create' && (
            <div className="px-5 py-3.5 border-t border-slate-800 bg-[#0F172A] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                disabled={isCreating}
                onClick={() => setView('list')}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Create Tutorial
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
