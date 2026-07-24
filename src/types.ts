export type ToneOption =
  | 'professional'
  | 'witty'
  | 'urgent'
  | 'educational'
  | 'viral'
  | 'inspirational'
  | 'casual'
  | 'custom';

export type AspectRatio =
  | '1:1'
  | '16:9'
  | '9:16'
  | '4:3'
  | '3:4'
  | '2:3'
  | '3:2'
  | '21:9';

export type ImageSize = '512px' | '1K' | '2K' | '4K';

export type ImageStyle =
  | 'photorealistic'
  | 'minimalist'
  | '3d-render'
  | 'pop-art'
  | 'cinematic'
  | 'editorial'
  | 'cyberpunk'
  | 'watercolor';

export type PlatformId = 'linkedin' | 'twitter' | 'instagram' | 'threads' | 'facebook';

export interface PlatformConfig {
  id: PlatformId;
  name: string;
  defaultAspectRatio: AspectRatio;
  maxCharacters: number;
  iconName: string;
  accentColor: string;
  description: string;
}

export interface PlatformPost {
  platform: PlatformId;
  title?: string;
  content: string; // or joined thread
  tweets?: string[]; // for twitter thread
  hashtags: string[];
  callToAction: string;
  imagePrompt: string;
  imageUrl?: string;
  customUploadedImageUrl?: string;
  imageGenerating?: boolean;
  imageError?: string;
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  characterCount: number;
  suggestedBestTime: string;
}

export interface GeneratedPackage {
  id: string;
  createdAt: string;
  idea: string;
  tone: string;
  targetAudience?: string;
  knowledgeContext?: string;
  uploadedImageUrl?: string;
  posts: Record<string, PlatformPost>;
  isFavorite?: boolean;
}

export interface GeneratePostsRequest {
  idea: string;
  tone: ToneOption;
  customTone?: string;
  targetAudience?: string;
  knowledgeContext?: string;
  uploadedImageUrl?: string;
  platforms: PlatformId[];
  imageStyle: ImageStyle;
  imageSize: ImageSize;
}

export interface GenerateImageRequest {
  prompt: string;
  platform: PlatformId;
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  style: ImageStyle;
}

export interface RefinePostRequest {
  platform: PlatformId;
  content: string;
  action: 'punchier' | 'expand' | 'shorten' | 'add-hashtags' | 'fix-grammar' | 'add-emojis' | 'custom';
  customInstruction?: string;
  tone: string;
}

export interface ContentIdea {
  id: string;
  title: string;
  idea: string;
  category: string;
  recommendedTone: ToneOption;
}
