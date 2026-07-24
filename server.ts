import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Helper function to generate fallback image data URL if API call fails or no key
function createFallbackImage(platform: string, topic: string, aspectRatio: string): string {
  const width = aspectRatio === '16:9' ? 1200 : aspectRatio === '9:16' ? 720 : 1080;
  const height = aspectRatio === '16:9' ? 675 : aspectRatio === '9:16' ? 1280 : 1080;
  
  // Platform color gradients
  const colors: Record<string, [string, string]> = {
    linkedin: ['#0A66C2', '#004182'],
    twitter: ['#1DA1F2', '#0C72B6'],
    instagram: ['#833AB4', '#F56040'],
    threads: ['#262626', '#000000'],
    facebook: ['#1877F2', '#0052CC'],
  };
  const [c1, c2] = colors[platform.toLowerCase()] || ['#4F46E5', '#7C3AED'];
  const cleanTitle = topic.slice(0, 45).replace(/"/g, '&quot;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)" />
    <circle cx="${width * 0.85}" cy="${height * 0.2}" r="${width * 0.25}" fill="#ffffff" opacity="0.08" />
    <circle cx="${width * 0.15}" cy="${height * 0.8}" r="${width * 0.35}" fill="#ffffff" opacity="0.05" />
    <g transform="translate(${width * 0.1}, ${height * 0.35})">
      <rect x="-20" y="-30" width="${width * 0.8}" height="${height * 0.35}" rx="16" fill="#ffffff" opacity="0.12"/>
      <text x="0" y="20" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="${Math.round(width * 0.04)}" font-weight="800" letter-spacing="-0.5px">${platform.toUpperCase()} CONTENT</text>
      <text x="0" y="${Math.round(width * 0.07)}" fill="#F3F4F6" font-family="system-ui, -apple-system, sans-serif" font-size="${Math.round(width * 0.028)}" font-weight="500">${cleanTitle}...</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// API Route: Generate Posts for platforms
app.post('/api/generate-posts', async (req, res) => {
  try {
    const { idea, tone, customTone, targetAudience, knowledgeContext, uploadedImageUrl, platforms, imageStyle, imageSize } = req.body;

    if (!idea || typeof idea !== 'string') {
      return res.status(400).json({ error: 'Please provide a valid content idea.' });
    }

    const selectedTone = tone === 'custom' ? customTone || 'custom' : tone;
    const requestedPlatforms = Array.isArray(platforms) && platforms.length > 0 ? platforms : ['linkedin', 'twitter', 'instagram'];

    if (!ai) {
      // Fallback response if GEMINI_API_KEY is not configured
      const mockPosts: Record<string, any> = {};
      for (const p of requestedPlatforms) {
        const defaultAspect = p === 'linkedin' ? '16:9' : p === 'twitter' ? '16:9' : '1:1';
        mockPosts[p] = {
          platform: p,
          title: `${p.toUpperCase()} Post: ${idea.slice(0, 30)}`,
          content: p === 'linkedin' 
            ? `🚀 ${idea}\n\nKey Insights:\n• Insight 1: Strategic value and growth\n• Insight 2: Actionable step for leaders\n• Insight 3: Long-term impact\n\nHow is your organization approaching this? Let's discuss in the comments!`
            : p === 'twitter'
            ? `⚡ ${idea}\n\nHere are 3 key takeaways you need to know today 🧵👇`
            : `✨ ${idea}\n\nTransforming ideas into high-impact content! Swipe to see the breakdown. 📸\n\nDrop a ❤️ if you agree!`,
          tweets: p === 'twitter' ? [
            `1/ ⚡ ${idea}`,
            `2/ Takeaway 1: Focus on quality over volume. Strategy wins every time.`,
            `3/ Takeaway 2: Engagement is built on authenticity and strong hooks.`
          ] : undefined,
          hashtags: ['#ContentStrategy', '#Marketing', `#${p.charAt(0).toUpperCase() + p.slice(1)}Tips`, '#Growth'],
          callToAction: 'Comment your thoughts below!',
          imagePrompt: `A vibrant visual illustration representing ${idea}, ${imageStyle || 'modern photorealistic'}, high contrast`,
          imageUrl: uploadedImageUrl || createFallbackImage(p, idea, defaultAspect),
          customUploadedImageUrl: uploadedImageUrl || undefined,
          aspectRatio: defaultAspect,
          imageSize: imageSize || '1K',
          characterCount: 320,
          suggestedBestTime: 'Tuesday at 9:00 AM EST',
        };
      }
      return res.json({ posts: mockPosts });
    }

    // Prepare Gemini prompt
    let systemPrompt = `You are an expert social media strategist and world-class copywriter.
Generate tailored social media posts for the following idea across requested platforms.
Tone requested: ${selectedTone}
Target audience: ${targetAudience || 'General professional / tech & creator audience'}

Platform Guidelines:
1. LinkedIn:
   - Style: Thought leadership, long-form storytelling, crisp bullet points, professional formatting.
   - Include 3-5 relevant industry hashtags and a compelling discussion-starting Call To Action (CTA).
   - Optimal Aspect Ratio: "16:9" or "1:1".
2. Twitter / X:
   - Style: Punchy, high-hook opening line, concise, strong rhythm.
   - Include both a single tweet string AND a thread array (3-4 tweets numbered 1/, 2/, 3/).
   - Keep tweets under 280 characters each.
   - Optimal Aspect Ratio: "16:9" or "1:1".
3. Instagram:
   - Style: Engaging caption with rich emojis, aesthetic line breaks, visual storytelling tone.
   - Include a dedicated hashtag block (6-10 hashtags).
   - Optimal Aspect Ratio: "1:1" or "9:16" or "4:5" (use "1:1" or "9:16" for image generation config).
4. Threads:
   - Style: Conversational, casual, short-form dialogue, natural tone under 500 characters.
   - Optimal Aspect Ratio: "1:1".
5. Facebook:
   - Style: Community-oriented story, engaging question to trigger discussion.
   - Optimal Aspect Ratio: "16:9".

For each requested platform, output an imagePrompt that describes an eye-catching, tailored visual matching the post concept and the image style (${imageStyle || 'photorealistic'}).`;

    if (knowledgeContext && typeof knowledgeContext === 'string' && knowledgeContext.trim()) {
      systemPrompt += `\n\n[NOTEBOOKLM / KNOWLEDGE BASE SOURCE CONTEXT]:\nUse facts, quotes, data points, and context from the following research snippet to enrich post copy and ensure deep factual accuracy:\n"""\n${knowledgeContext.trim()}\n"""`;
    }

    if (uploadedImageUrl) {
      systemPrompt += `\n\n[CUSTOM USER IMAGE ASSET ATTACHED]:\nNote that the user attached a custom image asset/logo. Tailor image prompts to complement this brand asset or describe how to visually highlight this user upload.`;
    }

    // Define JSON Response Schema
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        posts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              platform: { type: Type.STRING, description: 'Platform identifier, e.g. linkedin, twitter, instagram, threads, facebook' },
              title: { type: Type.STRING, description: 'Short summary title of the post' },
              content: { type: Type.STRING, description: 'Main text caption / body for the post' },
              tweets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Optional array of tweets for a Twitter thread format',
              },
              hashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Array of relevant hashtags with leading #',
              },
              callToAction: { type: Type.STRING, description: 'Specific call-to-action' },
              imagePrompt: { type: Type.STRING, description: 'Detailed prompt to generate a platform-specific image' },
              aspectRatio: { type: Type.STRING, description: 'Recommended aspect ratio: 1:1, 16:9, 9:16, 4:3, 3:4, 2:3, 3:2, 21:9' },
              suggestedBestTime: { type: Type.STRING, description: 'Best time to post on this platform, e.g. Tuesday at 9:00 AM' },
            },
            required: ['platform', 'content', 'hashtags', 'callToAction', 'imagePrompt', 'aspectRatio', 'suggestedBestTime'],
          },
        },
      },
      required: ['posts'],
    };

    const textModel = 'gemini-3.6-flash';

    const response = await ai.models.generateContent({
      model: textModel,
      contents: `Idea: "${idea}"\nPlatforms requested: ${requestedPlatforms.join(', ')}`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    const responseText = response.text || '{}';
    let parsed: { posts?: any[] } = {};
    try {
      parsed = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse JSON response from Gemini:', responseText);
    }

    const postsArray = parsed.posts || [];
    const postsMap: Record<string, any> = {};

    // Transform array into platform map and kick off sequential/resilient image generation
    for (const pItem of postsArray) {
      const pId = (pItem.platform || '').toLowerCase();
      const defaultAspect = pId === 'linkedin' || pId === 'facebook' ? '16:9' : pId === 'instagram' ? '1:1' : '16:9';
      const aspectRatio = pItem.aspectRatio || defaultAspect;

      let imageUrl: string | null = null;
      let imageError: string | undefined = undefined;

      // Use uploaded image if available
      if (uploadedImageUrl) {
        imageUrl = uploadedImageUrl;
      } else if (ai) {
        // Generate Image with Gemini image model
        try {
          const imagePrompt = `${pItem.imagePrompt}, ${imageStyle || 'photorealistic'}, professional studio lighting, hyper detailed, high quality`;
          const imgModel = 'gemini-3.1-flash-image';

          const imgResponse = await ai.models.generateContent({
            model: imgModel,
            contents: {
              parts: [{ text: imagePrompt }],
            },
            config: {
              imageConfig: {
                aspectRatio: (['1:1', '16:9', '9:16', '4:3', '3:4', '2:3', '3:2', '21:9'].includes(aspectRatio) ? aspectRatio : '1:1') as any,
                imageSize: (['512px', '1K', '2K', '4K'].includes(imageSize) ? imageSize : '1K') as any,
              },
            },
          });

          if (imgResponse.candidates?.[0]?.content?.parts) {
            for (const part of imgResponse.candidates[0].content.parts) {
              if (part.inlineData?.data) {
                const mime = part.inlineData.mimeType || 'image/png';
                imageUrl = `data:${mime};base64,${part.inlineData.data}`;
                break;
              }
            }
          }
        } catch (err: any) {
          const isQuota = err?.status === 429 || err?.message?.includes('quota') || err?.message?.includes('RESOURCE_EXHAUSTED');
          imageError = isQuota
            ? 'Gemini Image Quota reached for this tier. Rendered dynamic SVG brand graphic.'
            : (err?.message || 'Image generation unavailable');
          imageUrl = createFallbackImage(pId, idea, aspectRatio);
        }
      } else {
        imageUrl = createFallbackImage(pId, idea, aspectRatio);
      }

      postsMap[pId] = {
        platform: pId,
        title: pItem.title || `${pId} Post`,
        content: pItem.content || '',
        tweets: pItem.tweets,
        hashtags: pItem.hashtags || [],
        callToAction: pItem.callToAction || '',
        imagePrompt: pItem.imagePrompt || `Visual for ${idea}`,
        imageUrl: imageUrl || createFallbackImage(pId, idea, aspectRatio),
        customUploadedImageUrl: uploadedImageUrl || undefined,
        imageError,
        aspectRatio: aspectRatio,
        imageSize: imageSize || '1K',
        characterCount: (pItem.content || '').length,
        suggestedBestTime: pItem.suggestedBestTime || 'Optimal engagement hours',
      };
    }

    res.json({ posts: postsMap });
  } catch (error: any) {
    console.error('Error generating posts:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate posts.' });
  }
});

// API Route: Generate or Regenerate Image specifically for a platform
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, platform, aspectRatio, imageSize, style } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Image prompt is required' });
    }

    const targetPlatform = platform || 'instagram';
    const targetAspect = aspectRatio || (targetPlatform === 'instagram' ? '1:1' : '16:9');
    const targetSize = imageSize || '1K';

    if (!ai) {
      return res.json({ imageUrl: createFallbackImage(targetPlatform, prompt, targetAspect) });
    }

    const fullPrompt = `${prompt}, ${style || 'photorealistic'}, high quality, social media banner background`;
    const imgModel = 'gemini-3.1-flash-image';

    const imgResponse = await ai.models.generateContent({
      model: imgModel,
      contents: {
        parts: [{ text: fullPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: (['1:1', '16:9', '9:16', '4:3', '3:4', '2:3', '3:2', '21:9'].includes(targetAspect) ? targetAspect : '1:1') as any,
          imageSize: (['512px', '1K', '2K', '4K'].includes(targetSize) ? targetSize : '1K') as any,
        },
      },
    });

    let imageUrl: string | null = null;
    if (imgResponse.candidates?.[0]?.content?.parts) {
      for (const part of imgResponse.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      imageUrl = createFallbackImage(targetPlatform, prompt, targetAspect);
    }

    res.json({ imageUrl });
  } catch (error: any) {
    const isQuota = error?.status === 429 || error?.message?.includes('quota') || error?.message?.includes('RESOURCE_EXHAUSTED');
    const userError = isQuota
      ? 'AI Image Rate Limit / Quota reached. Rendered dynamic SVG brand graphic.'
      : (error?.message || 'Image generation error');
    const fallback = createFallbackImage(req.body.platform || 'social', req.body.prompt || 'Graphic', req.body.aspectRatio || '1:1');
    res.json({ imageUrl: fallback, error: userError });
  }
});

// API Route: Refine a post (Make punchier, fix grammar, expand, etc.)
app.post('/api/refine-post', async (req, res) => {
  try {
    const { platform, content, action, customInstruction, tone } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Current content is required' });
    }

    if (!ai) {
      return res.json({
        content: `[Refined ${action}] ${content}`,
      });
    }

    let instruction = `Refine this post for ${platform}. Maintain the tone (${tone || 'professional'}).`;
    if (action === 'punchier') instruction += ' Make it punchier, higher impact with a captivating hook.';
    else if (action === 'expand') instruction += ' Expand with more detailed value, key takeaways, and structured bullet points.';
    else if (action === 'shorten') instruction += ' Shorten it significantly while keeping the core message and CTA.';
    else if (action === 'add-hashtags') instruction += ' Add 5-8 highly relevant trending hashtags at the end.';
    else if (action === 'add-emojis') instruction += ' Enhance visual formatting with expressive, tasteful emojis.';
    else if (action === 'fix-grammar') instruction += ' Fix grammar, punctuation, readability, and sentence flow.';
    else if (customInstruction) instruction += ` Custom instructions: ${customInstruction}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Original Post for ${platform}:\n"${content}"\n\nInstruction: ${instruction}\n\nReturn ONLY the revised post text ready to copy-paste.`,
    });

    const refinedText = (response.text || content).trim();
    res.json({ content: refinedText });
  } catch (error: any) {
    console.error('Refine post error:', error);
    res.status(500).json({ error: error?.message || 'Failed to refine post.' });
  }
});

// API Route: Suggest content ideas
app.post('/api/suggest-ideas', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!ai) {
      return res.json({
        ideas: [
          { id: '1', title: '5 Unexpected Lessons', idea: `5 lessons learned while scaling ${topic || 'our project'} this year.`, recommendedTone: 'educational' },
          { id: '2', title: 'Myth vs Reality', idea: `The biggest myth about ${topic || 'our industry'} and what actually works.`, recommendedTone: 'viral' },
          { id: '3', title: 'Step-by-Step Blueprint', idea: `A 3-step checklist to master ${topic || 'this strategy'} in 2026.`, recommendedTone: 'professional' },
        ],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Generate 5 viral and engaging social media content ideas about: "${topic || 'modern technology & productivity'}".`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  idea: { type: Type.STRING },
                  recommendedTone: { type: Type.STRING },
                },
                required: ['id', 'title', 'idea', 'recommendedTone'],
              },
            },
          },
          required: ['ideas'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{"ideas":[]}');
    res.json({ ideas: parsed.ideas || [] });
  } catch (error: any) {
    console.error('Suggest ideas error:', error);
    res.status(500).json({ error: error?.message || 'Failed to suggest ideas.' });
  }
});

// Global Express Error Handler Middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Express request error handler:', err);
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({ error: 'The attached image or text payload is too large. Please try a smaller image or file.' });
  }
  res.status(err.status || 500).json({ error: err.message || 'An internal server error occurred.' });
});

// Vite & Static file handling
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
