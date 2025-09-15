/* api-server/src/routes/message.js */
const express = require('express');
const router = express.Router();
const { fetchCandidates } = require('../lib/embeddingsClient');
const { saveMessage } = require('../lib/sessionStore');
const fetch = require('node-fetch');
const GEMINI_URL = process.env.GEMINI_API_URL;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

router.post('/', async (req, res) => {
  try {
    const { sessionId, text } = req.body;
    if (!sessionId || !text) return res.status(400).json({ error: 'sessionId and text required' });
    await saveMessage(sessionId, 'user', text);
    const candidates = await fetchCandidates(text, 5);
    // Build prompt
    const context = candidates.map((c, i) => `[[${i+1}]] ${c.text}`).join('\n---\n');
    const prompt = `You are a news assistant. Use the context passages below to answer the user's question.\n\nContext:\n${context}\n\nQuestion:\n${text}\n\nAnswer concisely and mention passage numbers when useful.`;
    let llmResp = { text: 'Mocked response - set GEMINI_API_KEY to enable real responses' };
    if (GEMINI_KEY && GEMINI_URL) {
      const body = { prompt };
      const r = await fetch(GEMINI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GEMINI_KEY}` }, body: JSON.stringify(body) });
      const j = await r.json();
      // This parsing may need adjustment per Gemini API schema
      llmResp = { text: j.output?.[0]?.content || j?.candidates?.[0]?.content || JSON.stringify(j) };
    }
    await saveMessage(sessionId, 'assistant', llmResp.text);
    res.json({ reply: llmResp.text, sources: candidates.map(c => ({ id: c.id, article: c.article })) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal', detail: err.message });
  }
});

module.exports = router;
