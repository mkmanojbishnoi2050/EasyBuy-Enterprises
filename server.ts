import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MEDUSA_BASE = 'https://med.barg.in';
const DEFAULT_PUBLISHABLE_KEY =
  'pk_c5a9f95143ab5a9a320e6c3d8016d47781d2f9c60ec582b54bc39d914c150613';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '12mb' }));

  // Same-origin proxy for Medusa Store API to avoid cross-origin CORS restrictions
  app.all('/api/medusa/*', async (req: Request, res: Response) => {
    try {
      const targetPath = req.originalUrl.replace(/^\/api\/medusa/, '') || '/';
      const targetUrl = `${MEDUSA_BASE}${targetPath}`;

      const publishableKey =
        req.header('x-publishable-api-key') || DEFAULT_PUBLISHABLE_KEY;

      const headers: Record<string, string> = {
        'x-publishable-api-key': publishableKey,
      };

      const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
      if (hasBody && req.body && Object.keys(req.body).length > 0) {
        headers['Content-Type'] = 'application/json';
      }

      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers,
        body:
          hasBody && req.body && Object.keys(req.body).length > 0
            ? JSON.stringify(req.body)
            : undefined,
      });

      const contentType = upstream.headers.get('content-type') || 'application/json';
      const bodyText = await upstream.text();
      res.status(upstream.status).set('Content-Type', contentType).send(bodyText);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Medusa proxy error';
      res.status(502).json({ message });
    }
  });

  // Server-side Gemini Vision AI Face & Skin Analysis
  app.post('/api/skin-scan', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to enable AI Face Scan.',
        });
        return;
      }

      const { imageBase64, mimeType, catalog } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        catalog?: Array<{
          id: string;
          name: string;
          category?: string;
          price?: number;
          subtitle?: string;
        }>;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Please capture or upload a clear face photo first.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const catalogList = Array.isArray(catalog) ? catalog.slice(0, 30) : [];
      const catalogText = catalogList
        .map(
          (p) =>
            `- id: "${p.id}", name: "${p.name}", category: "${p.category || 'skincare'}", price: ₹${p.price || 499}`
        )
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              text:
                `Analyze this face photo for cosmetic skincare & beauty routine guidance only (not medical diagnosis).\n` +
                `Evaluate visible hydration, surface shine/oiliness, tone evenness/tanning, pore appearance, and barrier radiance.\n` +
                `Pick the best 3 matching products STRICTLY from this LUMEA catalog list (use exact id and name):\n${catalogText}`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are LUMEA Cosmetic Skin Analyst. Provide friendly, accurate, non-medical cosmetic skincare observations tailored to Indian weather and match 3 relevant products from the provided catalog.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceDetected: {
                type: Type.BOOLEAN,
                description: 'True if a human face is clearly visible in the image.',
              },
              overallScore: {
                type: Type.INTEGER,
                description: 'Cosmetic skin glow score from 65 to 96.',
              },
              profileKey: {
                type: Type.STRING,
                description: 'One of: combo, oily, dry, tan',
              },
              skinType: {
                type: Type.STRING,
                description: 'Short label like Combination · Mild T-Zone Shine',
              },
              summary: {
                type: Type.STRING,
                description: 'Two short friendly cosmetic observation sentences.',
              },
              routineTip: {
                type: Type.STRING,
                description: 'One concise AM/PM layering recommendation.',
              },
              concerns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 short cosmetic skin observations.',
              },
              metrics: {
                type: Type.OBJECT,
                properties: {
                  hydration: { type: Type.INTEGER },
                  clarity: { type: Type.INTEGER },
                  barrier: { type: Type.INTEGER },
                  radiance: { type: Type.INTEGER },
                },
              },
              recommendedProducts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING },
                    name: { type: Type.STRING },
                    matchPercent: { type: Type.INTEGER },
                    reason: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to complete AI skin scan right now.';
      console.error('AI skin scan error:', error);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`LUMEA server running on http://0.0.0.0:${port}`);
  });
}

startServer();
