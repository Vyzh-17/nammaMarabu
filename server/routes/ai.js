const express = require('express');
const multer = require('multer');
const os = require('os');
const path = require('path');
const fs = require('fs');
const {
  SUPPORTED_LANGUAGES,
  detectLanguage,
  translateText,
  suggestCategoryAndTags,
} = require('../services/aiService');

const router = express.Router();

const uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'uploads')
  : path.join(__dirname, '..', 'uploads');
try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
} catch {
  // Read-only filesystem guard
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname || '.png').toLowerCase() || '.png';
    cb(null, `craft-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  },
});

router.get('/languages', (_req, res) => {
  res.json({ languages: SUPPORTED_LANGUAGES });
});

router.post('/detect', (req, res) => {
  const { text = '' } = req.body;
  res.json({
    detection: detectLanguage(text),
    classification: suggestCategoryAndTags(text),
  });
});

router.post('/translate', async (req, res) => {
  try {
    const { text = '', targetLanguage = 'en', sourceLanguage = 'auto' } = req.body;
    const result = await translateText(text, targetLanguage, sourceLanguage);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Translation failed.' });
  }
});

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded.' });
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
