// ==========================================
// 1. НАСТРОЙКИ (ЗДЕСЬ МОЖНО МЕНЯТЬ ПОД СЕБЯ)
// ==========================================
const CONFIG = {
  // 4 цифры секретного кода (выдаются за прохождение 1-4 уровней)
  secretCode: [2, 0, 2, 7],

  // Личные вопросы для 2-го замка (можешь заменить на ваши семейные шутки!)
  quizQuestions: [
    {
      q: "Какой главный праздник мы сейчас отмечаем?",
      options: ["День строителя", "Новый Год", "День сурка"],
      correct: 1
    },
    {
      q: "Кто самый лучший, мудрый и надёжный папа на свете?",
      options: ["Сосед дядя Вася", "Дед Мороз", "Конечно же ты!"],
      correct: 2
    },
    {
      q: "Кто сделал для тебя эту секретную игру-подарок?",
      options: ["Искусственный интеллект", "Твоя любимая доченька Алина", "Тайный Санта"],
      correct: 1
    }
  ],

  // Текст письма (122 слова)
  letterText: `Дорогой мой папа! Поздравляю тебя с наступающим Новым годом! 

Хочу сказать тебе огромное спасибо за твою бесконечную доброту, мудрость, терпение и поддержку, которую я чувствую каждый день. Ты для меня главный пример силы, надёжности и настоящего мужского характера. Рядом с тобой любые трудности кажутся пустяками, а любой день становится теплее и светлее.

От всего сердца желаю тебе в новом году крепкого-прекрепкого здоровья, неиссякаемой энергии, бодрости духа и как можно больше поводов для искренней улыбки. Пусть все твои планы и заветные мечты обязательно сбудутся, работа приносит удовольствие, а в нашем доме всегда царят уют, мир и счастье. Я очень сильно тебя люблю и горжусь тем, что я — твоя дочь!`
};

// ==========================================
// 2. СОСТОЯНИЕ ИГРЫ И УТИЛИТЫ
// ==========================================
let currentStep = 1;
const unlockedDigits = [null, null, null, null];
const stageContainer = document.getElementById('stage-container');

function vibrate(ms = 25) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function updateHUD() {
  // Обновляем кружочки этапов
  document.querySelectorAll('.lock-dot').forEach(dot => {
    const step = Number(dot.dataset.step);
    dot.classList.remove('active', 'done');
    if (step < currentStep) dot.classList.add('done');
    if (step === currentStep) dot.classList.add('active');
  });

  // Обновляем найденные цифры шифра
  const codeSpans = document.querySelectorAll('#collected-code span');
  unlockedDigits.forEach((digit, idx) => {
    codeSpans[idx].textContent = digit !== null ? digit : '?';
  });
}

function completeStage(stageIndex) {
  vibrate([40, 50, 80]);
  const digit = CONFIG.secretCode[stageIndex - 1];
  unlockedDigits[stageIndex - 1] = digit;
  updateHUD();

  const modal = document.getElementById('level-modal');
  document.getElementById('modal-title').textContent = `Замок №${stageIndex} взломан!`;
  document.getElementById('modal-digit').textContent = digit;
  modal.classList.remove('hidden');

  document.getElementById('modal-next-btn').onclick = () => {
    modal.classList.add('hidden');
    currentStep++;
    updateHUD();
    loadStage(currentStep);
  };
}

function loadStage(step) {
  if (step === 1) renderMemoryStage();
  else if (step === 2) renderQuizStage();
  else if (step === 3) renderCatchStage();
  else if (step === 4) renderPuzzleStage();
  else if (step === 5) renderSafeDialStage();
}

// ==========================================
// ЗАМОК 1: НОГОДНЯЯ ПАМЯТЬ (MEMORY CARDS)
// ==========================================
function renderMemoryStage() {
  const icons = ['🎄', '🍊', '⛄', '🎁', '🔔', '⭐'];
  const cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
  let flipped = [];
  let matchedCount = 0;
  let lockBoard = false;

  stageContainer.innerHTML = `
    <h2 class="stage-title">Замок №1: Новогодняя память</h2>
    <p class="stage-desc">Найди все 6 одинаковых пар символов</p>
    <div class="memory-grid" id="mem-grid"></div>
  `;

  const grid = document.getElementById('mem-grid');
  cards.forEach((icon) => {
    const card = document.createElement('div');
    card.className = 'mem-card';
    card.dataset.icon = icon;
    card.textContent = '❄️';

    card.addEventListener('click', () => {
      if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;
      vibrate(15);
      card.classList.add('flipped');
      card.textContent = icon;
      flipped.push(card);

      if (flipped.length === 2) {
        lockBoard = true;
        const [c1, c2] = flipped;
        if (c1.dataset.icon === c2.dataset.icon) {
          c1.classList.add('matched');
          c2.classList.add('matched');
          matchedCount++;
          flipped = [];
          lockBoard = false;
          if (matchedCount === icons.length) {
            setTimeout(() => completeStage(1), 400);
          }
        } else {
          setTimeout(() => {
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            c1.textContent = '❄️';
            c2.textContent = '❄️';
            flipped = [];
            lockBoard = false;
          }, 700);
        }
      }
    });

    grid.appendChild(card);
  });
}

// ==========================================
// ЗАМОК 2: СЕКРЕТНЫЙ ТЕСТ (ВИКТОРИНА)
// ==========================================
function renderQuizStage() {
  let qIndex = 0;

  function showQuestion() {
    const item = CONFIG.quizQuestions[qIndex];
    stageContainer.innerHTML = `
      <h2 class="stage-title">Замок №2: Проверка личности (${qIndex + 1}/${CONFIG.quizQuestions.length})</h2>
      <p class="stage-desc">Ответь правильно на вопросы сейфа</p>
      <div class="quiz-question">${item.q}</div>
      <div class="quiz-options" id="quiz-opts"></div>
    `;

    const optsBox = document.getElementById('quiz-opts');
    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn';
      btn.textContent = optText;
      btn.onclick = () => {
        if (idx === item.correct) {
          vibrate(25);
          btn.classList.add('correct');
          setTimeout(() => {
            qIndex++;
            if (qIndex < CONFIG.quizQuestions.length) showQuestion();
            else completeStage(2);
          }, 450);
        } else {
          vibrate([50, 50]);
          btn.classList.add('wrong');
        }
      };
      optsBox.appendChild(btn);
    });
  }

  showQuestion();
}

// ==========================================
// ЗАМОК 3: ЛОВЕЦ МАНДАРИНОВ (CANVAS АРКАДА)
// ==========================================
function renderCatchStage() {
  stageContainer.innerHTML = `
    <h2 class="stage-title">Замок №3: Собери 15 мандаринов</h2>
    <p class="stage-desc">Води пальцем по экрану, чтобы двигать мешок. Остерегайся сосулек!</p>
    <canvas id="catch-canvas" width="320" height="300"></canvas>
  `;

  const canvas = document.getElementById('catch-canvas');
  const ctx = canvas.getContext('2d');
  let score = 0;
  let running = true;
  let bagX = canvas.width / 2;
  const items = [];

  // Управление пальцем и мышью
  function moveBag(clientX) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    bagX = (clientX - rect.left) * scaleX;
    bagX = Math.max(25, Math.min(canvas.width - 25, bagX));
  }

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    moveBag(e.touches[0].clientX);
  }, { passive: false });

  canvas.addEventListener('mousemove', (e) => moveBag(e.clientX));

  const spawnInterval = setInterval(() => {
    if (!running) return;
    const isBad = Math.random() < 0.28;
    items.push({
      x: 20 + Math.random() * (canvas.width - 40),
      y: -20,
      speed: 2.5 + Math.random() * 2,
      type: isBad ? '🧊' : '🍊',
      isBad
    });
  }, 550);

  function loop() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Счёт
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px Rubik, sans-serif';
    ctx.fillText(`Мандарины: ${score} / 15`, 12, 24);

    // Мешок
    ctx.font = '38px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎅', bagX, canvas.height - 14);

    // Падающие предметы
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.speed;
      ctx.font = '26px serif';
      ctx.fillText(it.type, it.x, it.y);

      // Проверка столкновения
      if (it.y > canvas.height - 45 && it.y < canvas.height - 5 && Math.abs(it.x - bagX) < 30) {
        if (it.isBad) {
          vibrate(60);
          score = Math.max(0, score - 2);
        } else {
          vibrate(15);
          score++;
        }
        items.splice(i, 1);

        if (score >= 15) {
          running = false;
          clearInterval(spawnInterval);
          completeStage(3);
          return;
        }
      } else if (it.y > canvas.height + 20) {
        items.splice(i, 1);
      }
    }

    requestAnimationFrame(loop);
  }

  loop();
}

// ==========================================
// ЗАМОК 4: ПЯТНАШКИ 3x3 (ГОЛОВОЛОМКА)
// ==========================================
function renderPuzzleStage() {
  // Гарантированно решаемая стартовая позиция
  let tiles = [1, 2, 3, 4, 5, 6, 0, 7, 8];
  // Делаем 25 случайных легальных ходов для перемешивания
  for (let i = 0; i < 25; i++) {
    const emptyIdx = tiles.indexOf(0);
    const neighbors = getNeighbors(emptyIdx);
    const randNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[emptyIdx], tiles[randNeighbor]] = [tiles[randNeighbor], tiles[emptyIdx]];
  }

  function getNeighbors(idx) {
    const res = [];
    const r = Math.floor(idx / 3), c = idx % 3;
    if (r > 0) res.push(idx - 3);
    if (r < 2) res.push(idx + 3);
    if (c > 0) res.push(idx - 1);
    if (c < 2) res.push(idx + 1);
    return res;
  }

  function draw() {
    stageContainer.innerHTML = `
      <h2 class="stage-title">Замок №4: Шифр-пятнашки</h2>
      <p class="stage-desc">Расставь цифры по порядку от 1 до 8</p>
      <div class="puzzle-grid" id="puz-grid"></div>
    `;

    const grid = document.getElementById('puz-grid');
    tiles.forEach((val, idx) => {
      const tile = document.createElement('div');
      tile.className = val === 0 ? 'puzzle-tile empty' : 'puzzle-tile';
      tile.textContent = val === 0 ? '' : val;

      tile.onclick = () => {
        const emptyIdx = tiles.indexOf(0);
        if (getNeighbors(emptyIdx).includes(idx)) {
          vibrate(15);
          [tiles[emptyIdx], tiles[idx]] = [tiles[idx], tiles[emptyIdx]];
          draw();
          if (tiles.join(',') === '1,2,3,4,5,6,7,8,0') {
            setTimeout(() => completeStage(4), 300);
          }
        }
      };

      grid.appendChild(tile);
    });
  }

  draw();
}

// ==========================================
// ЗАМОК 5: КОДОВЫЙ ЗАМОК СЕЙФА
// ==========================================
function renderSafeDialStage() {
  const dialValues = [0, 0, 0, 0];

  stageContainer.innerHTML = `
    <h2 class="stage-title">Замок №5: Главный шифр сейфа</h2>
    <p class="stage-desc">Введи 4 цифры, которые ты добыл в предыдущих замках</p>
    <div class="safe-wheels" id="wheels"></div>
    <button class="btn-gold" id="unlock-safe-btn">ОТКРЫТЬ СЕЙФ 🔓</button>
    <p id="safe-error" style="color:#f87171; text-align:center; margin-top:10px; font-size:0.85rem;"></p>
  `;

  const wheelsBox = document.getElementById('wheels');
  for (let i = 0; i < 4; i++) {
    const col = document.createElement('div');
    col.className = 'wheel-col';
    col.innerHTML = `
      <button class="wheel-btn" data-dir="1">▲</button>
      <div class="wheel-val" id="w-val-${i}">0</div>
      <button class="wheel-btn" data-dir="-1">▼</button>
    `;

    col.querySelectorAll('.wheel-btn').forEach(btn => {
      btn.onclick = () => {
        vibrate(15);
        const dir = Number(btn.dataset.dir);
        dialValues[i] = (dialValues[i] + dir + 10) % 10;
        document.getElementById(`w-val-${i}`).textContent = dialValues[i];
      };
    });

    wheelsBox.appendChild(col);
  }

  document.getElementById('unlock-safe-btn').onclick = () => {
    if (dialValues.join('') === CONFIG.secretCode.join('')) {
      vibrate([50, 50, 120]);
      openFinalLetter();
    } else {
      vibrate([80, 40, 80]);
      document.getElementById('safe-error').textContent = 'Неверный код! Посмотри на найденный шифр сверху.';
    }
  };
}

// ==========================================
// ФИНАЛ: КОНВЕРТ, САЛЮТ И ПИСЬМО
// ==========================================
function openFinalLetter() {
  const finalScreen = document.getElementById('final-screen');
  finalScreen.classList.remove('hidden');
  startFireworks();

  const envelope = document.getElementById('envelope');
  const envelopeWrapper = document.getElementById('envelope-wrapper');
  const letterPaper = document.getElementById('letter-paper');
  document.getElementById('letter-text').textContent = CONFIG.letterText;

  envelopeWrapper.onclick = () => {
    vibrate(40);
    envelope.classList.add('open');
    setTimeout(() => {
      envelopeWrapper.classList.add('hidden');
      letterPaper.classList.remove('hidden');
    }, 650);
  };
}

// ==========================================
// ФОНОВЫЙ СНЕГ И САЛЮТ
// ==========================================
function initSnow() {
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 45 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 2.5,
    s: 0.6 + Math.random() * 1.2
  }));

  function snowLoop() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    flakes.forEach(f => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      f.y += f.s;
      f.x += Math.sin(f.y * 0.01) * 0.4;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
    });
    requestAnimationFrame(snowLoop);
  }
  snowLoop();
}

function startFireworks() {
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const particles = [];

  setInterval(() => {
    const cx = Math.random() * canvas.width;
    const cy = Math.random() * (canvas.height * 0.5);
    const color = ['#ffd166', '#ff5964', '#4ade80', '#38bdf8'][Math.floor(Math.random() * 4)];
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      const speed = 1.5 + Math.random() * 3;
      particles.push({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, alpha: 1, color });
    }
  }, 900);

  function fwLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.alpha -= 0.018;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      if (p.alpha <= 0) particles.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(fwLoop);
  }
  fwLoop();
}

// Запуск приложения
initSnow();
updateHUD();
loadStage(1);