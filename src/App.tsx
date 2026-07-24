import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { IdeaInputForm } from './components/IdeaInputForm';
import { PlatformPreviewCard } from './components/PlatformPreviewCard';
import { ImageGeneratorModal } from './components/ImageGeneratorModal';
import { IdeaBrainstormModal } from './components/IdeaBrainstormModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { SchedulePlannerModal } from './components/SchedulePlannerModal';
import {
  AspectRatio,
  GeneratedPackage,
  ImageSize,
  ImageStyle,
  PlatformId,
  PlatformPost,
  ToneOption,
} from './types';
import { Bookmark, Sparkles, Share2, Download, Check, RefreshCw, Wand2, ArrowRight } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'omnipost_saved_packages_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<'generator' | 'ideas' | 'history' | 'schedule'>('generator');
  const [currentPackage, setCurrentPackage] = useState<GeneratedPackage | null>(null);
  const [savedPackages, setSavedPackages] = useState<GeneratedPackage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refiningMap, setRefiningMap] = useState<Record<string, boolean>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Image modal state
  const [imageModalPlatform, setImageModalPlatform] = useState<PlatformId | null>(null);
  const [isImageGenerating, setIsImageGenerating] = useState(false);

  // Load saved packages from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setSavedPackages(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load saved packages from localStorage:', e);
    }
  }, []);

  // Save packages to localStorage on state update
  const saveToLocalStorage = (packages: GeneratedPackage[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(packages));
    } catch (e) {
      console.error('Failed to save packages to localStorage:', e);
    }
  };

  // Primary post generation trigger
  const handleGeneratePosts = async (params: {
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
  }) => {
    setIsLoading(true);
    setSaveSuccess(false);

    try {
      const response = await fetch('/api/generate-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to generate posts from server.');
      }

      const data = await response.json();

      if (data.posts) {
        const pkg: GeneratedPackage = {
          id: `pkg_${Date.now()}`,
          createdAt: new Date().toISOString(),
          idea: params.idea,
          tone: params.tone === 'custom' ? params.customTone || 'custom' : params.tone,
          targetAudience: params.targetAudience,
          knowledgeContext: params.knowledgeContext,
          uploadedImageUrl: params.uploadedImageUrl,
          posts: data.posts,
        };

        setCurrentPackage(pkg);

        // Smooth scroll down to generated results
        setTimeout(() => {
          const resultsElem = document.getElementById('results-section');
          if (resultsElem) {
            resultsElem.scrollIntoView({ behavior: 'smooth' });
          }
        }, 200);
      }
    } catch (error: any) {
      console.error('Error generating social media posts:', error);
      alert(error?.message || 'Error generating posts. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Save current package to library
  const handleSaveCurrentPackage = () => {
    if (!currentPackage) return;

    const exists = savedPackages.some((p) => p.id === currentPackage.id);
    let updated: GeneratedPackage[];
    if (exists) {
      updated = savedPackages.map((p) => (p.id === currentPackage.id ? currentPackage : p));
    } else {
      updated = [currentPackage, ...savedPackages];
    }

    setSavedPackages(updated);
    saveToLocalStorage(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Update post content in state
  const handleUpdateContent = (platform: string, newContent: string) => {
    if (!currentPackage) return;

    const updatedPosts = { ...currentPackage.posts };
    if (updatedPosts[platform]) {
      updatedPosts[platform] = {
        ...updatedPosts[platform],
        content: newContent,
        characterCount: newContent.length,
      };

      setCurrentPackage({
        ...currentPackage,
        posts: updatedPosts,
      });
    }
  };

  // Refine post via AI (punchier, expand, shorten, emojis, hashtags)
  const handleRefinePost = async (
    platform: string,
    action: 'punchier' | 'expand' | 'shorten' | 'add-hashtags' | 'fix-grammar' | 'add-emojis'
  ) => {
    if (!currentPackage || !currentPackage.posts[platform]) return;

    const targetPost = currentPackage.posts[platform];
    setRefiningMap((prev) => ({ ...prev, [platform]: true }));

    try {
      const response = await fetch('/api/refine-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform,
          content: targetPost.content,
          action,
          tone: currentPackage.tone,
        }),
      });

      const data = await response.json();
      if (data.content) {
        handleUpdateContent(platform, data.content);
      }
    } catch (err) {
      console.error('Failed to refine post:', err);
    } finally {
      setRefiningMap((prev) => ({ ...prev, [platform]: false }));
    }
  };

  // Regenerate Image for specific platform
  const handleRegenerateImage = async (params: {
    platform: PlatformId;
    prompt: string;
    aspectRatio: AspectRatio;
    imageSize: ImageSize;
    style: ImageStyle;
  }) => {
    if (!currentPackage) return;

    setIsImageGenerating(true);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await res.json();
      if (data.imageUrl) {
        const updatedPosts = { ...currentPackage.posts };
        if (updatedPosts[params.platform]) {
          updatedPosts[params.platform] = {
            ...updatedPosts[params.platform],
            imageUrl: data.imageUrl,
            imagePrompt: params.prompt,
            aspectRatio: params.aspectRatio,
            imageSize: params.imageSize,
          };

          setCurrentPackage({
            ...currentPackage,
            posts: updatedPosts,
          });
        }
      }
      setImageModalPlatform(null);
    } catch (err) {
      console.error('Failed to regenerate image:', err);
    } finally {
      setIsImageGenerating(false);
    }
  };

  const handleSelectPackageFromHistory = (pkg: GeneratedPackage) => {
    setCurrentPackage(pkg);
    setActiveTab('generator');
  };

  const handleDeletePackageFromHistory = (id: string) => {
    const updated = savedPackages.filter((p) => p.id !== id);
    setSavedPackages(updated);
    saveToLocalStorage(updated);
  };

  const handleClearAllHistory = () => {
    if (confirm('Are you sure you want to clear your saved library?')) {
      setSavedPackages([]);
      saveToLocalStorage([]);
    }
  };

  const handleBrainstormSelect = (ideaText: string, tone: ToneOption) => {
    setActiveTab('generator');
    // We can pre-fill via trigger
    handleGeneratePosts({
      idea: ideaText,
      tone,
      platforms: ['linkedin', 'twitter', 'instagram'],
      imageStyle: 'photorealistic',
      imageSize: '1K',
      aspectRatio: '16:9',
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedPackages.length}
        onNewPost={() => {
          setCurrentPackage(null);
          setActiveTab('generator');
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Tab 1: Content Studio */}
        {activeTab === 'generator' && (
          <div className="space-y-8">
            {/* Input Form */}
            <IdeaInputForm onGenerate={handleGeneratePosts} isLoading={isLoading} />

            {/* Results Section */}
            {currentPackage && (
              <div id="results-section" className="space-y-6 pt-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-indigo-400" />
                      <h2 className="text-xl font-bold text-slate-100">Drafted Platform Posts</h2>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Idea: <span className="text-slate-200 italic">"{currentPackage.idea}"</span> • Tone: <span className="text-indigo-400 font-semibold capitalize">{currentPackage.tone}</span>
                    </p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      onClick={handleSaveCurrentPackage}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md ${
                        saveSuccess
                          ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {saveSuccess ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Saved to Library!</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4 text-pink-400" />
                          <span>Save Draft Set</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Grid of Platform Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(Object.values(currentPackage.posts) as PlatformPost[]).map((post) => (
                    <PlatformPreviewCard
                      key={post.platform}
                      post={post}
                      onUpdateContent={handleUpdateContent}
                      onRefine={handleRefinePost}
                      onOpenImageModal={(platform) => setImageModalPlatform(platform as PlatformId)}
                      isRefining={refiningMap[post.platform]}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Brainstorm Ideas */}
        {activeTab === 'ideas' && <IdeaBrainstormModal onSelectIdea={handleBrainstormSelect} />}

        {/* Tab 3: History & Saved Drafts */}
        {activeTab === 'history' && (
          <HistoryDrawer
            savedPackages={savedPackages}
            onSelectPackage={handleSelectPackageFromHistory}
            onDeletePackage={handleDeletePackageFromHistory}
            onClearAll={handleClearAllHistory}
          />
        )}

        {/* Tab 4: Schedule Planner Calendar */}
        {activeTab === 'schedule' && <SchedulePlannerModal currentPackage={currentPackage} />}
      </main>

      {/* Image Redesign Modal */}
      {imageModalPlatform && currentPackage?.posts[imageModalPlatform] && (
        <ImageGeneratorModal
          isOpen={!!imageModalPlatform}
          onClose={() => setImageModalPlatform(null)}
          platform={imageModalPlatform}
          currentPrompt={currentPackage.posts[imageModalPlatform].imagePrompt}
          currentAspectRatio={currentPackage.posts[imageModalPlatform].aspectRatio}
          currentImageSize={currentPackage.posts[imageModalPlatform].imageSize}
          onRegenerateImage={handleRegenerateImage}
          isLoading={isImageGenerating}
        />
      )}

      {/* Sleek App Footer Bar */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-3.5 px-6 text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <span className="text-slate-300 font-medium">AI Engine:</span>
              <span className="text-slate-200 font-mono">Gemini 3.6 Flash &amp; Flash-Image</span>
            </div>
            <span className="text-slate-800 hidden sm:inline">|</span>
            <div className="hidden sm:block">
              <span className="text-slate-400">Status:</span> Multi-Platform Studio Active
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleSaveCurrentPackage}
              disabled={!currentPackage}
              className="text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-40"
            >
              Save All to Library
            </button>
            <span className="text-slate-800">•</span>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold text-xs transition-colors shadow-md shadow-indigo-600/20"
            >
              Export &amp; Schedule
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
