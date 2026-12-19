const tracks = [
  { title: "Baboy",             artist: "Enchi",         src: "../MUSIC/baboy.mp3",             cover: "../Images/enchi.jpg" },
  { title: "Bisan Pa",          artist: "Wetslippers",   src: "../MUSIC/bisan-pa.mp3",          cover: "../Images/wetslippers.jpg" },
  { title: "Istambay",          artist: "Enchi",         src: "../MUSIC/istambay.mp3",          cover: "../Images/enchi.jpg" },
  { title: "Lami ang Ginadili", artist: "NoPetsAllowed", src: "../MUSIC/lami-ang-ginadili.mp3", cover: "../Images/nopetsallowed.jpg" },
  { title: "Bisag Asa",         artist: "Midnasty",      src: "../MUSIC/bisag-asa.mp3",         cover: "../Images/midnasty.jpg" },
  { title: "Ilongga",           artist: "Midnasty",      src: "../MUSIC/ilongga.mp3",           cover: "../Images/midnasty.jpg" },
  { title: "Lame",              artist: "Midnasty",      src: "../MUSIC/lame.mp3",              cover: "../Images/midnasty.jpg" },
  { title: "Basta Wala Ka",     artist: "NoPetsAllowed", src: "../MUSIC/basta-wala-ka.mp3",     cover: "../Images/nopetsallowed.jpg" },
  { title: "Bundak sa Letra",   artist: "NoPetsAllowed", src: "../MUSIC/bundak-sa-letra.mp3",   cover: "../Images/nopetsallowed.jpg" },
  { title: "Palangga",          artist: "Shael",         src: "../MUSIC/palangga.mp3",          cover: "../Images/shael.jpg" },
  { title: "The Lame Song",     artist: "NoPetsAllowed", src: "../MUSIC/the-lame-song.mp3",     cover: "../Images/nopetsallowed.jpg" }
];

const $ = id => document.getElementById(id);
const audio = $("audio"), art = $("art"), bar = $("bar");
let index = 0, shuffle = false, repeat = "off"; // off | all | one
const durations = {};

const fmt = s => {
  if (!isFinite(s)) return "0:00";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
};

function loadTrack(i, autoplay) {
  index = i;
  const t = tracks[i];
  audio.src = t.src;
  $("title").textContent = t.title;
  $("artist").textContent = t.artist;
  document.title = t.title + " · " + t.artist;
  art.setAttribute("aria-label", "Album cover for " + t.title);
  art.style.backgroundImage = 'url("' + t.cover + '")';
  $("current").textContent = "0:00";
  $("total").textContent = fmt(durations[t.src]);
  setProgress(0);
  renderQueue();
  if (autoplay) audio.play().catch(() => {});
}

function setPlaying(on) {
  $("iconPlay").hidden = on;
  $("iconPause").hidden = !on;
  $("play").setAttribute("aria-label", on ? "Pause" : "Play");
}

function setProgress(p) {
  p = Math.max(0, Math.min(1, p || 0));
  $("fill").style.width = p * 100 + "%";
  $("knob").style.left = p * 100 + "%";
  bar.setAttribute("aria-valuenow", Math.round(p * 100));
}

function nextIndex(dir) {
  if (shuffle && tracks.length > 1) {
    let n; do { n = Math.floor(Math.random() * tracks.length); } while (n === index);
    return n;
  }
  return (index + dir + tracks.length) % tracks.length;
}

function renderQueue() {
  const list = $("queueList");
  list.innerHTML = "";
  for (let k = 1; k < tracks.length; k++) {
    const i = (index + k) % tracks.length, t = tracks[i];
    const li = document.createElement("li");
    li.innerHTML = '<button class="q"><span class="thumb"></span>' +
      '<span class="info"><div class="t"></div><div class="a"></div></span><span class="d">' + fmt(durations[t.src]) + '</span></button>';
    li.querySelector(".thumb").style.backgroundImage = 'url("' + t.cover + '")';
    li.querySelector(".t").textContent = t.title;
    li.querySelector(".a").textContent = t.artist;
    li.querySelector("button").addEventListener("click", () => loadTrack(i, true));
    list.appendChild(li);
  }
  $("count").textContent = (tracks.length - 1) + " tracks";
}

// read each file's length so the queue can show timestamps
tracks.forEach(t => {
  const a = new Audio();
  a.preload = "metadata";
  a.addEventListener("loadedmetadata", () => {
    durations[t.src] = a.duration;
    renderQueue();
    if (tracks[index] === t) $("total").textContent = fmt(a.duration);
  });
  a.src = t.src;
});

// controls
$("play").addEventListener("click", () => audio.paused ? audio.play().catch(() => {}) : audio.pause());
$("next").addEventListener("click", () => loadTrack(nextIndex(1), !audio.paused));
$("prev").addEventListener("click", () => {
  if (audio.currentTime > 3) audio.currentTime = 0;
  else loadTrack(nextIndex(-1), !audio.paused);
});
$("shuffle").addEventListener("click", e => {
  shuffle = !shuffle;
  e.currentTarget.setAttribute("aria-pressed", shuffle);
});
$("repeat").addEventListener("click", e => {
  repeat = repeat === "off" ? "all" : repeat === "all" ? "one" : "off";
  e.currentTarget.setAttribute("aria-pressed", repeat !== "off");
  e.currentTarget.setAttribute("aria-label", "Repeat: " + repeat);
});

audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));
audio.addEventListener("loadedmetadata", () => { $("total").textContent = fmt(audio.duration); });
audio.addEventListener("timeupdate", () => {
  $("current").textContent = fmt(audio.currentTime);
  setProgress(audio.currentTime / audio.duration);
});
audio.addEventListener("ended", () => {
  if (repeat === "one") { audio.currentTime = 0; audio.play(); }
  else if (repeat === "all" || index < tracks.length - 1 || shuffle) loadTrack(nextIndex(1), true);
  else setPlaying(false);
});

// seek bar (click or keyboard)
bar.addEventListener("click", e => {
  const r = bar.getBoundingClientRect();
  if (audio.duration) audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
});
bar.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
  if (e.key === "ArrowLeft") audio.currentTime = Math.max(0, audio.currentTime - 5);
});

// volume
const vol = $("volume");
vol.addEventListener("input", () => { audio.volume = vol.value; });
audio.volume = vol.value;

loadTrack(0, false);