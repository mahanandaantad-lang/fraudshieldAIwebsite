import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { analyzeMessageRuleBased } from './engine/messageAnalyzer.js';
import { analyzeUrlRuleBased } from './engine/urlAnalyzer.js';
import { analyzeCallRuleBased } from './engine/callAnalyzer.js';
import { isAiConfigured, tryAiAnalysis } from './engine/aiProvider.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(cors());
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ScamShield AI',
      aiConfigured: isAiConfigured(),
      privacyMode: 'stateless-no-storage',
    });
  });

  app.post('/api/analyze/message', async (req, res) => {
    const raw = req.body?.message;
    if (typeof raw !== 'string') {
      return res.status(400).json({ error: 'Please provide a text message to analyze.' });
    }
    const trimmed = raw.trim();
    if (trimmed.length < 10) {
      return res
        .status(400)
        .json({ error: 'Please paste at least 10 characters of the suspicious message.' });
    }
    if (trimmed.length > 5000) {
      return res.status(400).json({ error: 'Message exceeds the 5,000-character limit.' });
    }

    const ruleResult = analyzeMessageRuleBased(trimmed);
    const aiAttempt = await tryAiAnalysis({
      scanType: 'message',
      input: trimmed,
      ruleBaseline: ruleResult,
    });

    if (aiAttempt.result) {
      return res.json(aiAttempt.result);
    }

    return res.json({
      ...ruleResult,
      ...(aiAttempt.fallbackNotice ? { aiFallbackNotice: aiAttempt.fallbackNotice } : {}),
    });
  });

  app.post('/api/analyze/url', async (req, res) => {
    const raw = req.body?.url;
    if (typeof raw !== 'string') {
      return res.status(400).json({ error: 'Please provide a website URL to inspect.' });
    }
    const trimmed = raw.trim();
    if (trimmed.length < 4) {
      return res.status(400).json({ error: 'Please enter a valid website link (minimum 4 characters).' });
    }
    if (trimmed.length > 2048) {
      return res.status(400).json({ error: 'URL exceeds the 2,048-character limit.' });
    }
    if (/\s/.test(trimmed)) {
      return res.status(400).json({ error: 'Website URLs cannot contain spaces.' });
    }

    const ruleResult = analyzeUrlRuleBased(trimmed);
    const aiAttempt = await tryAiAnalysis({
      scanType: 'url',
      input: trimmed,
      ruleBaseline: ruleResult,
    });

    if (aiAttempt.result) {
      return res.json(aiAttempt.result);
    }

    return res.json({
      ...ruleResult,
      ...(aiAttempt.fallbackNotice ? { aiFallbackNotice: aiAttempt.fallbackNotice } : {}),
    });
  });

  app.post('/api/analyze/call', async (req, res) => {
    const raw = req.body?.description;
    if (typeof raw !== 'string') {
      return res.status(400).json({ error: 'Please describe what the caller said.' });
    }
    const trimmed = raw.trim();
    if (trimmed.length < 10) {
      return res
        .status(400)
        .json({ error: 'Please enter at least 10 characters describing the suspicious call.' });
    }
    if (trimmed.length > 5000) {
      return res.status(400).json({ error: 'Call description exceeds the 5,000-character limit.' });
    }

    const ruleResult = analyzeCallRuleBased(trimmed);
    const aiAttempt = await tryAiAnalysis({
      scanType: 'call',
      input: trimmed,
      ruleBaseline: ruleResult,
    });

    if (aiAttempt.result) {
      return res.json(aiAttempt.result);
    }

    return res.json({
      ...ruleResult,
      ...(aiAttempt.fallbackNotice ? { aiFallbackNotice: aiAttempt.fallbackNotice } : {}),
    });
  });

  // Handle malformed JSON payloads cleanly
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request payload.' });
    }
    return next(err);
  });

  // Serve built frontend in production or when dist/ is present
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  const port = Number(process.env.PORT) || 3001;
  const app = createApp();
  app.listen(port, () => {
    console.log(`ScamShield AI server listening on http://localhost:${port}`);
    console.log(`AI Provider configured: ${isAiConfigured() ? 'Yes' : 'No (using rule-based detection engine)'}`);
  });
}
