/* ═══════════════════════════════════════════════════════
   RIVER JOURNEY — script.js
   Educational prototype for dyslexic learners (age 8–13)

   Animation model
   ───────────────
   Each layer scrolls at its own speed (parallax).
   Speed is expressed as pixels-per-second at 1× scale.

   Stop system
   ───────────
   The journey is divided into segments measured in
   "virtual distance" units (0 → TOTAL_DISTANCE).
   When the running distance crosses a stop threshold,
   the animation pauses, an overlay fades in, and the
   user clicks to resume.

   requestAnimationFrame drives everything; delta-time
   keeps motion frame-rate independent.
═══════════════════════════════════════════════════════ */

'use strict';

/* ── CONFIG ──────────────────────────────────────────── */
const CONFIG = {
  /* Parallax speeds (px / second) */
  speed: {
    bg:    18,   /* sky / distant mountains — slowest */
    mid:   36,   /* mid trees / banks — medium        */
    river: 72,   /* water surface — fastest           */
  },

  /* Total virtual journey distance (arbitrary units).
     Stops are positioned within this range. */
  totalDistance: 3000,

  /* Distance thresholds at which each stop triggers */
  stops: [700, 1600, 2700],

  /* Ease-in / ease-out duration when speed changes (ms) */
  easeDuration: 1200,
};

/* ── STATE ────────────────────────────────────────────── */
const state = {
  running:       false,   /* is animation playing?           */
  distance:      0,       /* virtual distance travelled      */
  lastTime:      null,    /* timestamp from previous frame   */
  currentStop:   -1,      /* index of active stop (-1 = none)*/
  stopTriggered: [],      /* which stops have been shown     */
  speedFactor:   0,       /* 0 = stopped, 1 = full speed     */
  easeDirection: 0,       /* +1 = speeding up, -1 = slowing  */
  easeElapsed:   0,       /* ms spent in current ease        */

  /* Layer scroll positions (px) */
  offsets: { bg: 0, mid: 0, river: 0 },
};

/* ── DOM REFERENCES ───────────────────────────────────── */
const layers = {
  bg:    document.getElementById('layer-bg'),
  mid:   document.getElementById('layer-mid'),
  river: document.getElementById('layer-river'),
};

const stopOverlays = [
  document.getElementById('stop-1'),
  document.getElementById('stop-2'),
  document.getElementById('stop-3'),
];

const stopButtons = [
  document.getElementById('stop1-btn'),
  document.getElementById('stop2-btn'),
  document.getElementById('stop3-btn'),
];

const dots = [
  document.getElementById('dot-0'),
  document.getElementById('dot-1'),
  document.getElementById('dot-2'),
  document.getElementById('dot-3'),
];

const canoeWrap = document.getElementById('canoe-wrap');

/* ── EASING FUNCTION ──────────────────────────────────── */
/**
 * Smooth-step: maps t (0→1) to a smooth 0→1 curve.
 * Creates gentle acceleration / deceleration.
 */
function smoothStep(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

/* ── LAYER WIDTHS ─────────────────────────────────────── */
/**
 * Returns the rendered width of one image in a layer strip.
 * We use this to loop the strip seamlessly.
 */
function getStripWidth(layerEl) {
  const img = layerEl.querySelector('img');
  return img ? img.offsetWidth : window.innerWidth * 2;
}

/* ── APPLY PARALLAX OFFSETS ───────────────────────────── */
/**
 * Translates each layer strip horizontally.
 * We wrap the offset so it loops at the image width.
 */
function applyOffsets() {
  const bgW    = getStripWidth(layers.bg);
  const midW   = getStripWidth(layers.mid);
  const riverW = getStripWidth(layers.river);

  /* Keep offsets in [0, imageWidth) for seamless looping */
  const bgOff    = state.offsets.bg    % bgW;
  const midOff   = state.offsets.mid   % midW;
  const riverOff = state.offsets.river % riverW;

  layers.bg.querySelector('.layer-strip').style.transform =
    `translateX(-${bgOff}px)`;
  layers.mid.querySelector('.layer-strip').style.transform =
    `translateX(-${midOff}px)`;
  layers.river.querySelector('.layer-strip').style.transform =
    `translateX(-${riverOff}px)`;
}

/* ── CHECK STOP TRIGGERS ──────────────────────────────── */
/**
 * Called every frame. If distance has crossed a stop
 * threshold and that stop hasn't fired yet, trigger it.
 */
function checkStops() {
  CONFIG.stops.forEach((threshold, i) => {
    if (
      !state.stopTriggered[i] &&
      state.distance >= threshold
    ) {
      state.stopTriggered[i] = true;
      triggerStop(i);
    }
  });
}

/* ── TRIGGER A STOP ───────────────────────────────────── */
function triggerStop(index) {
  state.currentStop  = index;
  state.easeDirection = -1;           /* start slowing down */
  state.easeElapsed  = 0;

  /* Show the overlay after the ease-out completes */
  setTimeout(() => {
    stopOverlays[index].classList.add('active');
    /* Pause bob animation */
    canoeWrap.classList.add('paused');
    state.running = false;
    /* Update progress dot */
    setActiveDot(index + 1);
  }, CONFIG.easeDuration + 100);
}

/* ── RESUME JOURNEY ───────────────────────────────────── */
function resumeJourney(stopIndex) {
  /* Hide overlay */
  stopOverlays[stopIndex].classList.remove('active');

  /* Un-pause bob */
  canoeWrap.classList.remove('paused');

  /* Begin easing back up to full speed */
  state.easeDirection = 1;
  state.easeElapsed   = 0;
  state.running       = true;
  state.lastTime      = null;   /* reset delta to avoid a jump */

  /* If this is the final stop, update to last dot */
  if (stopIndex === CONFIG.stops.length - 1) {
    setActiveDot(dots.length - 1);
  }

  requestAnimationFrame(tick);
}

/* ── PROGRESS DOTS ────────────────────────────────────── */
function setActiveDot(index) {
  dots.forEach((d, i) => d.classList.toggle('active', i === index));
}

/* ── MAIN ANIMATION LOOP ──────────────────────────────── */
function tick(timestamp) {
  if (!state.running) return;

  /* Delta time in seconds */
  if (state.lastTime === null) state.lastTime = timestamp;
  const dt = Math.min((timestamp - state.lastTime) / 1000, 0.1);
  state.lastTime = timestamp;

  /* ── Speed easing ── */
  if (state.easeDirection !== 0) {
    state.easeElapsed += dt * 1000;
    const progress = state.easeElapsed / CONFIG.easeDuration;

    if (state.easeDirection === 1) {
      /* Ease in — speeding up */
      state.speedFactor = smoothStep(progress);
    } else {
      /* Ease out — slowing down */
      state.speedFactor = smoothStep(1 - progress);
    }

    if (progress >= 1) {
      state.speedFactor   = state.easeDirection === 1 ? 1 : 0;
      state.easeDirection = 0;
    }
  }

  const sf = state.speedFactor;

  /* ── Advance virtual distance ── */
  /* Use mid-layer speed as the "journey speed" reference */
  state.distance += CONFIG.speed.mid * sf * dt;

  /* ── Advance layer offsets (parallax) ── */
  state.offsets.bg    += CONFIG.speed.bg    * sf * dt;
  state.offsets.mid   += CONFIG.speed.mid   * sf * dt;
  state.offsets.river += CONFIG.speed.river * sf * dt;

  applyOffsets();

  /* ── Check for stop triggers ── */
  checkStops();

  /* ── Continue or end ── */
  if (state.distance < CONFIG.totalDistance) {
    requestAnimationFrame(tick);
  }
  /* Journey complete — last stop overlay handles the ending */
}

/* ── WIRE UP STOP BUTTONS ─────────────────────────────── */
stopButtons.forEach((btn, i) => {
  btn.addEventListener('click', (e) => {
    /* Stop 3 links out externally — don't intercept */
    if (i === CONFIG.stops.length - 1) return;

    e.preventDefault();
    resumeJourney(i);
  });
});

/* ── START ────────────────────────────────────────────── */
function startJourney() {
  state.running       = true;
  state.easeDirection = 1;       /* ease in from rest */
  state.easeElapsed   = 0;
  state.speedFactor   = 0;

  setActiveDot(0);
  requestAnimationFrame(tick);
}

/* Small delay so page paint completes before animation begins */
window.addEventListener('load', () => {
  setTimeout(startJourney, 400);
});
