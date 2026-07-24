import React, { useState } from 'react';
import {
  Sparkles,
  Sliders,
  Ratio,
  Image as ImageIcon,
  Wand2,
  Linkedin,
  Twitter,
  Instagram,
  MessageSquare,
  Facebook,
  Check,
  ChevronDown,
  ChevronUp,
  Upload,
  BookOpen,
  X,
  FileText,
  Paperclip,
} from 'lucide-react';
import { AspectRatio, ImageSize, ImageStyle, PlatformId, ToneOption } from '../types';
import { PLATFORM_CONFIGS, SAMPLE_IDEAS, TONE_OPTIONS } from '../data/presets';

interface IdeaInputFormProps {
  onGenerate: (data: {
    idea: string;
    tone: ToneOption;
    customTone?: string;
    targetAudience?: string;
    knowledgeContext?: string;
    uploadedImageUrl?: string;
    platforms: PlatformId[];
    imageStyle: ImageStyle;
    imageSize: ImageSize;
    aspectRatio: AspectRatio;
  }) => void;
  isLoading: boolean;
}

export const IdeaInputForm: React.FC<IdeaInputFormProps> = ({ onGenerate, isLoading }) => {
  const [idea, setIdea] = useState('');
  const [selectedTone, setSelectedTone] = useState<ToneOption>('professional');
  const [customTone, setCustomTone] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [knowledgeContext, setKnowledgeContext] = useState('');
  const [showNotebookLM, setShowNotebookLM] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');

  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([
    'linkedin',
    'twitter',
    'instagram',
  ]);
  const [imageStyle, setImageStyle] = useState<ImageStyle>('photorealistic');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const togglePlatform = (id: PlatformId) => {
    if (selectedPlatforms.includes(id)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter((p) => p !== id));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  const handleSampleClick = (sampleIdea: string, recommendedTone: ToneOption) => {
    setIdea(sampleIdea);
    setSelectedTone(recommendedTone);
  };

  // Image Upload handler with client-side canvas compression
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (!src) return;

      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 1200;
        let width = img.width;
        let height = img.height;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setUploadedImageUrl(compressed);
        } else {
          setUploadedImageUrl(src);
        }
      };
      img.onerror = () => {
        setUploadedImageUrl(src);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  // Document File Upload handler for NotebookLM context
  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const text = event.target.result as string;
        setKnowledgeContext((prev) => (prev ? `${prev}\n\n[File: ${file.name}]\n${text}` : text));
        setShowNotebookLM(true);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim() || isLoading) return;

    onGenerate({
      idea: idea.trim(),
      tone: selectedTone,
      customTone: selectedTone === 'custom' ? customTone : undefined,
      targetAudience: targetAudience.trim() || undefined,
      knowledgeContext: knowledgeContext.trim() || undefined,
      uploadedImageUrl: uploadedImageUrl || undefined,
      platforms: selectedPlatforms,
      imageStyle,
      imageSize,
      aspectRatio,
    });
  };

  const renderPlatformIcon = (id: PlatformId) => {
    switch (id) {
      case 'linkedin':
        return <Linkedin className="w-4 h-4 text-[#0A66C2]" />;
      case 'twitter':
        return <Twitter className="w-4 h-4 text-[#1DA1F2]" />;
      case 'instagram':
        return <Instagram className="w-4 h-4 text-[#E4405F]" />;
      case 'threads':
        return <MessageSquare className="w-4 h-4 text-slate-300" />;
      case 'facebook':
        return <Facebook className="w-4 h-4 text-[#1877F2]" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
      {/* Sleek Decorative Ambient Glow */}
      <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
        {/* Step 1: Core Idea */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase tracking-widest text-slate-400 font-bold flex items-center space-x-2">
              <span className="w-5 h-5 rounded bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center text-[10px]">
                1
              </span>
              <span>Core Idea &amp; Topic</span>
            </label>
            <span className="text-xs text-slate-500">Describe your concept or campaign</span>
          </div>

          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="The evolution of remote work in 2026 and why asynchronous communication is the gold standard for global teams..."
            rows={3}
            required
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors resize-none font-sans"
          />

          {/* Quick Idea Inspiration Chips */}
          <div className="mt-1 flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs text-slate-500 shrink-0 flex items-center space-x-1">
              <Wand2 className="w-3 h-3 text-indigo-400" />
              <span>Inspiration:</span>
            </span>
            {SAMPLE_IDEAS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSampleClick(sample.idea, sample.recommendedTone)}
                className="shrink-0 text-xs px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700/60 transition-all flex items-center space-x-1"
              >
                <span>{sample.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Image Upload & NotebookLM Sources Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Custom Image Asset Upload */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-semibold text-slate-200">Attach Custom Image Asset</span>
              </div>
              <label className="cursor-pointer text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20 flex items-center space-x-1 transition-all">
                <Upload className="w-3 h-3" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadedImageUrl ? (
              <div className="flex items-center space-x-3 bg-slate-900 p-2 rounded-lg border border-slate-800">
                <img
                  src={uploadedImageUrl}
                  alt="Uploaded brand asset"
                  className="w-10 h-10 object-cover rounded-md border border-slate-700 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-200 truncate font-mono">{uploadedFileName || 'Attached Asset'}</p>
                  <p className="text-[10px] text-emerald-400 flex items-center space-x-1">
                    <Check className="w-3 h-3" />
                    <span>Attached to generated posts</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedImageUrl(null);
                    setUploadedFileName('');
                  }}
                  className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Add a product shot, brand logo, or photo reference to include with generated posts.
              </p>
            )}
          </div>

          {/* NotebookLM / Knowledge Base Drawer */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-slate-200">NotebookLM Research Context</span>
              </div>
              <div className="flex items-center space-x-1">
                <label className="cursor-pointer text-[11px] text-amber-400 hover:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center space-x-1">
                  <Paperclip className="w-3 h-3" />
                  <span>Attach .txt / .md</span>
                  <input
                    type="file"
                    accept=".txt,.md,.json,.csv"
                    onChange={handleDocUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowNotebookLM(!showNotebookLM)}
                  className="text-xs text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded bg-slate-800"
                >
                  {showNotebookLM ? 'Hide' : 'Expand'}
                </button>
              </div>
            </div>

            {showNotebookLM ? (
              <textarea
                value={knowledgeContext}
                onChange={(e) => setKnowledgeContext(e.target.value)}
                placeholder="Paste research excerpts, NotebookLM source summaries, or key statistics here..."
                rows={2}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans resize-none"
              />
            ) : (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {knowledgeContext
                  ? `Knowledge attached (${knowledgeContext.length} chars)`
                  : 'Inject research notes, data sources, or NotebookLM docs for deep factual precision.'}
              </p>
            )}
          </div>
        </div>

        {/* Step 2: Tone of Voice Selection (Sleek Theme Buttons) */}
        <div className="flex flex-col gap-2.5">
          <label className="text-xs uppercase tracking-widest text-slate-400 font-bold">
            Tone of Voice
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TONE_OPTIONS.map((t) => {
              const isSelected = selectedTone === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTone(t.id)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-indigo-600/15 border border-indigo-500/60 text-indigo-300 shadow-sm'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span>{t.emoji}</span>
                    <span className="capitalize">{t.label}</span>
                  </div>
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedTone === 'custom' && (
            <div className="mt-1">
              <input
                type="text"
                value={customTone}
                onChange={(e) => setCustomTone(e.target.value)}
                placeholder="Specify custom tone (e.g., Sarcastic tech founder, Empathetic executive)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Step 3: Target Platforms */}
        <div className="flex flex-col gap-2.5">
          <label className="text-xs uppercase tracking-widest text-slate-400 font-bold">
            Target Platforms
          </label>

          <div className="flex flex-wrap gap-2">
            {PLATFORM_CONFIGS.map((p) => {
              const isChecked = selectedPlatforms.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePlatform(p.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all ${
                    isChecked
                      ? 'bg-slate-800 border-slate-600 text-white shadow-sm'
                      : 'bg-slate-950/40 border-slate-800/80 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {renderPlatformIcon(p.id)}
                  <span>{p.name}</span>
                  {isChecked && (
                    <div className="w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4: AI Visual Aspect & Quality Settings */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ImageIcon className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-slate-200">AI Visual Generation Settings</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
            >
              <span>{showAdvanced ? 'Hide Advanced Controls' : 'Customize Aspect & Quality'}</span>
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Visual Style */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Visual Style</label>
              <select
                value={imageStyle}
                onChange={(e) => setImageStyle(e.target.value as ImageStyle)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="photorealistic">📸 Photorealistic Studio</option>
                <option value="minimalist">🎨 Minimalist Vector</option>
                <option value="3d-render">💎 3D Render Glassmorphism</option>
                <option value="pop-art">💥 Vibrant Pop Art</option>
                <option value="cinematic">🎬 Cinematic Lighting</option>
                <option value="editorial">📰 Editorial Photography</option>
                <option value="cyberpunk">⚡ Neon Cyberpunk</option>
                <option value="watercolor">🖼️ Digital Watercolor</option>
              </select>
            </div>

            {/* Aspect Ratio */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Default Aspect Ratio</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="16:9">16:9 Banner (LinkedIn/Twitter)</option>
                <option value="1:1">1:1 Square (Instagram Post)</option>
                <option value="9:16">9:16 Story / Reel</option>
                <option value="4:3">4:3 Card</option>
                <option value="3:4">3:4 Portrait</option>
                <option value="21:9">21:9 Banner</option>
              </select>
            </div>

            {/* Quality */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Resolution Quality</label>
              <select
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value as ImageSize)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="1K">1K Standard HD</option>
                <option value="2K">2K High Definition</option>
                <option value="4K">4K Studio Ultra HD</option>
                <option value="512px">512px Web Thumbnail</option>
              </select>
            </div>
          </div>

          {showAdvanced && (
            <div className="pt-2 border-t border-slate-800/60 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Target Audience (Optional)</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g., Tech founders, SaaS marketers, E-commerce creators"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center space-x-2 text-xs text-slate-400 self-end py-2">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                <span>Platforms automatically optimize image prompts &amp; aspect ratios.</span>
              </div>
            </div>
          )}
        </div>

        {/* Generate Submit Button (Sleek Theme) */}
        <div>
          <button
            type="submit"
            disabled={!idea.trim() || isLoading}
            className={`w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-900/20 transition-all flex items-center justify-center space-x-2 ${
              !idea.trim() || isLoading ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.99]'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Synthesizing Multi-Platform Posts &amp; Visuals...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-200" />
                <span>Regenerate All Drafts ✨</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
