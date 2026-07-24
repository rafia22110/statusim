import React, { useState } from 'react';
import { Bookmark, Trash2, Search, Calendar, Copy, Check, ArrowRight, Share2, Sparkles } from 'lucide-react';
import { GeneratedPackage } from '../types';

interface HistoryDrawerProps {
  savedPackages: GeneratedPackage[];
  onSelectPackage: (pkg: GeneratedPackage) => void;
  onDeletePackage: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  savedPackages,
  onSelectPackage,
  onDeletePackage,
  onClearAll,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = savedPackages.filter(
    (p) =>
      p.idea.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Bookmark className="w-5 h-5 text-pink-400" />
            <h2 className="text-lg font-bold text-slate-100">Saved Social Content Library</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Access, re-edit, or copy your previously generated multi-platform post bundles.
          </p>
        </div>

        {savedPackages.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all flex items-center space-x-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Library</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      {savedPackages.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved ideas or tones..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
      )}

      {/* Library Grid */}
      {filtered.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <Bookmark className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-sm font-semibold text-slate-200">No saved drafts found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When you generate post sets in the Studio, click "Save Draft Set" to bookmark them here for easy access.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((pkg) => {
            const platformKeys = Object.keys(pkg.posts || {});
            return (
              <div
                key={pkg.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-pink-500/50 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="flex items-center space-x-1 text-slate-400">
                      <Calendar className="w-3 h-3 text-pink-400" />
                      <span>{new Date(pkg.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium capitalize">
                      Tone: {pkg.tone}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-100 group-hover:text-pink-300 transition-colors line-clamp-2">
                    "{pkg.idea}"
                  </h3>

                  {/* Platforms Generated Chips */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {platformKeys.map((pk) => (
                      <span
                        key={pk}
                        className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                      >
                        {pk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onDeletePackage(pkg.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-all"
                    title="Delete saved set"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-md shadow-indigo-600/20"
                  >
                    <span>View &amp; Export</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
