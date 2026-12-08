
import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';

const app = express();
app.use(express.json());

function makeServer() {
  const s = new McpServer({
    name: 'claude-all-in-one-youtube',
    version: '2.0.0'
  });

  const lang = z.string().default('Hindi');

  // NEW: Complete YouTube Package
  s.tool(
    'youtube_complete_package',
    'Create a complete YouTube video package from one topic.',
    {
      topic: z.string(),
      channel_niche: z.string().optional(),
      video_length: z.string().default('8-10 minutes'),
      language: lang,
      audience: z.string().optional(),
      include_script: z.boolean().default(true)
    },
    async (a) => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Act as an expert YouTube strategist, SEO specialist and Hindi scriptwriter.',
            'Create a COMPLETE YouTube package using the given topic and audience.',
            '1. Give exactly 10 attractive, honest and clickable SEO-friendly video titles.',
            'Recommend the best title and explain why it is strongest.',
            '2. Write a detailed, keyword-aware YouTube description with a strong first two lines.',
            '3. Give exactly 20 relevant SEO keywords.',
            '4. Give exactly 15 relevant hashtags.',
            '5. Give a strong opening hook that grabs attention in the first 5-10 seconds.',
            '6. Give a structured video outline with sections and approximate timestamps.',
            '7. If include_script is true, write a complete natural, speakable script matching the requested video length.',
            '8. Include a natural introduction, detailed main content, examples, transitions, CTA and ending.',
            '9. Give 3 thumbnail concepts with short readable Hindi text.',
            '10. Recommend the strongest thumbnail and write a detailed image-generation prompt.',
            '11. Give exactly 3 related YouTube Shorts ideas with hooks and short scripts.',
            '12. Give a pinned comment suitable for the video.',
            '13. Give suggested video chapters with timestamps.',
            '14. Give a practical upload checklist.',
            '15. Keep everything relevant to the topic, niche, language and target audience.',
            '16. Do not repeat keywords unnecessarily or use irrelevant hashtags.',
            '17. Never invent facts, statistics, earnings, sources or performance guarantees.',
            '18. If information is uncertain, clearly say so instead of making it up.'
          ]
        }, null, 2)
      }]
    })
  );

  // Existing YouTube Content Package
  s.tool(
    'youtube_content_package',
    'Create a complete YouTube video package.',
    {
      topic: z.string(),
      channel_niche: z.string().optional(),
      video_length: z.string().default('8-10 minutes'),
      language: lang,
      audience: z.string().optional(),
      include_script: z.boolean().default(true)
    },
    async a => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Act as an experienced Hindi YouTube strategist.',
            'Give 10 honest clickable titles and explain the best one.',
            'Write a keyword-aware description, relevant tags and hashtags.',
            'Create a strong opening hook, structured outline, CTA and outro.',
            'If requested, write a complete speakable script for the target duration.',
            'Add thumbnail concepts, pinned comment, suggested chapters and upload checklist.',
            'Never invent facts, statistics, earnings or performance guarantees.'
          ]
        }, null, 2)
      }]
    })
  );

  // Thumbnail Brief
  s.tool(
    'youtube_thumbnail_brief',
    'Create YouTube thumbnail concepts and an image prompt.',
    {
      topic: z.string(),
      main_text: z.string().optional(),
      aspect_ratio: z.enum(['16:9', '9:16', '1:1']).default('16:9'),
      style: z.string().default('bold, high contrast, cinematic'),
      language: lang,
      must_include: z.array(z.string()).optional(),
      must_avoid: z.array(z.string()).optional()
    },
    async a => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Give 3 distinct thumbnail concepts.',
            'Recommend the strongest concept and write a detailed image-generation prompt.',
            'Keep exact on-image text short, correctly spelled and readable on mobile.',
            'Specify composition, subject placement, lighting, background and contrast.',
            'Respect aspect ratio and must-include/must-avoid constraints.'
          ]
        }, null, 2)
      }]
    })
  );

  // Shorts Package
  s.tool(
    'youtube_shorts_package',
    'Create a Shorts script and production plan.',
    {
      topic: z.string(),
      duration_seconds: z.number().int().min(15).max(180).default(45),
      language: lang,
      audience: z.string().optional(),
      call_to_action: z.string().optional()
    },
    async a => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Write for vertical 9:16 and fast retention.',
            'Start with a strong first-second hook.',
            'Provide a timed conversational script, on-screen captions and B-roll plan.',
            'Give 5 titles, description, hashtags and CTA.',
            'Fit the requested duration and avoid fabricated claims.'
          ]
        }, null, 2)
      }]
    })
  );

  // Video Ideas
  s.tool(
    'youtube_video_ideas',
    'Generate YouTube ideas for a channel niche.',
    {
      channel_niche: z.string(),
      audience: z.string().optional(),
      count: z.number().int().min(5).max(30).default(15),
      language: lang,
      content_style: z.string().optional()
    },
    async a => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Generate distinct video ideas with working title, viewer curiosity, format and rationale.',
            'Separate evergreen ideas from timely ideas.',
            'Do not claim live trend or search-volume research unless actually performed.'
          ]
        }, null, 2)
      }]
    })
  );

  // SEO Audit
  s.tool(
    'youtube_seo_audit',
    'Audit YouTube title, description and tags.',
    {
      title: z.string(),
      description: z.string().optional(),
      tags: z.array(z.string()).optional(),
      topic: z.string().optional(),
      language: lang
    },
    async a => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Score clarity, relevance, audience promise, keyword alignment and readability out of 10.',
            'Explain strengths and weaknesses.',
            'Suggest improved title, first two description lines and relevant tags.',
            'Do not claim access to YouTube ranking systems or analytics.'
          ]
        }, null, 2)
      }]
    })
  );

  // Publish Checklist
  s.tool(
    'youtube_publish_checklist',
    'Create a YouTube upload checklist.',
    {
      video_type: z.enum(['long-form', 'shorts', 'live']).default('long-form'),
      has_sponsorship: z.boolean().default(false),
      has_ai_or_synthetic_media: z.boolean().default(false),
      language: lang
    },
    async a => ({
      content: [{
        type: 'text',
        text: JSON.stringify({
          inputs: a,
          instructions: [
            'Group checklist into pre-upload, upload settings, final review and post-publish.',
            'Include accuracy, copyright, title-thumbnail consistency, captions and end screens where relevant.',
            'Remind about paid-promotion and synthetic-media disclosures when applicable.',
            'This is advisory; do not claim to publish or change channel settings.'
          ]
        }, null, 2)
      }]
    })
  );

  return s;
}

app.get('/', (_, r) => r.send('YouTube MCP server online. Endpoint: /mcp'));

app.get('/health', (_, r) =>
  r.json({ ok: true, service: 'claude-all-in-one-youtube' })
);

app.post('/mcp', async (req, res) => {
  const key = process.env.MCP_API_KEY;

  if (!key || req.get('authorization') !== `Bearer ${key}`) {
    return res.status(401).json({
      jsonrpc: '2.0',
      error: { code: -32001, message: 'Unauthorized' },
      id: req.body?.id ?? null
    });
  }

  const t = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  const s = makeServer();

  res.on('close', () => {
    t.close();
    s.close();
  });

  try {
    await s.connect(t);
    await t.handleRequest(req, res, req.body);
  } catch (e) {
    console.error(e);

    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal server error' },
        id: null
      });
    }
  }
});

app.get('/mcp', (_, r) => r.status(405).send('Use POST.'));

app.listen(
  Number(process.env.PORT || 10000),
  '0.0.0.0',
  () => console.log('MCP server listening')
);
