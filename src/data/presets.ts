import { ContentIdea, PlatformConfig, ToneOption } from '../types';

export const PLATFORM_CONFIGS: PlatformConfig[] = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    defaultAspectRatio: '16:9',
    maxCharacters: 3000,
    iconName: 'Linkedin',
    accentColor: '#0A66C2',
    description: 'Long-form, structured, thought leadership with clear takeaways & CTA',
  },
  {
    id: 'twitter',
    name: 'Twitter / X',
    defaultAspectRatio: '16:9',
    maxCharacters: 280,
    iconName: 'Twitter',
    accentColor: '#1DA1F2',
    description: 'Short, high-impact hook, punchy lines, optional thread format',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    defaultAspectRatio: '1:1',
    maxCharacters: 2200,
    iconName: 'Instagram',
    accentColor: '#E4405F',
    description: 'Visual-first caption, line breaks, emojis & high-density hashtag block',
  },
  {
    id: 'threads',
    name: 'Threads',
    defaultAspectRatio: '1:1',
    maxCharacters: 500,
    iconName: 'MessageSquare',
    accentColor: '#000000',
    description: 'Conversational, casual, short-form community dialogue',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    defaultAspectRatio: '16:9',
    maxCharacters: 63206,
    iconName: 'Facebook',
    accentColor: '#1877F2',
    description: 'Community-focused narrative, engaging discussion starter with media',
  },
];

export const TONE_OPTIONS: { id: ToneOption; label: string; description: string; emoji: string }[] = [
  {
    id: 'professional',
    label: 'Professional',
    description: 'Authoritative, clear, insightful & industry-standard',
    emoji: '💼',
  },
  {
    id: 'witty',
    label: 'Witty & Clever',
    description: 'Humorous, playful, smart wordplay & catchy hooks',
    emoji: '⚡',
  },
  {
    id: 'urgent',
    label: 'Urgent & FOMO',
    description: 'Action-oriented, time-sensitive, compelling drive to act',
    emoji: '🔥',
  },
  {
    id: 'educational',
    label: 'Educational',
    description: 'Step-by-step, breakdown, value-packed insights',
    emoji: '💡',
  },
  {
    id: 'viral',
    label: 'Bold & Viral',
    description: 'Contrarian opinion, high curiosity gap, bold statement',
    emoji: '🚀',
  },
  {
    id: 'inspirational',
    label: 'Inspirational',
    description: 'Motivating, storytelling, personal growth & achievement',
    emoji: '🌟',
  },
  {
    id: 'casual',
    label: 'Casual & Friendly',
    description: 'Relatable, conversational, warm & easygoing tone',
    emoji: '☕',
  },
];

export const SAMPLE_IDEAS: ContentIdea[] = [
  {
    id: '1',
    title: 'Product Launch',
    idea: 'Launching our AI-powered analytics dashboard that helps e-commerce stores reduce abandoned carts by 35%.',
    category: 'Product & Tech',
    recommendedTone: 'urgent',
  },
  {
    id: '2',
    title: 'Workplace Productivity Tip',
    idea: 'How eliminating 2 non-essential meetings per week boosted our engineering team velocity by 40%.',
    category: 'Thought Leadership',
    recommendedTone: 'educational',
  },
  {
    id: '3',
    title: 'Creator Journey / Milestone',
    idea: 'Reaching 10,000 newsletter subscribers after 12 months of consistent weekly writing and what I learned.',
    category: 'Personal Brand',
    recommendedTone: 'inspirational',
  },
  {
    id: '4',
    title: 'Industry Trend Hot Take',
    idea: 'Why traditional 9-to-5 office hours are disappearing for async work results, and why remote teams win.',
    category: 'Future of Work',
    recommendedTone: 'viral',
  },
  {
    id: '5',
    title: 'Customer Success Story',
    idea: 'How a local coffee shop expanded into 3 new cities by shifting to subscription bean deliveries.',
    category: 'Case Study',
    recommendedTone: 'witty',
  },
];
