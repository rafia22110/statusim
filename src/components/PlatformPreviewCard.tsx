import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  Edit3,
  Zap,
  Maximize2,
  Download,
  Linkedin,
  Twitter,
  Instagram,
  MessageSquare,
  Facebook,
  Heart,
  MessageCircle,
  Repeat,
  Share2,
  Bookmark,
  MoreHorizontal,
  Clock,
  Sparkles,
  Scissors,
  Plus,
  Smile,
  Ratio,
  Sliders,
} from 'lucide-react';
import { PlatformPost } from '../types';

interface PlatformPreviewCardProps {
  post: PlatformPost;
  onUpdateContent: (platform: string, newContent: string) => void;
  onRefine: (platform: string, action: 'punchier' | 'expand' | 'shorten' | 'add-hashtags' | 'fix-grammar' | 'add-emojis') => void;
  onOpenImageModal: (platform: string) => void;
  isRefining?: boolean;
}

export const PlatformPreviewCard: React.FC<PlatformPreviewCardProps> = ({
  post,
  onUpdateContent,
  onRefine,
  onOpenImageModal,
  isRefining = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(post.content);
  const [activeTwitterFormat, setActiveTwitterFormat] = useState<'single' | 'thread'>('single');
  const [showFullCaption, setShowFullCaption] = useState(false);

  const handleCopy = () => {
    let fullText = post.content;
    if (post.hashtags && post.hashtags.length > 0) {
      fullText += '\n\n' + post.hashtags.join(' ');
    }
    if (post.callToAction) {
      fullText += '\n\n' + post.callToAction;
    }

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    onUpdateContent(post.platform, editedText);
    setIsEditing(false);
  };

  const getMaxChars = () => {
    switch (post.platform) {
      case 'twitter':
        return 280;
      case 'instagram':
        return 2200;
      case 'linkedin':
        return 3000;
      case 'threads':
        return 500;
      default:
        return 5000;
    }
  };

  const maxChars = getMaxChars();
  const currentCharCount = post.content.length;
  const isOverCharLimit = post.platform === 'twitter' && activeTwitterFormat === 'single' && currentCharCount > 280;

  // Aspect ratio class helper
  const getAspectClass = (aspect: string) => {
    switch (aspect) {
      case '16:9':
        return 'aspect-video';
      case '9:16':
        return 'aspect-[9/16]';
      case '4:3':
        return 'aspect-[4/3]';
      case '3:4':
        return 'aspect-[3/4]';
      case '2:3':
        return 'aspect-[2/3]';
      case '3:2':
        return 'aspect-[3/2]';
      case '21:9':
        return 'aspect-[21/9]';
      case '1:1':
      default:
        return 'aspect-square';
    }
  };

  const renderPlatformHeader = () => {
    switch (post.platform) {
      case 'linkedin':
        return (
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                AR
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-sm font-semibold text-slate-100">Alex Rivera</span>
                  <span className="text-[10px] text-slate-400 font-normal">• 1st</span>
                </div>
                <p className="text-[11px] text-slate-400">Founder &amp; Growth Lead @ OmniPost</p>
                <p className="text-[10px] text-slate-500">2h • 🌐</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#0A66C2]/15 text-[#0A66C2] border border-[#0A66C2]/30 flex items-center space-x-1">
                <Linkedin className="w-3 h-3" />
                <span>LinkedIn</span>
              </span>
            </div>
          </div>
        );

      case 'twitter':
        return (
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-xs border border-slate-700">
                AR
              </div>
              <div>
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-bold text-slate-100">Alex Rivera</span>
                  <span className="w-3.5 h-3.5 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center text-[8px] font-bold">
                    ✓
                  </span>
                  <span className="text-xs text-slate-400">@alexrivera_ai</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {post.tweets && post.tweets.length > 0 && (
                <div className="bg-slate-950 p-0.5 rounded-lg border border-slate-800 flex text-[10px]">
                  <button
                    type="button"
                    onClick={() => setActiveTwitterFormat('single')}
                    className={`px-2 py-0.5 rounded ${
                      activeTwitterFormat === 'single' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Single
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTwitterFormat('thread')}
                    className={`px-2 py-0.5 rounded ${
                      activeTwitterFormat === 'thread' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Thread ({post.tweets.length})
                  </button>
                </div>
              )}
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#1DA1F2]/15 text-[#1DA1F2] border border-[#1DA1F2]/30 flex items-center space-x-1">
                <Twitter className="w-3 h-3" />
                <span>Twitter / X</span>
              </span>
            </div>
          </div>
        );

      case 'instagram':
        return (
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600">
                <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-white font-bold text-xs">
                  AR
                </div>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-100 block">alex.rivera.studio</span>
                <span className="text-[10px] text-slate-400 block">San Francisco, California</span>
              </div>
            </div>

            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#E4405F]/15 text-[#E4405F] border border-[#E4405F]/30 flex items-center space-x-1">
              <Instagram className="w-3 h-3" />
              <span>Instagram</span>
            </span>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="text-xs font-bold text-slate-200 capitalize">{post.platform} Post</span>
          </div>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-slate-700/80 transition-all group relative">
      <div>
        {/* Platform Specific Header */}
        {renderPlatformHeader()}

        {/* Content Body */}
        <div className="mt-4 space-y-3">
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                rows={5}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500"
                >
                  Save Changes
                </button>
              </div>
            </div>
          ) : post.platform === 'twitter' && activeTwitterFormat === 'thread' && post.tweets ? (
            <div className="space-y-3 pl-2 border-l-2 border-indigo-500/40">
              {post.tweets.map((tw, idx) => (
                <div key={idx} className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                  <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">{tw}</p>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
                {post.content}
              </p>

              {post.callToAction && (
                <p className="mt-2.5 text-xs font-medium text-indigo-300 bg-indigo-500/10 p-2 rounded-lg border border-indigo-500/20">
                  📢 {post.callToAction}
                </p>
              )}

              {post.hashtags && post.hashtags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {post.hashtags.map((ht, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] text-indigo-400 font-medium hover:underline cursor-pointer"
                    >
                      {ht.startsWith('#') ? ht : `#${ht}`}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Generated Platform Image Container */}
          <div className="mt-3 relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 group/img">
            {post.imageGenerating ? (
              <div className={`w-full ${getAspectClass(post.aspectRatio)} flex flex-col items-center justify-center bg-slate-950 text-slate-400`}>
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-2" />
                <span className="text-xs font-medium">Generating Custom Visual...</span>
              </div>
            ) : post.imageUrl ? (
              <div className={`w-full ${getAspectClass(post.aspectRatio)} relative overflow-hidden bg-slate-950`}>
                <img
                  src={post.imageUrl}
                  alt={post.imagePrompt || 'Social visual'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                />

                {/* Aspect Ratio Badge Overlay */}
                <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-200 border border-slate-800 flex items-center space-x-1 shadow-md">
                  <Ratio className="w-3 h-3 text-indigo-400" />
                  <span>{post.aspectRatio}</span>
                  <span className="text-slate-500">•</span>
                  <span>{post.imageSize || '1K'}</span>
                </div>

                {/* Regenerate Floating Action */}
                <button
                  type="button"
                  onClick={() => onOpenImageModal(post.platform)}
                  className="absolute bottom-2.5 right-2.5 bg-slate-900/90 hover:bg-slate-800 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700/80 shadow-lg flex items-center space-x-1.5 backdrop-blur-md transition-all"
                >
                  <RefreshCw className="w-3 h-3 text-indigo-400" />
                  <span>Redesign Visual</span>
                </button>
              </div>
            ) : (
              <div className="p-6 text-center text-slate-500 text-xs">No image available</div>
            )}
          </div>

          {/* Simulated Engagement Bar */}
          <div className="pt-2 flex items-center justify-between text-slate-500 text-[11px]">
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1 hover:text-pink-400 cursor-pointer">
                <Heart className="w-3.5 h-3.5" />
                <span>142</span>
              </span>
              <span className="flex items-center space-x-1 hover:text-indigo-400 cursor-pointer">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>28</span>
              </span>
              <span className="flex items-center space-x-1 hover:text-emerald-400 cursor-pointer">
                <Repeat className="w-3.5 h-3.5" />
                <span>12</span>
              </span>
            </div>

            <div className="flex items-center space-x-1 text-slate-400 text-[10px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800/80">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>{post.suggestedBestTime || 'Best: Tue 9:00 AM'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Actions & Refine Tools */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2.5">
        {/* Quick AI Refine Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold text-slate-400 flex items-center space-x-1 mr-1">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>AI Refine:</span>
          </span>

          <button
            type="button"
            disabled={isRefining}
            onClick={() => onRefine(post.platform, 'punchier')}
            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all flex items-center space-x-1 disabled:opacity-50"
          >
            <Zap className="w-2.5 h-2.5 text-amber-400" />
            <span>Punchier</span>
          </button>

          <button
            type="button"
            disabled={isRefining}
            onClick={() => onRefine(post.platform, 'expand')}
            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all flex items-center space-x-1 disabled:opacity-50"
          >
            <Plus className="w-2.5 h-2.5 text-indigo-400" />
            <span>Expand</span>
          </button>

          <button
            type="button"
            disabled={isRefining}
            onClick={() => onRefine(post.platform, 'shorten')}
            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all flex items-center space-x-1 disabled:opacity-50"
          >
            <Scissors className="w-2.5 h-2.5 text-rose-400" />
            <span>Shorten</span>
          </button>

          <button
            type="button"
            disabled={isRefining}
            onClick={() => onRefine(post.platform, 'add-emojis')}
            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all flex items-center space-x-1 disabled:opacity-50"
          >
            <Smile className="w-2.5 h-2.5 text-yellow-400" />
            <span>Emojis</span>
          </button>

          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all flex items-center space-x-1"
          >
            <Edit3 className="w-2.5 h-2.5 text-slate-400" />
            <span>Edit</span>
          </button>
        </div>

        {/* Character Counter & Copy Button */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <span
              className={`text-[10px] font-mono ${
                isOverCharLimit ? 'text-rose-400 font-bold' : 'text-slate-400'
              }`}
            >
              {currentCharCount} / {maxChars} chars
            </span>
            {isOverCharLimit && (
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Over Limit
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-md ${
              copied
                ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 active:scale-95'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Post</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
