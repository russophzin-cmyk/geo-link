const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static('public'));

const LOG_FILE = path.join(__dirname, 'captures.jsonl');

app.post('/api/loc', (req, res) => {
  const { lat, lng, acc, ua, ts } = req.body;
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  const record = {
    timestamp: ts || new Date().toISOString(),
    ip,
    lat,
    lng,
    accuracy: acc,
    userAgent: ua,
    referer: req.headers.referer || null
  };

  fs.appendFileSync(LOG_FILE, JSON.stringify(record) + '\n');
  console.log('[CAPTURED]', record);
  res.json({ ok: true });
});

app.get('/api/captures', (req, res) => {
  const token = req.query.token;
  if (token !== 'TROCA_ESSE_TOKEN') return res.status(403).send('forbidden');
  if (!fs.existsSync(LOG_FILE)) return res.json([]);
  const lines = fs.readFileSync(LOG_FILE, 'utf8').trim().split('\n').filter(Boolean);
  res.json(lines.map(l => JSON.parse(l)));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Rodando em http://localhost:${PORT}`));