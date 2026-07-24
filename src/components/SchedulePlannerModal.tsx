import React from 'react';
import { Calendar, Clock, Download, Share2, Sparkles, Check, FileText } from 'lucide-react';
import { GeneratedPackage, PlatformPost } from '../types';

interface SchedulePlannerModalProps {
  currentPackage?: GeneratedPackage | null;
}

export const SchedulePlannerModal: React.FC<SchedulePlannerModalProps> = ({ currentPackage }) => {
  const posts: PlatformPost[] = currentPackage?.posts ? (Object.values(currentPackage.posts) as PlatformPost[]) : [];

  const handleExportCSV = () => {
    if (!posts.length) return;

    let csvContent = 'data:text/csv;charset=utf-8,Platform,Content,Hashtags,CallToAction,BestPostingTime,ImagePrompt\n';
    posts.forEach((p) => {
      const cleanContent = `"${(p.content || '').replace(/"/g, '""')}"`;
      const cleanHashtags = `"${(p.hashtags || []).join(' ')}"`;
      const cleanCTA = `"${(p.callToAction || '').replace(/"/g, '""')}"`;
      const cleanPrompt = `"${(p.imagePrompt || '').replace(/"/g, '""')}"`;
      csvContent += `${p.platform},${cleanContent},${cleanHashtags},${cleanCTA},"${p.suggestedBestTime}",${cleanPrompt}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `OmniPost_Social_Campaign_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportMarkdown = () => {
    if (!posts.length) return;

    let md = `# OmniPost Social Campaign\n\n**Idea:** ${currentPackage?.idea}\n**Tone:** ${currentPackage?.tone}\n**Date:** ${new Date().toLocaleDateString()}\n\n---\n\n`;

    posts.forEach((p) => {
      md += `## 📱 ${p.platform.toUpperCase()} POST\n`;
      md += `**Suggested Time:** ${p.suggestedBestTime}\n\n`;
      md += `### Caption:\n${p.content}\n\n`;
      if (p.callToAction) md += `**CTA:** ${p.callToAction}\n\n`;
      if (p.hashtags?.length) md += `**Hashtags:** ${p.hashtags.join(' ')}\n\n`;
      if (p.imagePrompt) md += `**Visual Asset Prompt (${p.aspectRatio} • ${p.imageSize}):**\n\`${p.imagePrompt}\`\n\n`;
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Social_Posts_${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-100">Optimal Social Posting Schedule</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Recommended posting windows based on global audience engagement patterns &amp; platform algorithms.
          </p>
        </div>

        {posts.length > 0 && (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all flex items-center space-x-1.5 shadow-md shadow-indigo-600/30"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export Markdown</span>
            </button>
          </div>
        )}
      </div>

      {/* Schedule Breakdown */}
      {posts.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <Clock className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-sm font-semibold text-slate-200">No active generated campaign</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Generate posts in the Studio tab to view platform posting schedules and bulk export options.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {posts.map((p) => (
            <div key={p.platform} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-100 capitalize">{p.platform}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{p.suggestedBestTime}</span>
                </span>
              </div>

              <div className="text-xs text-slate-300 line-clamp-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                {p.content}
              </div>

              <div className="text-[11px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Aspect Ratio:</span>
                  <span className="font-mono text-slate-200">{p.aspectRatio}</span>
                </div>
                <div className="flex justify-between">
                  <span>Resolution:</span>
                  <span className="font-mono text-slate-200">{p.imageSize || '1K'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
