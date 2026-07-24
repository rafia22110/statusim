import React, { useState } from 'react';
import { X, Sparkles, RefreshCw, Ratio, Image as ImageIcon, Check } from 'lucide-react';
import { AspectRatio, ImageSize, ImageStyle, PlatformId } from '../types';

interface ImageGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  platform: PlatformId;
  currentPrompt: string;
  currentAspectRatio: AspectRatio;
  currentImageSize: ImageSize;
  onRegenerateImage: (data: {
    platform: PlatformId;
    prompt: string;
    aspectRatio: AspectRatio;
    imageSize: ImageSize;
    style: ImageStyle;
  }) => void;
  isLoading: boolean;
}

export const ImageGeneratorModal: React.FC<ImageGeneratorModalProps> = ({
  isOpen,
  onClose,
  platform,
  currentPrompt,
  currentAspectRatio,
  currentImageSize,
  onRegenerateImage,
  isLoading,
}) => {
  if (!isOpen) return null;

  const [prompt, setPrompt] = useState(currentPrompt);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(currentAspectRatio || '16:9');
  const [imageSize, setImageSize] = useState<ImageSize>(currentImageSize || '1K');
  const [style, setStyle] = useState<ImageStyle>('photorealistic');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    onRegenerateImage({
      platform,
      prompt: prompt.trim(),
      aspectRatio,
      imageSize,
      style,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-100 capitalize">
                Redesign Visual for {platform}
              </h3>
              <p className="text-[11px] text-slate-400">Customize aspect ratio, resolution &amp; prompt</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Image Generation Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Describe the image you want Gemini to generate..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Aspect Ratio */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Aspect Ratio
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="1:1">1:1 Square (1080x1080)</option>
                <option value="16:9">16:9 Landscape (1920x1080)</option>
                <option value="9:16">9:16 Story / Reel (1080x1920)</option>
                <option value="4:3">4:3 Classic Card</option>
                <option value="3:4">3:4 Portrait</option>
                <option value="2:3">2:3 Tall Graphic</option>
                <option value="3:2">3:2 Photo</option>
                <option value="21:9">21:9 Ultrawide</option>
              </select>
            </div>

            {/* Resolution */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Resolution Quality
              </label>
              <select
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value as ImageSize)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="1K">1K Standard Quality</option>
                <option value="2K">2K High Definition</option>
                <option value="4K">4K Studio Ultra HD</option>
                <option value="512px">512px Web Thumbnail</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Visual Style Preset
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as ImageStyle)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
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

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Rendering Image...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Generate New Image ✨</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
