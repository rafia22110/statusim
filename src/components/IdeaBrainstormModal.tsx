import React, { useState } from 'react';
import { Lightbulb, Sparkles, ArrowRight, Wand2, RefreshCw } from 'lucide-react';
import { ContentIdea, ToneOption } from '../types';
import { SAMPLE_IDEAS } from '../data/presets';

interface IdeaBrainstormModalProps {
  onSelectIdea: (ideaText: string, tone: ToneOption) => void;
}

export const IdeaBrainstormModal: React.FC<IdeaBrainstormModalProps> = ({ onSelectIdea }) => {
  const [topic, setTopic] = useState('');
  const [ideas, setIdeas] = useState<ContentIdea[]>(SAMPLE_IDEAS);
  const [isLoading, setIsLoading] = useState(false);

  const handleFetchIdeas = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/suggest-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim() || 'tech startup productivity and growth' }),
      });
      const data = await res.json();
      if (data.ideas && Array.isArray(data.ideas)) {
        setIdeas(
          data.ideas.map((item: any, idx: number) => ({
            id: String(idx + 1),
            title: item.title || 'Content Hook',
            idea: item.idea,
            category: topic || 'General',
            recommendedTone: (item.recommendedTone as ToneOption) || 'educational',
          }))
        );
      }
    } catch (err) {
      console.error('Failed to fetch ideas:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Intro Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">AI Content Idea Brainstormer</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Stuck on what to post? Type a keyword or industry topic below, and Gemini AI will propose 5 high-converting content hooks designed for social engagement.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-5 flex items-center space-x-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Remote work tips, AI tools for designers, E-commerce growth hack..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            type="button"
            onClick={handleFetchIdeas}
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span>Generate Hooks</span>
          </button>
        </div>
      </div>

      {/* Idea Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ideas.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/50 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {item.category || 'Idea'}
                </span>
                <span className="text-[10px] text-slate-500 capitalize">
                  Tone: {item.recommendedTone}
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-100 group-hover:text-amber-300 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap">
                {item.idea}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectIdea(item.idea, item.recommendedTone)}
              className="mt-4 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all border border-slate-700/60"
            >
              <span>Use This Concept in Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
