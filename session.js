/* api-server/src/routes/session.js */
const express = require('express');
const shortid = require('shortid');
const router = express.Router();
const { getHistory, clearSession } = require('../lib/sessionStore');

router.post('/new', async (req, res) => {
  const sid = shortid.generate();
  res.json({ sessionId: sid });
});

router.get('/history/:sid', async (req, res) => {
  const sid = req.params.sid;
  const hist = await getHistory(sid);
  res.json({ history: hist });
});

router.post('/reset/:sid', async (req, res) => {
  const sid = req.params.sid;
  await clearSession(sid);
  res.json({ ok: true });
});

module.exports = router;
