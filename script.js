const playBtn = document.getElementById("playButton");
const nextBtn = document.getElementById("nextButton");
const diskEl = document.getElementById("disk");
const playIconEl = playBtn.querySelector("span");
const audio = new Audio();

let currentIndex = 0;
let hasStarted = false;
let consecutiveErrors = 0;
const tracks = [
  {
    title: "Morning",
    artist: "Kevin MacLeod",
    url: "assets/music/coffee-1.mp3"
  },
  {
    title: "Evening",
    artist: "Kevin MacLeod",
    url: "assets/music/coffee-2.mp3"
  },
  {
    title: "Vibing Over Venus",
    artist: "Kevin MacLeod",
    url: "assets/music/coffee-3.mp3"
  },
  {
    title: "Space Jazz",
    artist: "Kevin MacLeod",
    url: "assets/music/coffee-4.mp3"
  },
  {
    title: "Walking Along",
    artist: "Kevin MacLeod",
    url: "assets/music/coffee-5.mp3"
  }
];

const themePairs = [
  { bg1: "#173f35", bg2: "#0f2f29", accent: "#d7b36a" },
  { bg1: "#2b2740", bg2: "#171427", accent: "#7ad3ff" },
  { bg1: "#40273b", bg2: "#261522", accent: "#f1a5d8" },
  { bg1: "#26404d", bg2: "#102a33", accent: "#9ae8d8" },
  { bg1: "#4a331e", bg2: "#291a0e", accent: "#ffd587" }
];

function applyTheme(theme) {
  document.documentElement.style.setProperty("--bg1", theme.bg1);
  document.documentElement.style.setProperty("--bg2", theme.bg2);
  document.documentElement.style.setProperty("--accent", theme.accent);
}

function rotateTheme() {
  const randomTheme = themePairs[Math.floor(Math.random() * themePairs.length)];
  applyTheme(randomTheme);
}

function setStatus(message) {
  return message;
}

function updatePlayButton(isPlaying) {
  playBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  playBtn.title = isPlaying ? "Pause" : "Play";
  playIconEl.textContent = isPlaying ? "⏸" : "▶";
}

function currentTrack() {
  return tracks[currentIndex];
}

function pickRandomTrackIndex(excludeIndex = -1) {
  if (tracks.length <= 1) return 0;

  let nextIndex = excludeIndex;
  while (nextIndex === excludeIndex) {
    nextIndex = Math.floor(Math.random() * tracks.length);
  }
  return nextIndex;
}

function renderTrackStatus(prefix = "Now queued") {
  const track = currentTrack();
  if (!track) return;
  setStatus(`${prefix}: ${track.title} - ${track.artist}`);
}

function moveToNextTrack() {
  currentIndex = (currentIndex + 1) % tracks.length;
}

function handleTrackError() {
  consecutiveErrors += 1;
  if (consecutiveErrors >= tracks.length) {
    diskEl.classList.remove("playing");
    return;
  }

  setStatus("Track source unavailable. Trying next track...");
  moveToNextTrack();
  playCurrentTrack();
}

function playCurrentTrack() {
  const track = currentTrack();
  if (!track) {
    setStatus("No track available.");
    return;
  }

  audio.src = track.url;
  audio.play().then(() => {
    consecutiveErrors = 0;
    diskEl.classList.add("playing");
    renderTrackStatus("Playing");
  }).catch(() => {
    handleTrackError();
  });
}

playBtn.addEventListener("click", async () => {
  if (!hasStarted) {
    hasStarted = true;
    currentIndex = pickRandomTrackIndex();
    playCurrentTrack();
    return;
  }

  if (audio.paused) {
    audio.play().catch(() => {
      handleTrackError();
    });
    return;
  }

  audio.pause();
});

nextBtn.addEventListener("click", () => {
  if (!hasStarted) {
    setStatus("Press Start Play Music first.");
    return;
  }
  currentIndex = pickRandomTrackIndex(currentIndex);
  playCurrentTrack();
});

audio.addEventListener("pause", () => {
  diskEl.classList.remove("playing");
  updatePlayButton(false);
});

audio.addEventListener("play", () => {
  diskEl.classList.add("playing");
  updatePlayButton(true);
});

audio.addEventListener("ended", () => {
  if (!hasStarted) return;
  currentIndex = pickRandomTrackIndex(currentIndex);
  playCurrentTrack();
});

audio.addEventListener("error", () => {
  if (!hasStarted) return;
  handleTrackError();
});

rotateTheme();
setInterval(rotateTheme, 300000);
updatePlayButton(false);
