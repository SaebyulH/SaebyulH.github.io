(function () {
  "use strict";

  /* Visitor counter. Local only; no network. Falls back to static markup. */
  var COUNTER_KEY = "sh-visitor-count";
  var digits = document.querySelectorAll(".counter-digits");
  if (digits.length) {
    var count = 12345;
    try {
      var stored = parseInt(window.localStorage.getItem(COUNTER_KEY), 10);
      if (!Number.isFinite(stored) || stored < 0) stored = 12345;
      count = stored + 1;
      window.localStorage.setItem(COUNTER_KEY, String(count));
    } catch (err) {
      /* Private mode or storage blocked: keep the static fallback. */
    }
    var text = String(count).padStart(6, "0");
    digits.forEach(function (el) { el.textContent = text; });
  }

  /* Webring random jump. */
  var randomBtn = document.querySelector(".webring-random");
  if (randomBtn) {
    randomBtn.addEventListener("click", function () {
      var ids = ["top", "games", "apps", "film", "youtube", "languages", "skills", "contact"];
      var target = document.getElementById(ids[Math.floor(Math.random() * ids.length)]);
      if (!target) return;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }

  /* Optional chiptune. Silent until pressed; generated locally with Web Audio. */
  var midiBtn = document.querySelector(".midi-toggle");
  var audioCtx = null;
  var timer = null;
  var step = 0;
  var notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 349.23];

  function playNote() {
    if (!audioCtx) return;
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    var now = audioCtx.currentTime;
    osc.type = "square";
    osc.frequency.value = notes[step % notes.length];
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    step += 1;
  }

  function stopMidi() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
    if (midiBtn) {
      midiBtn.setAttribute("aria-pressed", "false");
      midiBtn.textContent = "MIDI ▶";
    }
  }

  if (midiBtn) {
    midiBtn.addEventListener("click", function () {
      if (timer) {
        stopMidi();
        return;
      }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        audioCtx = audioCtx || new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume();
        playNote();
        timer = window.setInterval(playNote, 260);
        midiBtn.setAttribute("aria-pressed", "true");
        midiBtn.textContent = "MIDI ■";
      } catch (err) {
        stopMidi();
      }
    });
  }

  /* Sparkle cursor trail. Pointer devices only; off for reduced motion. */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (finePointer && !reduceMotion) {
    var lastStar = 0;
    document.addEventListener("pointermove", function (event) {
      var now = Date.now();
      if (now - lastStar < 80) return;
      lastStar = now;
      var star = document.createElement("img");
      star.src = "assets/cc0/sparkle" + (1 + Math.floor(Math.random() * 3)) + ".png";
      star.className = "cursor-star";
      star.alt = "";
      star.setAttribute("aria-hidden", "true");
      star.style.left = (event.clientX + 1) + "px";
      star.style.top = (event.clientY + 1) + "px";
      document.body.appendChild(star);
      window.setTimeout(function () { star.remove(); }, 750);
    });
  }
})();
