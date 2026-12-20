import 'dotenv/config';
import express from 'express';
import { ensureSeeded } from './db/seed.ts';
import { uploadBufferToStorage } from './lib/storage.ts';
import { requireAuth, requireRole } from './middleware/auth.ts';
import adminRoutes from './routes/admin.ts';
import authRoutes from './routes/auth.ts';
import classRoutes from './routes/classes.ts';
import examRoutes from './routes/exams.ts';
import questionRoutes from './routes/questions.ts';
import aiQuestionRoutes from './routes/aiQuestions.ts';
import practiceRoutes from './routes/practice.ts';
import shareExamRoutes from './routes/shareExam.ts';
import proctoringAndVariantsRoutes from './routes/proctoringAndVariants.ts';
import essayRoutes from './routes/essay.ts';
import libraryRoutes from './routes/library.ts';
import coursesRoutes from './routes/courses.ts';
import parentRoutes from './routes/parent.ts';
import organizationRoutes from './routes/organization.ts';
import adaptiveRoutes from './routes/adaptive.ts';
import qualityAndCollabRoutes from './routes/qualityAndCollab.ts';
import platformFeaturesRoutes from './routes/platformFeatures.ts';

export const app = express();

app.use(express.json({ limit: '15mb' }));

// Lazy seed on first API call (no eager startup pool probes)
app.use('/api', async (_req, _res, next) => {
  await ensureSeeded();
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Ảnh giáo viên tải lên (vd. câu hỏi dạng ảnh/hotspot) -> lưu Firebase Storage,
// không ghi đĩa cục bộ (Vercel/Cloud Run có thể xoá file cục bộ bất kỳ lúc nào
// giữa các lần gọi hàm, nên không dùng filesystem làm nơi lưu lâu dài được).
app.post('/api/uploads/image', requireAuth, requireRole('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ PNG, JPG, WEBP, GIF.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Dung lượng ảnh tối đa 2MB.' });
      return;
    }

    const url = await uploadBufferToStorage(buffer, 'question-images', ext);
    res.status(201).json({ url });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Không thể tải ảnh lên.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', aiQuestionRoutes);
app.use('/api', questionRoutes);
app.use('/api', classRoutes);
app.use('/api', practiceRoutes);
app.use('/api', shareExamRoutes);
app.use('/api', proctoringAndVariantsRoutes);
app.use('/api', essayRoutes);
app.use('/api', libraryRoutes);
app.use('/api', coursesRoutes);
app.use('/api', parentRoutes);
app.use('/api', organizationRoutes);
app.use('/api', adaptiveRoutes);
app.use('/api', qualityAndCollabRoutes);
app.use('/api', platformFeaturesRoutes);
app.use('/api', examRoutes);
app.use('/api', adminRoutes);

export default app;
