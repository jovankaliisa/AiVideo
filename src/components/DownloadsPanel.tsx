import React, { useEffect, useState } from 'react';
import {
  Download,
  FileCode2,
  Film,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ExportMode } from '../types';
import type { SavedVideoRecord } from '../lib/videoStore';
import { formatBytes } from '../lib/videoExporter';
import { formatTimecode } from '../lib/audioCache';

interface DownloadsPanelProps {
  savedVideos: SavedVideoRecord[];
  isExporting: boolean;
  isGeneratingVoices: boolean;
  onStartExport: (mode: ExportMode) => void;
  onDeleteSavedVideo: (id: string) => void;
}

const SavedVideoCard: React.FC<{
  record: SavedVideoRecord;
  onDelete: (id: string) => void;
}> = ({ record, onDelete }) => {
  const [objectUrl, setObjectUrl] = useState<string>('');
  const [showPlayer, setShowPlayer] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(record.blob);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [record.blob]);

  const dateLabel = new Date(record.createdAt).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="py-3 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-100 truncate">
            {record.filename}
          </p>
          <p className="text-[11px] text-slate-400 font-mono-tabular mt-0.5">
            {record.aspectRatio} · {formatTimecode(record.duration)} · {formatBytes(record.sizeBytes)} · {record.hasAudio ? 'With voice' : 'Video only'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">{dateLabel}</p>
        </div>

        <button
          type="button"
          onClick={() => onDelete(record.id)}
          aria-label={`Delete ${record.filename}`}
          className="p-1.5 text-slate-500 hover:text-rose-400 rounded cursor-pointer shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {showPlayer && objectUrl && (
        <video
          src={objectUrl}
          controls
          playsInline
          className="w-full max-h-56 rounded-lg bg-black border border-slate-800"
        />
      )}

      <div className="flex items-center gap-2">
        {objectUrl && (
          <a
            href={objectUrl}
            download={record.filename}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Save to Device
          </a>
        )}
        <button
          type="button"
          onClick={() => setShowPlayer((v) => !v)}
          className="py-2 px-3 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          {showPlayer ? 'Hide' : 'Watch'}
        </button>
      </div>
    </div>
  );
};

export const DownloadsPanel: React.FC<DownloadsPanelProps> = ({
  savedVideos,
  isExporting,
  isGeneratingVoices,
  onStartExport,
  onDeleteSavedVideo,
}) => {
  const busy = isExporting || isGeneratingVoices;

  return (
    <div className="space-y-5 pb-6">
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-200">Create & Download</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Save a video file to post in Access UG Tutorials, or download a single-file offline HTML player.
        </p>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => onStartExport('video-with-audio')}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            <Film className="w-3.5 h-3.5" />
            Download Video + AI Voice
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onStartExport('video-only')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700/70 rounded-lg transition-colors cursor-pointer"
          >
            <VolumeX className="w-3.5 h-3.5" />
            Download Video Only (Silent)
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onStartExport('html')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-blue-200 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 border border-blue-500/40 rounded-lg transition-colors cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Download App as HTML (.html)
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onStartExport('audio-only')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 border border-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Download Voiceover (.wav)
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 space-y-2">
        <div className="flex items-baseline justify-between">
          <h3 className="text-xs font-semibold text-slate-200">Made Videos</h3>
          <span className="text-[11px] font-mono-tabular text-slate-400">
            {savedVideos.length} saved
          </span>
        </div>

        {savedVideos.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 leading-relaxed">
            No saved videos yet. Click <strong className="text-slate-200">Download Video + AI Voice</strong> above and your finished video will appear here to watch and save anytime.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {savedVideos.map((rec) => (
              <SavedVideoCard key={rec.id} record={rec} onDelete={onDeleteSavedVideo} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
