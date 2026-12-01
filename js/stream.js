// ====== DATA LAGU ======
// Ganti title/src sesuai file mp3 kamu (taruh di folder songs/)
const tracks = [
  {
    title: "Lovers Rock",
    artist: "TV Girl",
    album: "French Exit",
    cover: "album/3.jpg",
    src: "songs/lovers-rock.mp3",
  },
  {
    title: "Cigarettes out the Window",
    artist: "TV Girl",
    album: "French Exit",
    cover: "album/3.jpg",
    src: "songs/cigarettes-out-the-window.mp3",
  },
  {
    title: "Blue Hair",
    artist: "TV Girl",
    album: "Who Really Cares",
    cover: "album/2.jpg",
    src: "songs/blue-hair.mp3",
  },
  {
    title: "Not Allowed",
    artist: "TV Girl",
    album: "French Exit",
    cover: "album/3.jpg",
    src: "songs/not-allowed.mp3",
  },
  {
    title: "Loving Machine",
    artist: "TV Girl",
    album: "Who Really Cares",
    cover: "album/2.jpg",
    src: "songs/loving-machine.mp3",
  },
  {
    title: "The Blonde",
    artist: "TV Girl",
    album: "Death of a Party Girl",
    cover: "album/1.jpg",
    src: "songs/the-blonde.mp3",
  },
];

// ====== ELEMEN ======
const audio = new Audio();
const listEl = document.getElementById("track-list");
const avatar = document.getElementById("avatar");
const heroBg = document.getElementById("hero-bg");
const heroTitle = document.getElementById("hero-title");
const heroLabel = document.getElementById("hero-label");
const heroSub = document.getElementById("hero-sub");
const btnPlay = document.getElementById("btn-play");
const iconMain = document.getElementById("icon-main");
const btnShuffle = document.getElementById("btn-shuffle");
const modeLabel = document.getElementById("mode-label");
const playerBar = document.getElementById("player-bar");
const pbCover = document.getElementById("pb-cover");
const pbTitle = document.getElementById("pb-title");
const pbArtist = document.getElementById("pb-artist");
const seek = document.getElementById("seek");
const timeNow = document.getElementById("time-now");
const timeTotal = document.getElementById("time-total");
const pbToggle = document.getElementById("pb-toggle");
const btnFs = document.getElementById("btn-fs");
const fsOverlay = document.getElementById("fs-overlay");
const fsBg = document.getElementById("fs-bg");
const fsPoster = document.getElementById("fs-poster");
const fsTitle = document.getElementById("fs-title");
const fsArtist = document.getElementById("fs-artist");
const fsSeek = document.getElementById("fs-seek");
const fsNow = document.getElementById("fs-now");
const fsTotal = document.getElementById("fs-total");
const fsToggle = document.getElementById("fs-toggle");

const PLAY_PATH = "M8 5v14l11-7z";
const PAUSE_PATH = "M6 5h4v14H6zM14 5h4v14h-4z";
const defaultHeroTitle = heroTitle.innerHTML;
const defaultHeroSub = heroSub.textContent;

let current = -1;
let shuffle = false;

// ====== UTIL ======
const fmt = (s) => {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${sec}`;
};

const playSvg = `<svg viewBox="0 0 24 24"><path d="${PLAY_PATH}"/></svg>`;

// ====== RENDER LIST ======
function renderList() {
  listEl.innerHTML = tracks
    .map(
      (t, i) => `
      <div class="track-card" data-index="${i}">
        <span class="track-no">${i + 1}</span>
        <img class="track-cover" src="${t.cover}" alt="${t.title}" />
        <div>
          <div class="track-title">${t.title}</div>
          <span class="track-artist">${t.artist}</span>
        </div>
        <span class="track-album">${t.album}</span>
        <span class="track-time" id="dur-${i}">--:--</span>
        <button class="track-play" data-index="${i}" aria-label="Play ${t.title}">${playSvg}</button>
      </div>`,
    )
    .join("");

  // ambil durasi tiap lagu
  tracks.forEach((t, i) => {
    const a = new Audio();
    a.preload = "metadata";
    a.src = t.src;
    a.addEventListener("loadedmetadata", () => {
      document.getElementById(`dur-${i}`).textContent = fmt(a.duration);
    });
  });
}

// ====== TAMPILAN ======
function setAvatar(track) {
  avatar.src = track.cover;
  heroBg.style.backgroundImage = `url("${track.cover}")`;
  heroBg.classList.add("show");
  heroLabel.textContent = "Now playing";
  heroTitle.textContent = track.title;
  heroSub.textContent = `${track.artist} · ${track.album}`;
}

function resetAvatar() {
  avatar.src = avatar.dataset.default;
  avatar.classList.remove("playing");
  heroBg.classList.remove("show");
  heroLabel.textContent = "Artist";
  heroTitle.innerHTML = defaultHeroTitle;
  heroSub.textContent = defaultHeroSub;
  playerBar.classList.remove("show");
  closeFs();
}

function updateUI() {
  document.querySelectorAll(".track-card").forEach((el) => {
    el.classList.toggle("current", Number(el.dataset.index) === current);
  });
  iconMain.innerHTML = `<path d="${audio.paused ? PLAY_PATH : PAUSE_PATH}"/>`;
  pbToggle.innerHTML = iconSvg(audio.paused);
  fsToggle.innerHTML = iconSvg(audio.paused);
  avatar.classList.toggle("playing", !audio.paused && current >= 0);
  btnShuffle.classList.toggle("active", shuffle);
  modeLabel.textContent = shuffle ? "Shuffle on" : "Playing in order";
}

// ====== PLAYER ======
function playTrack(i) {
  const t = tracks[i];
  if (!t) return;
  current = i;
  audio.src = t.src;
  audio.play().catch(() => {
    alert(`File lagu tidak ditemukan: ${t.src}`);
  });
  setAvatar(t);
  pbCover.src = t.cover;
  pbTitle.textContent = t.title;
  pbArtist.textContent = t.artist;
  syncFs(t);
  playerBar.classList.add("show");
  updateUI();
}

function randomIndex() {
  if (tracks.length < 2) return 0;
  let r;
  do {
    r = Math.floor(Math.random() * tracks.length);
  } while (r === current);
  return r;
}

function next() {
  if (shuffle) return playTrack(randomIndex());
  if (current + 1 < tracks.length) return playTrack(current + 1);
  // lagu terakhir selesai -> kembali ke avatar default
  stopAll();
}

function prev() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  if (shuffle) return playTrack(randomIndex());
  playTrack(current > 0 ? current - 1 : 0);
}

function stopAll() {
  audio.pause();
  audio.removeAttribute("src");
  current = -1;
  resetAvatar();
  updateUI();
}

// ====== EVENT ======
// tombol play besar: urut dari lagu 1 (atau pause/resume)
btnPlay.addEventListener("click", () => {
  if (current >= 0) {
    audio.paused ? audio.play() : audio.pause();
  } else {
    shuffle = false;
    playTrack(0);
  }
});

// tombol shuffle: acak
btnShuffle.addEventListener("click", () => {
  shuffle = !shuffle;
  if (shuffle) playTrack(randomIndex());
  updateUI();
});

// tombol play di tiap kartu
listEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".track-play");
  if (!btn) return;
  const i = Number(btn.dataset.index);
  if (i === current) {
    audio.paused ? audio.play() : audio.pause();
  } else {
    playTrack(i);
  }
});

document.getElementById("btn-next").addEventListener("click", next);
document.getElementById("btn-prev").addEventListener("click", prev);

audio.addEventListener("play", updateUI);
audio.addEventListener("pause", updateUI);
audio.addEventListener("ended", next);

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  seek.value = (audio.currentTime / audio.duration) * 100;
  timeNow.textContent = fmt(audio.currentTime);
  timeTotal.textContent = fmt(audio.duration);
});

seek.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
});

// ====== PAUSE BUTTON + FULLSCREEN ======
const iconSvg = (paused) =>
  `<svg viewBox="0 0 24 24"><path d="${paused ? PLAY_PATH : PAUSE_PATH}"/></svg>`;

function syncFs(t) {
  fsPoster.src = t.cover;
  fsBg.style.backgroundImage = `url("${t.cover}")`;
  fsTitle.textContent = t.title;
  fsArtist.textContent = `${t.artist} · ${t.album}`;
}

function openFs() {
  if (current < 0) return;
  fsOverlay.classList.add("open");
  if (fsOverlay.requestFullscreen)
    fsOverlay.requestFullscreen().catch(() => {});
}

function closeFs() {
  fsOverlay.classList.remove("open");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

const togglePlay = () => {
  if (current < 0) return;
  audio.paused ? audio.play() : audio.pause();
};

pbToggle.addEventListener("click", togglePlay);
fsToggle.addEventListener("click", togglePlay);
btnFs.addEventListener("click", openFs);
document.getElementById("fs-close").addEventListener("click", closeFs);
document.getElementById("fs-next").addEventListener("click", next);
document.getElementById("fs-prev").addEventListener("click", prev);

// Esc keluar fullscreen -> tutup overlay juga
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) fsOverlay.classList.remove("open");
});

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  fsSeek.value = (audio.currentTime / audio.duration) * 100;
  fsNow.textContent = fmt(audio.currentTime);
  fsTotal.textContent = fmt(audio.duration);
});

fsSeek.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (fsSeek.value / 100) * audio.duration;
});

// ====== INIT ======
renderList();
updateUI();
