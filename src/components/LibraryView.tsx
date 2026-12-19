import React, { useEffect, useState } from 'react';
import { Download, FolderOpen, Plus, Trash2 } from 'lucide-react';
import type { TutorialProject } from '../types';
import type { SavedVideoRecord } from '../lib/videoStore';
import { formatBytes } from '../lib/videoExporter';
import { formatTimecode } from '../lib/audioCache';

interface LibraryViewProps {
  savedVideos: SavedVideoRecord[];
  projects: TutorialProject[];
  activeProjectId: string;
  onCreateNew: () => void;
  onDeleteVideo: (id: string) => void;
  onOpenProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
}

const LibraryVideoTile: React.FC<{
  record: SavedVideoRecord;
  onDelete: (id: string) => void;
}> = ({ record, onDelete }) => {
  const [url, setUrl] = useState('');

  useEffect(() => {
    const objectUrl = URL.createObjectURL(record.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [record.blob]);

  const dateLabel = new Date(record.createdAt).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      <div className="bg-black aspect-[16/10] flex items-center justify-center overflow-hidden">
        {url ? (
          <video
            src={url}
            controls
            playsInline
            className="w-full h-full object-contain"
          />
        ) : null}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-100 truncate">
            {record.title}
          </p>
          <p className="text-xs text-slate-400 font-mono-tabular mt-1">
            {record.aspectRatio} · {formatTimecode(record.duration)} · {formatBytes(record.sizeBytes)} · {record.hasAudio ? 'With voice' : 'Video only'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">{dateLabel}</p>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {url && (
            <a
              href={url}
              download={record.filename}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
          )}
          <button
            type="button"
            onClick={() => onDelete(record.id)}
            aria-label={`Delete ${record.title}`}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const LibraryView: React.FC<LibraryViewProps> = ({
  savedVideos,
  projects,
  activeProjectId,
  onCreateNew,
  onDeleteVideo,
  onOpenProject,
  onDeleteProject,
}) => {
  return (
    <div className="flex-1 overflow-y-auto overscroll-contain bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-5 py-8 pb-16 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Library
            </h1>
            <p className="text-sm text-slate-400">
              Watch and download your finished videos, or reopen any tutorial project in the Editor.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create New Video
          </button>
        </div>

        {/* Section 1: Made Videos */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-slate-800 pb-2.5">
            <h2 className="text-base font-semibold text-slate-100">Downloaded & Made Videos</h2>
            <span className="text-xs font-mono-tabular text-slate-400">
              {savedVideos.length} {savedVideos.length === 1 ? 'video' : 'videos'}
            </span>
          </div>

          {savedVideos.length === 0 ? (
            <div className="bg-[#0F172A] border border-dashed border-slate-700/80 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">No made videos in your Library yet.</p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Go to Create New Video (or export from the Editor) and your finished video will appear right here to watch and download to your device.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Your First Video
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedVideos.map((rec) => (
                <LibraryVideoTile key={rec.id} record={rec} onDelete={onDeleteVideo} />
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Editable Tutorial Projects */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-slate-800 pb-2.5">
            <h2 className="text-base font-semibold text-slate-100">Tutorial Projects</h2>
            <span className="text-xs font-mono-tabular text-slate-400">
              {projects.length} {projects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>

          <div className="divide-y divide-slate-800/80 bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
            {projects.map((proj) => {
              const thumb =
                proj.scenes.find((s) => s.kind === 'screenshot')?.imageUrl ??
                proj.scenes[0]?.imageUrl;
              const stepCount = proj.scenes.filter((s) => s.kind === 'screenshot').length;
              const isActive = proj.id === activeProjectId;

              return (
                <div
                  key={proj.id}
                  className="flex items-center gap-4 px-4 py-3.5 hover:bg-slate-800/40 transition-colors"
                >
                  <div className="w-11 h-16 rounded-md overflow-hidden bg-slate-950 border border-slate-700/70 shrink-0">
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
                      {proj.subtitle} · {stepCount} {stepCount === 1 ? 'screen' : 'screens'} · {proj.settings.pace === 'fast' ? 'Fast' : 'Detailed'}
                      {isActive ? ' · Current' : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenProject(proj.id)}
                      className="px-3.5 py-2 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Open Editor
                    </button>
                    {!proj.isDefault && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(proj.id)}
                        aria-label={`Delete ${proj.title}`}
                        className="p-2 text-slate-400 hover:text-rose-400 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
