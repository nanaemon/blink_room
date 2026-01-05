/* =========================
   blink-room / main.js
   ========================= */

/* ---- 要素取得 ---- */
const intro = document.getElementById("intro");
const bg = document.getElementById("bg");
const woman = document.getElementById("woman");
const overlay = document.getElementById("overlay");
const rainCanvas = document.getElementById("rain");
const toggleBtn = document.getElementById("toggleBtn");
const moodLabel = document.getElementById("moodLabel");
const text = document.getElementById("text");

/* ---- モード---- */
const modes = [
  {
    key: "morning",
    label: "朝",
    bg: "./img/bg_morning.png",
    audio: "./audio/morning.wav",
    text: "日々が、続いていく。",
    rain: false,
  },
  {
    key: "night",
    label: "夜",
    bg: "./img/bg_night.png",
    audio: "./audio/night.wav",
    text: "静かに、時間が流れている。",
    rain: false,
  },
  {
    key: "rain",
    label: "雨",
    bg: "./img/bg_rain.png",
    audio: "./audio/rain.wav",
    text: "雨音が、空間を満たしている。",
    rain: true,
  },
];

/* 音声初期設定 */
let currentIndex = 0;
let currentAudio = null;
let hasStarted = false;
let isAudioUnlocked = false;

// 初期選択音
const enterSound = new Audio("./audio/enter.mp3");
enterSound.volume = 0.25;

// BGM
const bgm = new Audio("./audio/bgm.mp3");
bgm.loop = true;
bgm.volume = 0.08;

// タイトル選択後アクション
intro.addEventListener("click", () => {
  if (hasStarted) return;
  hasStarted = true;

  // クリック音
  enterSound.currentTime = 0;
  enterSound.volume = 0.7;
  enterSound.play().catch(() => {});

  setTimeout(() => {
    // introを消す
    intro.style.opacity = 0;
    setTimeout(() => {
      intro.style.display = "none";
    }, 2400);

    // BGMスタート（初回のみ）
    bgm.currentTime = 0;
    bgm.play().catch(() => {})

    // 朝モード開始
    applyMode(0);

    // 環境音スタート
    isAudioUnlocked = true;
    playAudio(modes[0].audio, 0.12);

    // 瞬き開始
    setTimeout(blink, 800);
  },800); 
});

function playAudio(src, volume = 0.12) {
  // 前の音を止める
  if (currentAudio) {
    currentAudio.pause();
  }
  currentAudio = new Audio(src);
  currentAudio.loop = true;
  currentAudio.volume = volume;
  currentAudio.play().catch(() => {});
}

/* モード選択  */
function applyMode(index) {
  const mode = modes[index];
  // 背景
  bg.style.opacity = 0;
  setTimeout(() => {
    bg.style.backgroundImage = `url(${mode.bg})`;
    bg.style.opacity = 1;
  }, 300);

  // ラベル、テキスト
  moodLabel.textContent = mode.label;
  text.textContent = mode.text;

  // 雨
  if (mode.rain) {
    overlay.style.opacity = 1;
    rainCanvas.style.opacity = 1;
    startRain();
  } else {
    overlay.style.opacity = 0;
    rainCanvas.style.opacity = 0;
    stopRain();
  }

  // audio
  if (isAudioUnlocked) {
    playAudio(mode.audio, mode.rain ? 0.18 : 0.12);
  }
}

/* ボタン */
toggleBtn.addEventListener("click", () => {
  // 初回
  if (!isAudioUnlocked) {
    isAudioUnlocked = true;
    playAudio(modes[currentIndex].audio, 0.12);
  }

  currentIndex = (currentIndex + 1) % modes.length;
  applyMode(currentIndex);
});

/*　瞬き */
function blink() {
  woman.src = "./img/woman_closed.png";
  setTimeout(() => {
    woman.src = "./img/woman_open.png";
  }, 400);

  const nextBlink = 3600 + Math.random() * 6000;
  setTimeout(blink, nextBlink);
}

/* 雨描画 */
let rainCtx = rainCanvas.getContext("2d");
let rainDrops = [];
let rainAnimationId = null;

function resizeCanvas() {
  rainCanvas.width = rainCanvas.offsetWidth;
  rainCanvas.height = rainCanvas.offsetHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createRain() {
  rainDrops = [];
  for (let i = 0; i < 80; i++) {
    rainDrops.push({
      x: Math.random() * rainCanvas.width,
      y: Math.random() * rainCanvas.height,
      speed: 2 + Math.random() * 3,
      length: 10 + Math.random() * 10,
    });
  }
}

function drawRain() {
  rainCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
  rainCtx.strokeStyle = "rgba(255,255,255,0.25)";
  rainCtx.lineWidth = 1;

  rainDrops.forEach((drop) => {
    rainCtx.beginPath();
    rainCtx.moveTo(drop.x, drop.y);
    rainCtx.lineTo(drop.x, drop.y + drop.length);
    rainCtx.stroke();

    drop.y += drop.speed;
    if (drop.y > rainCanvas.height) {
      drop.y = -drop.length;
      drop.x = Math.random() * rainCanvas.width;
    }
  });

  rainAnimationId = requestAnimationFrame(drawRain);
}

function startRain() {
  resizeCanvas();
  createRain();
  if (!rainAnimationId) {
    drawRain();
  }
}

function stopRain() {
  if (rainAnimationId) {
    cancelAnimationFrame(rainAnimationId);
    rainAnimationId = null;
  }
  rainCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
}

/* 初期設定 */
applyMode(currentIndex);
setTimeout(blink, 1200);
