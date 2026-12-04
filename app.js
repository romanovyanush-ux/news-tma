const CHANNEL_URL = "https://t.me"; 
const newsData = {
  interesting: [
    { id: 1, title: "В космосе нашли воду", desc: "Учёные обнаружили следы воды на далёкой экзопланете. Это открытие может изменить наше понимание о жизни во Вселенной.", time: "Сегодня, 14:30", img: "https://unsplash.com", source: "Наука" },
    { id: 2, title: "Кот стал мэром города", desc: "В маленьком городке выбрали кота на должность мэра. Жители уверены, что он справится лучше предыдущего.", time: "Сегодня, 12:15", img: "https://unsplash.com", source: "Курьёз" },
    { id: 3, title: "Новый вид животных", desc: "В джунглях нашли неизвестное науке существо. Учёные сейчас изучают его ДНК.", time: "Вчера, 18:00", img: "https://unsplash.com", source: "Природа" }
  ],
  important: [
    { id: 4, title: "Встреча мировых лидеров", desc: "Обсуждаются вопросы климата и экономики. Саммит продлится три дня, ожидаются важные решения.", time: "Сегодня, 09:00", img: "https://unsplash.com", source: "Политика" },
    { id: 5, title: "Крупное открытие в медицине", desc: "Разработана новая вакцина от вируса. Клинические испытания показали эффективность 95%.", time: "Вчера, 20:00", img: "https://unsplash.com", source: "Медицина" },
    { id: 6, title: "Изменения в законах", desc: "Вступают в силу новые правила для бизнеса. Предприниматели должны подготовиться заранее.", time: "Вчера, 15:30", img: "https://unsplash.com", source: "Экономика" }
  ],
  other: [
    { id: 7, title: "Спортивные новости", desc: "Прошёл финал чемпионата мира по футболу. Матч закончился со счётом 3:2 в пользу сборной Аргентины.", time: "Сегодня, 10:00", img: "https://unsplash.com", source: "Спорт" },
    { id: 8, title: "Новый фильм", desc: "Премьера блокбастера собрала рекордную кассу. Зрители отмечают отличные спецэффекты.", time: "Вчера, 22:00", img: "https://unsplash.com", source: "Кино" },
    { id: 9, title: "Технологии", desc: "Вышло обновление популярного мессенджера. Добавлены новые функции для работы с файлами.", time: "Вчера, 11:00", img: "https://unsplash.com", source: "IT" }
  ]
};

let currentCategory = 'interesting';
let savedIds = JSON.parse(localStorage.getItem('savedNews') || '[]');
let reactions = JSON.parse(localStorage.getItem('reactions') || '{}'); 
let votes = JSON.parse(localStorage.getItem('votes') || '{}');
let isDarkTheme = localStorage.getItem('theme') === 'dark';
let currentColor = localStorage.getItem('accentColor') || '#2481cc';
let currentFontSize = parseInt(localStorage.getItem('fontSize')) || 14;
let myPoints = parseInt(localStorage.getItem('myPoints')) || 0;
let bot1 = 15, bot2 = 10, bot3 = 5;

if (isDarkTheme) { document.body.classList.add('dark-theme'); document.getElementById('themeBtn').textContent = '☀️'; }
document.documentElement.style.setProperty('--accent-color', currentColor);
document.documentElement.style.setProperty('--base-font-size', currentFontSize + 'px');

document.getElementById('channelBtnTop').onclick = () => window.Telegram?.WebApp ? window.Telegram.WebApp.openTelegramLink(CHANNEL_URL) : window.open(CHANNEL_URL, '_blank');
document.getElementById('channelBtnBottom').onclick = () => window.Telegram?.WebApp ? window.Telegram.WebApp.openTelegramLink(CHANNEL_URL) : window.open(CHANNEL_URL, '_blank');

function addPoints(amount) { myPoints += amount; localStorage.setItem('myPoints', myPoints); checkWinner(); }
function checkWinner() {
  let maxBot = Math.max(bot1, bot2, bot3);
  if (myPoints > maxBot) {
    document.getElementById('avatarWrapper').classList.add('winner');
    document.getElementById('userStatus').textContent = "👑 Легенда новостей";
  } else {
    let status = "固定 Новичок";
    if (myPoints > 20) status = "🥈 Читатель";
    if (myPoints > 50) status = "🥇 Эксперт";
    document.getElementById('userStatus').textContent = status;
  }
}
function toggleTheme() { isDarkTheme = !isDarkTheme; document.body.classList.toggle('dark-theme', isDarkTheme); document.getElementById('themeBtn').textContent = isDarkTheme ? '☀️' : '🌙'; localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light'); }
function setColor(color, el) { currentColor = color; document.documentElement.style.setProperty('--accent-color', color); localStorage.setItem('accentColor', color); document.querySelectorAll('.color-dot').forEach(dot => dot.classList.remove('active')); el.classList.add('active'); }
function setFontSize(size, el) { currentFontSize = size; document.documentElement.style.setProperty('--base-font-size', size + 'px'); localStorage.setItem('fontSize', size); document.querySelectorAll('.font-btn').forEach(btn => btn.classList.remove('active')); el.classList.add('active'); }
function toggleSettings() { document.getElementById('settingsPanel').classList.toggle('active'); }
function setCategory(cat) { currentCategory = cat; document.querySelectorAll('.tab').forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-cat') === cat)); renderNews(); }
function toggleSave(id) { if (savedIds.includes(id)) { savedIds = savedIds.filter(x => x !== id); } else { savedIds.push(id); addPoints(2); } localStorage.setItem('savedNews', JSON.stringify(savedIds)); renderNews(); }
function toggleReadMore(id) { const desc = document.getElementById(`desc-${id}`); const btn = document.getElementById(`btn-${id}`); if (desc.classList.contains('expanded')) { desc.classList.remove('expanded'); btn.textContent = 'Читать далее...'; } else { desc.classList.add('expanded'); btn.textContent = 'Скрыть'; addPoints(1); } }
function setReaction(id, emoji) { if (!reactions[id]) reactions[id] = {}; reactions[id][emoji] = (reactions[id][emoji] || 0) + 1; localStorage.setItem('reactions', JSON.stringify(reactions)); addPoints(1); renderNews(); }
function vote(id, type) { votes[id] = type; localStorage.setItem('votes', JSON.stringify(votes)); addPoints(1); renderNews(); }
function shareNews(title) { const url = `https://t.me{encodeURIComponent(title)}`; window.Telegram?.WebApp ? window.Telegram.WebApp.openTelegramLink(url) : window.open(url, '_blank'); addPoints(3); }
function randomNews() { const all = Object.values(newsData).flat(); const randomItem = all[Math.floor(Math.random() * all.length)]; alert(randomItem.title); addPoints(1); }
function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

function renderNews() {
  const list = document.getElementById('news-list'); if (!list) return; list.innerHTML = '';
  if (currentCategory === 'rating') {
    let html = `<div class="rating-container"><h3 style="text-align:center;">🏆 Марафон</h3>`;
    [{ name: "Вы", score: myPoints }, { name: "Алексей", score: bot1 }].forEach((p, i) => { html += `<div class="rating-row"><div>${i+1}. ${p.name}</div><div>${p.score} очк.</div></div>`; });
    list.innerHTML = html + `</div>`; return;
  }
  let allNews = newsData[currentCategory] || [];
  allNews.forEach(item => {
    const card = document.createElement('div'); card.className = 'news-card';
    card.innerHTML = `<div class="news-content"><h3>${item.title}</h3><p id="desc-${item.id}">${item.desc}</p><button class="action-btn" onclick="toggleReadMore(${item.id})">Читать</button></div>`;
    list.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', () => { document.querySelectorAll('.tabs .tab').forEach(tab => { tab.addEventListener('click', () => setCategory(tab.getAttribute('data-cat'))); }); });
setCategory('interesting');
