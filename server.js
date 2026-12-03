const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Автоматическая раздача визуального интерфейса приложения
app.use(express.static(__dirname));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ВНИМАНИЕ: Ваш рабочий токен бота уже прописан!
const BOT_TOKEN = '8740793502:AAGvzLx9FdNnmVlKHUNDP5IVooplXTM6Szc'; 
const DB_FILE = './project_db.json';

function readDB() {
  if (!fs.existsSync(DB_FILE)) return { users: {} };
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function verifyTelegramWebAppData(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('TMA ')) return res.status(401).json({ error: 'Unauthorized' });
  const rawInitData = Buffer.from(authHeader.substring(4), 'base64').toString();
  const urlParams = new URLSearchParams(rawInitData);
  const hash = urlParams.get('hash');
  urlParams.delete('hash');
  const dataCheckString = Array.from(urlParams.entries()).map(([key, val]) => `${key}=${val}`).sort().join('\n');
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const localHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
  if (localHash !== hash) return res.status(401).json({ error: 'Invalid data' });
  try {
    req.tgUser = JSON.parse(urlParams.get('user'));
    next();
  } catch (e) { res.status(400).json({ error: 'Bad request' }); }
}

app.post('/api/user/profile', verifyTelegramWebAppData, (req, res) => {
  const { id, first_name, username } = req.tgUser;
  let db = readDB();
  if (db.users[id]) {
    res.json({ tg_id: id, ...db.users[id] });
  } else {
    db.users[id] = { first_name, username, points: 0 };
    writeDB(db);
    res.json({ tg_id: id, ...db.users[id] });
  }
});

app.post('/api/user/add-points', verifyTelegramWebAppData, (req, res) => {
  const { id } = req.tgUser;
  const { amount } = req.body;
  let db = readDB();
  if (!db.users[id]) return res.status(404).json({ error: 'User not found' });
  db.users[id].points = (db.users[id].points || 0) + (amount || 1);
  writeDB(db);
  res.json({ success: true, points: db.users[id].points });
});

app.get('/api/rating', (req, res) => {
  let db = readDB();
  let rows = Object.entries(db.users).map(([id, u]) => ({ name: u.first_name, points: u.points }));
  rows.sort((a, b) => b.points - a.points);
  res.json(rows.slice(0, 10));
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Бэкенд успешно запущен на порту ${PORT}!`));
