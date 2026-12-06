import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      hasGeminiKey: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ocr', async (req, res) => {
    try {
      const { imageBase64, mimeType, docType, beneficiary } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        docType?: string;
        beneficiary?: string;
      };

      if (!imageBase64 || !mimeType) {
        res.status(400).json({ error: 'يرجى إرفاق صورة أو ملف PDF صالح للمسح.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'مفتاح GEMINI_API_KEY غير متوفر على الخادم. يرجى إعداده في لوحة الأسرار أو تعديل الحقول يدوياً.',
        });
        return;
      }

      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

      const promptText = `أنت مساعد طبي ذكي متخصص في استخراج البيانات من المستندات الطبية باللغتين العربية والإنجليزية.
نوع المستند المطلوب: ${docType === 'report' ? 'تقرير طبي / زيارة عيادة' : 'تحليل طبي مخبري'}.
المستفيد: ${beneficiary || 'الطفل'}.
استخرج البيانات بدقة باللغة العربية في الحقول التالية:
- title: اسم التحليل أو عنوان الزيارة
- date: التاريخ بصيغة YYYY-MM-DD (إن لم يتوفر، استخدم تاريخ اليوم 2025-05-14)
- doctor: اسم الطبيب أو المختبر
- result: ملخص النتيجة أو التشخيص الطبي
- prescription: الوصفة الطبية أو التوصيات
- status: قيمة واحدة فقط من ("normal" | "followup" | "urgent")
- confidence: نسبة الثقة في القراءة من 1 إلى 100`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            { text: promptText },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              date: { type: Type.STRING },
              doctor: { type: Type.STRING },
              result: { type: Type.STRING },
              prescription: { type: Type.STRING },
              status: { type: Type.STRING },
              confidence: { type: Type.INTEGER },
            },
            required: ['title', 'date', 'doctor', 'result', 'prescription', 'status', 'confidence'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'تعذر تحليل المستند الطبي.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/growth-stages', async (req, res) => {
    try {
      const { childName, ageMonths, weightKg, heightCm, headCm } = req.body as {
        childName?: string;
        ageMonths?: number;
        weightKg?: number;
        heightCm?: number;
        headCm?: number;
      };

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'مفتاح GEMINI_API_KEY غير متوفر على الخادم. يرجى إعداده في لوحة الأسرار.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `أنت طبيب أطفال استشاري. قدّم 3 مراحل نمو متوقعة وتوصية تغذية موجزة باللغة العربية للطفل "${childName || 'آدم'}" بعمر ${ageMonths ?? 8} أشهر، الوزن ${weightKg ?? 8.6} كجم، الطول ${heightCm ?? 71.2} سم، محيط الرأس ${headCm ?? 44.5} سم.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    tip: { type: Type.STRING },
                  },
                  required: ['title', 'category', 'tip'],
                },
              },
            },
            required: ['summary', 'milestones'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'تعذر توليد مراحل النمو.';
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
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
