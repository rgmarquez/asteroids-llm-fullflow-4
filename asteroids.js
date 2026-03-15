'use strict';

// =============================================================================
// Constants & Config
// =============================================================================

const SHIP_SIZE      = 20;
const TURN_SPEED     = Math.PI;       // radians/s (180 deg/s)
const THRUST_ACC     = 250;           // pixels/s^2
const BULLET_SPEED   = 550;           // pixels/s
const BULLET_LIFE    = 1.4;           // seconds
const MAX_BULLETS             = 4;
const RAPID_FIRE_MAX_BULLETS  = 8;

const POWERUP_SPEED           = 30;
const POWERUP_ROT_SPEED       = Math.PI / 3;
const POWERUP_LIFETIME        = 8;
const POWERUP_DURATION        = 10;
const POWERUP_SPAWN_CHANCE    = 0.05;
const SPREAD_SHOT_OFFSETS     = [-Math.PI / 18, 0, Math.PI / 18];
const SHIELD_RADIUS_MIN       = 18;
const SHIELD_RADIUS_MAX       = 22;
const SHIELD_BREAK_COUNT      = 12;

const ASTEROID_SIZES       = [80, 40, 20];          // radii by sizeIndex
const ASTEROID_SPEED_MIN   = 50;
const ASTEROID_SPEED_MAX   = 150;
const ASTEROID_VERTS_MIN   = 10;
const ASTEROID_VERTS_MAX   = 14;
const ASTEROID_JAGGEDNESS  = 0.4;
const ASTEROID_SCORE_VALUES = [20, 50, 100];        // indexed by sizeIndex

const UFO_LARGE_SPEED    = 100;
const UFO_SMALL_SPEED    = 170;
const UFO_SCORE          = { large: 200, small: 1000 };
const UFO_BULLET_SPEED   = 300;
const UFO_FIRE_INTERVAL  = 2.0;       // seconds between UFO shots
const UFO_SPAWN_MIN      = 20;        // seconds until first/next UFO
const UFO_SPAWN_MAX      = 40;

const STARTING_LIVES    = 3;
const RESPAWN_DELAY     = 2.0;        // seconds after death before re-center
const INVINCIBLE_TIME   = 3.0;        // seconds of post-spawn invincibility
const GAME_OVER_DELAY   = 3.0;        // seconds on GAME_OVER screen before ATTRACT

const PARTICLE_LIFE      = 0.8;       // seconds
const PARTICLE_SPEED_MIN = 50;
const PARTICLE_SPEED_MAX = 200;
const PARTICLE_COUNT     = 10;

const SHAKE_LARGE           = 6;
const SHAKE_MEDIUM          = 3;
const SHAKE_SMALL           = 1;
const SHAKE_UFO             = 5;
const SHAKE_SHIP            = 10;
const SHAKE_DECAY           = 0.15;   // 15% per frame
const SHAKE_MIN             = 0.5;    // px; stop below this
const IMPACT_FLASH_DURATION = 0.15;  // seconds
const IMPACT_FLASH_ALPHA    = 0.3;   // starting opacity

const TRAIL_POOL_SIZE = 300;
const TRAIL_SHIP_COLORS = ['#FF6600', '#FF9900', '#FFCC00'];
const TRAIL_SHIP_LIFE_MIN = 0.3;
const TRAIL_SHIP_LIFE_MAX = 0.5;
const TRAIL_SHIP_SPEED_MIN = 40;
const TRAIL_SHIP_SPEED_MAX = 80;
const TRAIL_SHIP_CONE = Math.PI / 6;         // 30 deg half-angle, cone opposite thrust
const TRAIL_SHIP_COUNT = 3;
const TRAIL_BULLET_LIFE = 0.15;
const TRAIL_ASTEROID_COUNTS = [30, 20, 10];  // indexed by sizeIndex (large/med/small)
const TRAIL_ASTEROID_SPEED_MIN = 20;
const TRAIL_ASTEROID_SPEED_MAX = 100;
const TRAIL_ASTEROID_LIFE_MIN = 0.3;
const TRAIL_ASTEROID_LIFE_MAX = 0.8;
const TRAIL_UFO_COUNT = 25;
const EXPLOSION_RING_EXPAND = 200;           // px/s radius growth
const EXPLOSION_RING_LIFE = 0.4;

// Feature 005 — Special Asteroid Types
const CRYSTAL_SPEED_MULT      = 1.2;
const IRON_SPEED_MULT         = 0.8;
const VOLATILE_AOE_RADIUS     = 120;
const IRON_HP                 = 3;
const IRON_FLASH_DURATION     = 0.05;
const IRON_SPARK_COUNT        = 8;
const IRON_SPARK_SPEED_MIN    = 80;
const IRON_SPARK_SPEED_MAX    = 150;
const IRON_SPARK_LIFE         = 0.2;
const VOLATILE_PARTICLE_COUNT = 40;
const CRYSTAL_TYPE_CHANCE     = 0.10;
const VOLATILE_TYPE_CHANCE    = 0.10;
const IRON_TYPE_CHANCE        = 0.05;
const SPECIAL_TYPES_MIN_WAVE  = 3;
const CRYSTAL_SCORE_MULT      = 1.5;
const VOLATILE_SCORE_MULT     = 2.0;
const IRON_SCORE_MULT         = 2.0;

// Feature 006 — Chromatic Kill Flash
const KILL_FLASH_PALETTE = ['#FF004D','#00FFCE','#FFD700','#FF6EFF','#29ADFF','#00FF44','#FF7744','#FFFFFF'];
const KILL_FLASH_RING_DURATION = 0.35;
const KILL_FLASH_RADIUS_LARGE = 160, KILL_FLASH_RADIUS_MEDIUM = 120, KILL_FLASH_RADIUS_SMALL = 80, KILL_FLASH_RADIUS_UFO = 100;
const KILL_FLASH_LINE_WIDTH_START = 3, KILL_FLASH_LINE_WIDTH_END = 0.5;
const AFTERIMAGE_HOLD = 0.1, AFTERIMAGE_SHRINK = 0.25, AFTERIMAGE_ALPHA_START = 0.9;
const KILL_FLASH_COMBO_WINDOW = 0.3, KILL_FLASH_COMBO_STEP = 0.10, KILL_FLASH_COMBO_MAX = 0.50;
const KILL_FLASH_MAX_RINGS = 30, KILL_FLASH_MAX_LINES = 60;
const KILL_FLASH_PING_FREQ_MIN = 800, KILL_FLASH_PING_FREQ_MAX = 1600, KILL_FLASH_PING_DURATION = 0.035, KILL_FLASH_PING_GAIN = 0.08;

// Feature 007 — Ship Reactive Glow and Aura
const AURA_IDLE_RADIUS      = 20;
const AURA_ACTIVE_RADIUS    = 35;
const AURA_IDLE_ALPHA       = 0.04;
const AURA_ACTIVE_ALPHA     = 0.12;
const AURA_THRUST_COLOR     = '#00CCFF';
const AURA_FIRE_COLOR       = '#FF8800';
const AURA_PULSE_HZ         = 8;
const ACTIVITY_RISE_RATE    = 3.0;
const ACTIVITY_DECAY_RATE   = 1.2;
const ACTIVITY_FIRE_ADD     = 0.15;
const FLARE_LEN_MIN         = 12;
const FLARE_LEN_MAX         = 20;
const MUZZLE_FLASH_DURATION = 0.033;
const FIRE_COLOR_DECAY_RATE = 2.4;
const THRUST_NOISE_FREQ     = 300;
const THRUST_NOISE_GAIN     = 0.03;
const FIRE_CLICK_FREQ       = 2000;
const FIRE_CLICK_DURATION   = 0.01;
const FIRE_CLICK_GAIN       = 0.04;

// Feature 008 — Asteroid Fracture Lines
const FRACTURE_LINE_COUNTS      = [3, 2, 1];
const CRACK_ANIM_DURATION       = 0.15;
const CRACK_FLASH_DURATION      = 0.05;
const CRACK_SPLIT_DISTANCE      = 4;
const DUST_PARTICLE_COUNT_MIN   = 8;
const DUST_PARTICLE_COUNT_MAX   = 15;
const DUST_SPEED_MIN            = 5;
const DUST_SPEED_MAX            = 20;
const DUST_COLOR                = '#888888';
const DUST_ALPHA                = 0.3;
const DUST_LIFE_MIN             = 0.8;
const DUST_LIFE_MAX             = 1.5;
const CRACK_SOUND_DURATION      = 0.04;
const CRACK_SOUND_FREQ          = 1500;
const CRACK_SOUND_GAIN          = 0.07;
const SPLIT_SOUND_DURATION      = 0.08;
const SPLIT_SOUND_FREQ          = 400;
const SPLIT_SOUND_GAIN          = 0.06;
const IRON_FRACTURE_ALPHAS      = [0.3, 0.6];

// Feature 009 — Bullet Trail and Impact Sparks
const BULLET_TRAIL_SEG_LIFE         = 0.2;
const BULLET_TRAIL_SEG_MAX          = 8;
const BULLET_TRAIL_SEG_ALPHA_START  = 0.6;
const BULLET_TRAIL_LINE_WIDTH       = 1.5;
const BULLET_TRAIL_COLOR_PLAYER     = '#00CCFF';
const BULLET_TRAIL_COLOR_UFO        = '#FF4444';
const IMPACT_SPARK_COUNT            = 8;
const IMPACT_SPARK_LIFE             = 0.15;
const IMPACT_SPARK_SPEED_MIN        = 100;
const IMPACT_SPARK_SPEED_MAX        = 200;
const IMPACT_SPARK_LEN_MIN          = 6;
const IMPACT_SPARK_LEN_MAX          = 12;
const IMPACT_SPARK_CONE             = Math.PI / 3;
const IMPACT_SPARK_COLOR_ASTEROID   = '#FFD700';
const IMPACT_SPARK_COLOR_UFO        = '#44FF88';
const IMPACT_SPARK_POOL_SIZE        = 80;
const IMPACT_SPARK_WHITE_THRESHOLD  = 0.016;
const IMPACT_TICK_DURATION          = 0.015;
const IMPACT_TICK_GAIN              = 0.05;
const IMPACT_TICK_FREQ_ASTEROID     = 1800;
const IMPACT_TICK_FREQ_UFO          = 2200;
const GRAZE_CHECK_MULT              = 1.5;
const GRAZE_RING_LIFE               = 0.2;
const GRAZE_RING_ASTEROID_EXTRA     = 10;
const GRAZE_RING_SHIP_RADIUS        = 25;
const GRAZE_RING_ASTEROID_ALPHA     = 0.5;
const GRAZE_RING_SHIP_ALPHA         = 0.3;
const GRAZE_COOLDOWN                = 1.0;
const GRAZE_ZING_FREQ_START         = 1000;
const GRAZE_ZING_FREQ_END           = 2000;
const GRAZE_ZING_DURATION           = 0.06;
const GRAZE_ZING_GAIN               = 0.04;

// Feature 010 — Chain Lightning Weapon
const LIGHTNING_CHARGE_MAX              = 100;
const LIGHTNING_CHARGE_PER_KILL         = 10;
const LIGHTNING_FIRST_RANGE             = 250;
const LIGHTNING_CHAIN_RANGE             = 150;
const LIGHTNING_MAX_CHAINS              = 5;
const LIGHTNING_BOLT_DURATION           = 0.3;
const LIGHTNING_BOLT_FADE_START         = 0.2;     // bolt starts fading at t=0.2
const LIGHTNING_CHAIN_STAGGER           = 0.05;    // seconds between each link appearing
const LIGHTNING_HARMLESS_LENGTH         = 80;
const LIGHTNING_VERT_COUNT_MIN          = 6;
const LIGHTNING_VERT_COUNT_MAX          = 10;
const LIGHTNING_JITTER                  = 12;      // ±px perpendicular displacement
const LIGHTNING_REGEN_FRAMES            = 2;       // regenerate verts every N frames
const LIGHTNING_NODE_RADIUS             = 6;
const LIGHTNING_NODE_DURATION           = 0.15;
const LIGHTNING_PRIMARY_LINE_WIDTH      = 2;
const LIGHTNING_FORK_LINE_WIDTH         = 1;
const LIGHTNING_FORK_CHANCE             = 0.4;
const LIGHTNING_FORK_LENGTH_MIN         = 15;
const LIGHTNING_FORK_LENGTH_MAX         = 25;
const LIGHTNING_FIRE_NOISE_DURATION     = 0.2;
const LIGHTNING_FIRE_NOISE_GAIN         = 0.08;
const LIGHTNING_FIRE_SWEEP_GAIN         = 0.05;
const LIGHTNING_FIRE_SWEEP_START        = 3000;
const LIGHTNING_FIRE_SWEEP_END          = 800;
const LIGHTNING_SNAP_FREQ               = 2000;
const LIGHTNING_SNAP_DURATION           = 0.015;
const LIGHTNING_SNAP_GAIN               = 0.04;
const LIGHTNING_HARMLESS_NOISE_DURATION = 0.08;
const LIGHTNING_HARMLESS_NOISE_GAIN     = 0.04;
const LIGHTNING_HUD_WIDTH               = 8;
const LIGHTNING_HUD_HEIGHT              = 80;
const LIGHTNING_HUD_PULSE_HZ            = 3;

// Feature 011 — Asteroid Swarm Waves
const SWARM_MEMBER_RADIUS           = 8;
const SWARM_LEADER_RADIUS           = 12;
const SWARM_SPEED_MIN               = 100;
const SWARM_SPEED_MAX               = 140;
const SWARM_MEMBER_COUNT_MIN        = 8;
const SWARM_MEMBER_COUNT_MAX        = 12;
const SWARM_SCORE_MEMBER            = 150;
const SWARM_SCORE_LEADER            = 500;
const SWARM_SCORE_CLEARED           = 2000;
const SWARM_SPAWN_CHANCE            = 0.30;
const SWARM_SPAWN_MIN_WAVE          = 4;
const SWARM_SPAWN_DELAY             = 15;        // seconds into wave before swarm spawns
const SWARM_SPAWN_COOLDOWN          = 10;        // seconds cooldown between swarms
const SWARM_LINE_SPACING            = 25;        // px between members in line formation
const SWARM_CIRCLE_RADIUS           = 40;        // px orbit radius for circle formation
const SWARM_CIRCLE_ROT_SPEED        = 120 * Math.PI / 180;  // 120 deg/s
const SWARM_V_ANGLE                 = 30 * Math.PI / 180;   // 30 deg trailing angle
const SWARM_PULSE_HZ                = 2;
const SWARM_PULSE_ALPHA_MIN         = 0.7;
const SWARM_PULSE_ALPHA_MAX         = 1.0;
const SWARM_SCATTER_SPEED_MIN       = 60;
const SWARM_SCATTER_SPEED_MAX       = 120;
const SWARM_SCATTER_TRAIL_COUNT     = 3;
const SWARM_SCATTER_TRAIL_LIFE      = 0.2;
const SWARM_SCATTER_TRAIL_DURATION  = 0.5;
const SWARM_CLEARED_TEXT_LIFE       = 1.5;
const SWARM_COLOR_MEMBER            = '#FF8800';
const SWARM_COLOR_LEADER            = '#FF2200';
const SWARM_ENTRANCE_FREQS          = [150, 155, 160];
const SWARM_ENTRANCE_GAIN           = 0.03;
const SWARM_ENTRANCE_FADE_IN        = 0.5;
const SWARM_ENTRANCE_FADE_OUT       = 0.3;
const SWARM_LEADER_NOISE_DURATION   = 0.06;
const SWARM_LEADER_NOISE_GAIN       = 0.07;
const SWARM_LEADER_NOISE_FREQ       = 2500;
const SWARM_LEADER_SWEEP_DURATION   = 0.2;
const SWARM_LEADER_SWEEP_START      = 1000;
const SWARM_LEADER_SWEEP_END        = 200;
const SWARM_LEADER_SWEEP_GAIN       = 0.05;
const SWARM_CLEARED_NOTES           = [523.25, 587.33, 659.25, 783.99, 1046.5]; // C5,D5,E5,G5,C6
const SWARM_CLEARED_NOTE_DURATION   = 0.04;
const SWARM_CLEARED_NOTE_GAIN       = 0.06;

// =============================================================================
// Mutable game state — NOT accessed by exported pure functions
// =============================================================================

let WIDTH  = 800;
let HEIGHT = 600;

let canvas  = null;
let ctx     = null;

let gameState    = 'ATTRACT';
let score        = 0;
let highScore    = 0;
let lives        = 0;
let level        = 0;
let coinInserted = false;

let ship            = null;
let asteroids       = [];
let bullets         = [];
let particles       = [];
let trailPool       = [];
let trailPoolHead   = 0;
let explosionRings  = [];
let bulletTrailTick = 0;
let ufo             = null;
let ufoSpawnTimer   = 0;
let attractAsteroids = [];
let powerups         = [];

let keys         = {};
let lastTime     = 0;
let gameOverTimer = 0;
let blinkTimer   = 0;
let spaceWasDown = false;   // one-shot guard for fire

let shakeIntensity   = 0;
let impactFlashTimer = 0;

let killFlashRings = [];
let afterimageLines = [];
let killComboTimer = 0;
let killComboBonus = 0;

let impactSparks = [];
let impactSparksHead = 0;
let grazeGlows = [];
let grazeAsteroidCooldowns = new Map();
let orphanedBulletTrailSegs = [];
let _asteroidIdCounter = 0;

let lightningBolts = [];
let lightningNodes = [];
let eWasDown = false;

// Feature 011 — Swarm state
let activeSwarmFormation  = null;
let swarmSpawnTimer       = 0;
let swarmCooldownTimer    = 0;
let swarmEntranceOscs     = null;
let swarmEntranceGainNode = null;
let swarmClearedTexts     = [];

// =============================================================================
// Audio
// =============================================================================

let audioCtx        = null;
let thrustOsc       = null;
let thrustNoiseNode = null;
let thrustNoiseGain = null;
let saucerInt       = null;

function initAudio() {
    if (audioCtx) return;
    try {
        // eslint-disable-next-line new-cap
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (_) { /* unsupported */ }
}

function playTone(frequency, type, duration, gainVal) {
    if (!audioCtx) return;
    try {
        const osc  = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || 'square';
        osc.frequency.value = frequency;
        gain.gain.value = gainVal || 0.3;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
}

function playNoiseBurst(duration, gainVal, lpFreq) {
    if (!audioCtx) return;
    try {
        const bufSize = Math.floor(audioCtx.sampleRate * duration);
        const buf     = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data    = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src  = audioCtx.createBufferSource();
        src.buffer = buf;
        const gain = audioCtx.createGain();
        gain.gain.value = gainVal || 0.25;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        if (lpFreq) {
            const filt = audioCtx.createBiquadFilter();
            filt.type = 'lowpass';
            filt.frequency.value = lpFreq;
            src.connect(filt);
            filt.connect(gain);
        } else {
            src.connect(gain);
        }
        gain.connect(audioCtx.destination);
        src.start();
    } catch (_) {}
}

function startThrustSound() {
    if (!audioCtx || thrustOsc) return;
    try {
        thrustOsc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        thrustOsc.type = 'sawtooth';
        thrustOsc.frequency.value = 80;
        gain.gain.value = 0.12;
        thrustOsc.connect(gain);
        gain.connect(audioCtx.destination);
        thrustOsc.start();
    } catch (_) { thrustOsc = null; }
    // Bandpass noise layer for richer thrust texture
    try {
        const bufSize = Math.floor(audioCtx.sampleRate * 0.5);
        const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = THRUST_NOISE_FREQ;
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.value = THRUST_NOISE_GAIN;
        src.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);
        src.start();
        thrustNoiseNode = src;
        thrustNoiseGain = noiseGain;
    } catch (_) {}
}

function stopThrustSound() {
    if (!thrustOsc) return;
    try { thrustOsc.stop(); } catch (_) {}
    thrustOsc = null;
    try { thrustNoiseNode.stop(); } catch (_) {}
    thrustNoiseNode = null;
    thrustNoiseGain = null;
}

function startSaucerSound() {
    if (!audioCtx || saucerInt) return;
    let tog = false;
    saucerInt = setInterval(() => {
        if (!audioCtx) return;
        try {
            const osc  = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.frequency.value = tog ? 440 : 220;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
            tog = !tog;
        } catch (_) {}
    }, 200);
}

function stopSaucerSound() {
    if (saucerInt) { clearInterval(saucerInt); saucerInt = null; }
}

function playFireSound() {
    playTone(800, 'square', 0.05, 0.3);
    playTone(FIRE_CLICK_FREQ, 'triangle', FIRE_CLICK_DURATION, FIRE_CLICK_GAIN);
}
function playAsteroidExplosion()  { playNoiseBurst(0.3, 0.3, 2000); }
function playShipExplosion()      { playNoiseBurst(0.8, 0.4, 800); }

function playPowerUpCollect() {
    if (!audioCtx) return;
    playTone(523, 'square', 0.05, 0.25);
    setTimeout(() => playTone(659, 'square', 0.05, 0.25), 50);
    setTimeout(() => playTone(784, 'square', 0.05, 0.25), 100);
}

function playShieldBreak() {
    if (!audioCtx) return;
    playNoiseBurst(0.1, 0.3);
}

function playCrystalShatter() {
    if (!audioCtx) return;
    try {
        const bufSize = Math.floor(audioCtx.sampleRate * 0.2);
        const buf     = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data    = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src  = audioCtx.createBufferSource();
        src.buffer = buf;
        const filt = audioCtx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 3000;
        filt.Q.value = 1.0;
        const gain = audioCtx.createGain();
        gain.gain.value = 0.3;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
        src.connect(filt);
        filt.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
    } catch (_) {}
}

function playVolatileExplosion() {
    if (!audioCtx) return;
    playTone(80, 'sine', 0.4, 0.45);
    setTimeout(() => playNoiseBurst(0.3, 0.3), 100);
}

function playIronHit() {
    playTone(800, 'square', 0.05, 0.35);
}

function playNoiseBandpass(duration, gainVal, bpFreq) {
    if (!audioCtx) return;
    try {
        const bufSize = Math.floor(audioCtx.sampleRate * duration);
        const buf     = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data    = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src  = audioCtx.createBufferSource();
        src.buffer = buf;
        const gain = audioCtx.createGain();
        gain.gain.value = gainVal || 0.25;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        const filt = audioCtx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = bpFreq;
        src.connect(filt);
        filt.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
    } catch (_) {}
}

function playCrackSound() {
    playNoiseBandpass(CRACK_SOUND_DURATION, CRACK_SOUND_GAIN, CRACK_SOUND_FREQ);
}

function playSplitSound() {
    playNoiseBandpass(SPLIT_SOUND_DURATION, SPLIT_SOUND_GAIN, SPLIT_SOUND_FREQ);
}

function playImpactTick(freq) {
    playTone(freq, 'triangle', IMPACT_TICK_DURATION, IMPACT_TICK_GAIN);
}

function playGrazeZing() {
    if (!audioCtx) return;
    try {
        const osc  = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(GRAZE_ZING_FREQ_START, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(GRAZE_ZING_FREQ_END, audioCtx.currentTime + GRAZE_ZING_DURATION);
        gain.gain.value = GRAZE_ZING_GAIN;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + GRAZE_ZING_DURATION);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + GRAZE_ZING_DURATION);
    } catch (_) {}
}

function playKillFlashPing() {
    playTone(
        KILL_FLASH_PING_FREQ_MIN + Math.random() * (KILL_FLASH_PING_FREQ_MAX - KILL_FLASH_PING_FREQ_MIN),
        'sine', KILL_FLASH_PING_DURATION, KILL_FLASH_PING_GAIN
    );
}

function playLightningFireSound() {
    playNoiseBurst(LIGHTNING_FIRE_NOISE_DURATION, LIGHTNING_FIRE_NOISE_GAIN);
    if (!audioCtx) return;
    try {
        const osc  = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(LIGHTNING_FIRE_SWEEP_START, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(LIGHTNING_FIRE_SWEEP_END, audioCtx.currentTime + LIGHTNING_FIRE_NOISE_DURATION);
        gain.gain.value = LIGHTNING_FIRE_SWEEP_GAIN;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + LIGHTNING_FIRE_NOISE_DURATION);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + LIGHTNING_FIRE_NOISE_DURATION);
    } catch (_) {}
}

function playLightningSnapSound(delaySeconds) {
    setTimeout(() => playTone(LIGHTNING_SNAP_FREQ, 'square', LIGHTNING_SNAP_DURATION, LIGHTNING_SNAP_GAIN), delaySeconds * 1000);
}

function playLightningHarmlessSound() {
    playNoiseBurst(LIGHTNING_HARMLESS_NOISE_DURATION, LIGHTNING_HARMLESS_NOISE_GAIN);
}

// Feature 011 — Swarm audio
function startSwarmEntranceSound() {
    if (!audioCtx || swarmEntranceOscs) return;
    try {
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(SWARM_ENTRANCE_GAIN, audioCtx.currentTime + SWARM_ENTRANCE_FADE_IN);
        gainNode.connect(audioCtx.destination);
        swarmEntranceGainNode = gainNode;
        swarmEntranceOscs = SWARM_ENTRANCE_FREQS.map(freq => {
            const osc = audioCtx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;
            osc.connect(gainNode);
            osc.start();
            return osc;
        });
    } catch (_) { swarmEntranceOscs = null; swarmEntranceGainNode = null; }
}

function stopSwarmEntranceSound() {
    if (!swarmEntranceOscs || !audioCtx) { swarmEntranceOscs = null; swarmEntranceGainNode = null; return; }
    try {
        const g = swarmEntranceGainNode;
        g.gain.setValueAtTime(g.gain.value, audioCtx.currentTime);
        g.gain.linearRampToValueAtTime(0, audioCtx.currentTime + SWARM_ENTRANCE_FADE_OUT);
        const oscs = swarmEntranceOscs;
        setTimeout(() => { oscs.forEach(o => { try { o.stop(); } catch (_) {} }); }, (SWARM_ENTRANCE_FADE_OUT + 0.05) * 1000);
    } catch (_) {}
    swarmEntranceOscs = null;
    swarmEntranceGainNode = null;
}

function playSwarmLeaderDestroySound() {
    if (!audioCtx) return;
    // White noise burst, bandpass 2500Hz
    playNoiseBandpass(SWARM_LEADER_NOISE_DURATION, SWARM_LEADER_NOISE_GAIN, SWARM_LEADER_NOISE_FREQ);
    // Descending sine sweep
    try {
        const osc  = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(SWARM_LEADER_SWEEP_START, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(SWARM_LEADER_SWEEP_END, audioCtx.currentTime + SWARM_LEADER_SWEEP_DURATION);
        gain.gain.value = SWARM_LEADER_SWEEP_GAIN;
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + SWARM_LEADER_SWEEP_DURATION);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + SWARM_LEADER_SWEEP_DURATION);
    } catch (_) {}
}

function playSwarmClearedSound() {
    if (!audioCtx) return;
    SWARM_CLEARED_NOTES.forEach((freq, i) => {
        setTimeout(() => playTone(freq, 'sine', SWARM_CLEARED_NOTE_DURATION, SWARM_CLEARED_NOTE_GAIN),
            i * SWARM_CLEARED_NOTE_DURATION * 1000);
    });
}

// =============================================================================
// Pure functions — exported for testing; take all needed data as parameters
// =============================================================================

function getKillFlashColor(roll) {
    return KILL_FLASH_PALETTE[Math.floor(roll * KILL_FLASH_PALETTE.length)];
}

function getKillFlashBaseRadius(sizeIndex) {
    if (sizeIndex === 0) return KILL_FLASH_RADIUS_LARGE;
    if (sizeIndex === 1) return KILL_FLASH_RADIUS_MEDIUM;
    if (sizeIndex === 2) return KILL_FLASH_RADIUS_SMALL;
    return KILL_FLASH_RADIUS_UFO;
}

function getKillFlashBonusRadius(baseRadius, comboBonus) {
    return baseRadius * (1 + Math.min(comboBonus, KILL_FLASH_COMBO_MAX));
}

function getNextComboBonus(currentBonus, comboTimer) {
    if (comboTimer > 0) return Math.min(currentBonus + KILL_FLASH_COMBO_STEP, KILL_FLASH_COMBO_MAX);
    return 0;
}

/**
 * Update ship activity level based on thrusting state and elapsed time.
 * @param {number} activity  current level [0.0, 1.0]
 * @param {boolean} thrusting
 * @param {number} dt  seconds
 * @returns {number} new activity level clamped to [0.0, 1.0]
 */
function updateShipActivity(activity, thrusting, dt) {
    if (!Number.isFinite(activity)) activity = 0;
    if (thrusting) return Math.min(1.0, activity + ACTIVITY_RISE_RATE * dt);
    return Math.max(0.0, activity - ACTIVITY_DECAY_RATE * dt);
}

/**
 * Add fire impulse to activity level, clamped at 1.0.
 * @param {number} activity
 * @returns {number}
 */
function addFireActivity(activity) {
    if (!Number.isFinite(activity)) activity = 0;
    return Math.max(0.0, Math.min(1.0, activity + ACTIVITY_FIRE_ADD));
}

/**
 * Screen-wrap a position. Wraps at < 0 and >= width/height boundaries.
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @returns {{ x: number, y: number }}
 */
function wrapPosition(x, y, width, height) {
    if (x < 0)        x = width;
    else if (x >= width)  x = 0;
    if (y < 0)        y = height;
    else if (y >= height) y = 0;
    return { x, y };
}

/**
 * Axis-aligned circle collision — returns true iff distance < r1 + r2 (strict).
 */
function circleCollide(ax, ay, ar, bx, by, br) {
    const dx = ax - bx;
    const dy = ay - by;
    return (dx * dx + dy * dy) < (ar + br) * (ar + br);
}

/**
 * Generate jagged vertex offsets for an asteroid polygon.
 */
function generateAsteroidVerts(radius) {
    const n = ASTEROID_VERTS_MIN +
              Math.floor(Math.random() * (ASTEROID_VERTS_MAX - ASTEROID_VERTS_MIN + 1));
    const verts = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = radius * (1 + (Math.random() * 2 - 1) * ASTEROID_JAGGEDNESS);
        verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return verts;
}

/**
 * Generate sharp, angular crystal vertices using bimodal alternating radii.
 * Even indices → outer spike (1.1r), odd indices → inner notch (0.55r), ±8% jitter.
 */
function generateCrystalVerts(radius) {
    const n = ASTEROID_VERTS_MIN +
              Math.floor(Math.random() * (ASTEROID_VERTS_MAX - ASTEROID_VERTS_MIN + 1));
    const verts = [];
    for (let i = 0; i < n; i++) {
        const a    = (i / n) * Math.PI * 2;
        const base = (i % 2 === 0) ? radius * 1.1 : radius * 0.55;
        const r    = base * (1 + (Math.random() * 2 - 1) * 0.08);
        verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return verts;
}

/**
 * Returns the number of fracture lines for an asteroid at the given sizeIndex.
 * @param {number} sizeIndex  0=large, 1=medium, 2=small
 * @returns {number}
 */
function getFractureLineCount(sizeIndex) {
    return FRACTURE_LINE_COUNTS[sizeIndex];
}

/**
 * Linearly interpolate a point on the asteroid polygon perimeter.
 * @param {object[]} verts  polygon vertices
 * @param {number} edgeIndex  edge start index
 * @param {number} t  interpolation factor [0,1]
 * @returns {{x:number, y:number}}
 */
function interpolatePerimeterPoint(verts, edgeIndex, t) {
    if (!verts || verts.length === 0) return { x: 0, y: 0 };
    const a = verts[edgeIndex % verts.length];
    const b = verts[(edgeIndex + 1) % verts.length];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/**
 * Generate `count` fracture lines as chords across an asteroid polygon.
 * @param {object[]} verts  polygon vertices (may be null/empty — returns [])
 * @param {number} count    number of lines; <= 0 or negative returns []
 * @returns {{p1:{x,y}, p2:{x,y}}[]}
 */
function generateFractureLines(verts, count) {
    if (!verts || verts.length === 0 || count <= 0) return [];
    const lines = [];
    for (let i = 0; i < count; i++) {
        const e1 = Math.floor(Math.random() * verts.length);
        const t1 = Math.random();
        const e2 = Math.floor(Math.random() * verts.length);
        const t2 = Math.random();
        lines.push({
            p1: interpolatePerimeterPoint(verts, e1, t1),
            p2: interpolatePerimeterPoint(verts, e2, t2)
        });
    }
    return lines;
}

/**
 * Returns the fracture-line alpha for an iron asteroid based on current HP.
 * hp=2 (one hit taken) → 0.3; hp=1 (two hits taken) → 0.6; else → 0.
 * @param {number} hp
 * @returns {number}
 */
function getIronFractureAlpha(hp) {
    if (hp === 2) return 0.3;
    if (hp === 1) return 0.6;
    return 0;
}

/**
 * Interpolate bullet trail color from white (#FFFFFF) to target color at ratio t.
 * @param {boolean} isUFO  true → target #FF4444; false → target #00CCFF
 * @param {number}  t      0 = white (fresh), 1 = full target color
 * @returns {string} lowercase hex color '#rrggbb'
 */
function getBulletTrailColor(isUFO, t) {
    // Clamp t to [0, 1] and guard against NaN to prevent corrupt hex output.
    const tc  = (isNaN(t) || t < 0) ? 0 : (t > 1 ? 1 : t);
    const hex = isUFO ? BULLET_TRAIL_COLOR_UFO : BULLET_TRAIL_COLOR_PLAYER;
    const tr  = parseInt(hex.slice(1, 3), 16);
    const tg  = parseInt(hex.slice(3, 5), 16);
    const tb  = parseInt(hex.slice(5, 7), 16);
    const r   = Math.round(255 + (tr - 255) * tc);
    const g   = Math.round(255 + (tg - 255) * tc);
    const b   = Math.round(255 + (tb - 255) * tc);
    return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('');
}

/**
 * Returns true when the ship is in the graze zone around an asteroid:
 * inside GRAZE_CHECK_MULT * ar but outside (shipR + ar).
 */
function checkGraze(shipX, shipY, shipR, ax, ay, ar) {
    // A non-positive asteroid radius is nonsensical; reject immediately.
    if (ar <= 0) return false;
    const dist2 = (shipX - ax) ** 2 + (shipY - ay) ** 2;
    return dist2 < (GRAZE_CHECK_MULT * ar) ** 2 && dist2 >= (shipR + ar) ** 2;
}

// Feature 010 — Chain Lightning Weapon pure functions

/**
 * Returns updated lightning charge after a kill. Clamps to LIGHTNING_CHARGE_MAX.
 * Does nothing outside of active game (attract mode etc.).
 */
function getLightningChargeAfterKill(currentCharge, inGame) {
    if (!inGame) return currentCharge;
    const charge = Number.isFinite(currentCharge) ? currentCharge : 0;
    return Math.min(charge + LIGHTNING_CHARGE_PER_KILL, LIGHTNING_CHARGE_MAX);
}

/**
 * Generate jagged vertices along a line segment from (sx, sy) to (tx, ty).
 * Returns `count` interior vertices displaced \u00b1LIGHTNING_JITTER perpendicularly.
 */
function calcLightningJaggedVerts(sx, sy, tx, ty, count) {
    const dx  = tx - sx;
    const dy  = ty - sy;
    const len = Math.hypot(dx, dy) || 1;
    // Perpendicular unit vector
    const px = -dy / len;
    const py =  dx / len;
    const verts = [];
    for (let i = 0; i < count; i++) {
        const t      = (i + 1) / (count + 1);
        const jitter = (Math.random() * 2 - 1) * LIGHTNING_JITTER;
        verts.push({
            x: sx + dx * t + px * jitter,
            y: sy + dy * t + py * jitter
        });
    }
    return verts;
}

/**
 * Returns true when the lightning weapon can be fired.
 */
function canFireLightning(charge, shipDead, inGame) {
    return inGame && !shipDead && charge >= LIGHTNING_CHARGE_MAX;
}

/**
 * Greedy chain-target finder for the lightning weapon.
 * Returns ordered array of { x, y, isUFO, ref }.
 */
function findLightningTargets(shipX, shipY, asteroidsArr, ufoOrNull, firstRange, chainRange, maxChains) {
    const candidates = [];
    for (const a of asteroidsArr) {
        candidates.push({ x: a.x, y: a.y, isUFO: false, ref: a });
    }
    if (ufoOrNull) {
        candidates.push({ x: ufoOrNull.x, y: ufoOrNull.y, isUFO: true, ref: ufoOrNull });
    }

    const targets = [];
    const used    = new Set();

    // Step 1: nearest candidate within firstRange of ship
    let nearest     = null;
    let nearestDist = Infinity;
    for (const c of candidates) {
        const dist = Math.hypot(c.x - shipX, c.y - shipY);
        if (dist < firstRange && dist < nearestDist) {
            nearestDist = dist;
            nearest     = c;
        }
    }
    if (!nearest) return [];
    targets.push(nearest);
    used.add(nearest.ref);

    // Step 2: greedily chain from last target
    while (targets.length < maxChains) {
        const last      = targets[targets.length - 1];
        let nextTarget  = null;
        let nextDist    = Infinity;
        for (const c of candidates) {
            if (used.has(c.ref)) continue;
            const dist = Math.hypot(c.x - last.x, c.y - last.y);
            if (dist < chainRange && dist < nextDist) {
                nextDist   = dist;
                nextTarget = c;
            }
        }
        if (!nextTarget) break;
        targets.push(nextTarget);
        used.add(nextTarget.ref);
    }

    return targets;
}

// Feature 011 — Swarm pure functions

/**
 * Generate a compact 5-vertex polygon for a swarm asteroid.
 * @param {number} radius  base radius (8 for member, 12 for leader)
 * @returns {{x:number, y:number}[]}
 */
function generateSwarmAsteroidVerts(radius) {
    const n = 5;
    const verts = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = radius * (1 + (Math.random() * 2 - 1) * 0.1);
        verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return verts;
}

/**
 * Compute position offset vectors for each swarm member in the given formation pattern.
 * Index 0 = leader, always at {x:0, y:0}.
 * @param {'v'|'line'|'circle'} pattern
 * @param {number} count  total member count including leader
 * @param {number} travelAngle  direction of travel in radians
 * @returns {{x:number, y:number}[]}
 */
function calcSwarmMemberOffsets(pattern, count, travelAngle) {
    if (count <= 0) return [];
    const offsets = [];
    offsets.push({ x: 0, y: 0 });  // leader

    const cos = Math.cos(travelAngle);
    const sin = Math.sin(travelAngle);

    if (pattern === 'line') {
        for (let i = 1; i < count; i++) {
            // Members trail directly behind the leader
            offsets.push({ x: -i * SWARM_LINE_SPACING * cos, y: -i * SWARM_LINE_SPACING * sin });
        }
    } else if (pattern === 'v') {
        // Left and right wings angled 30 deg off the trailing direction
        const leftAngle  = travelAngle + Math.PI + SWARM_V_ANGLE;
        const rightAngle = travelAngle + Math.PI - SWARM_V_ANGLE;
        const leftCos  = Math.cos(leftAngle);
        const leftSin  = Math.sin(leftAngle);
        const rightCos = Math.cos(rightAngle);
        const rightSin = Math.sin(rightAngle);
        const remaining = count - 1;
        for (let i = 0; i < remaining; i++) {
            const step = Math.floor(i / 2) + 1;
            if (i % 2 === 0) {
                // left wing
                offsets.push({ x: step * SWARM_LINE_SPACING * leftCos, y: step * SWARM_LINE_SPACING * leftSin });
            } else {
                // right wing
                offsets.push({ x: step * SWARM_LINE_SPACING * rightCos, y: step * SWARM_LINE_SPACING * rightSin });
            }
        }
    } else { // 'circle'
        const n = count - 1;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            offsets.push({ x: SWARM_CIRCLE_RADIUS * Math.cos(a), y: SWARM_CIRCLE_RADIUS * Math.sin(a) });
        }
    }
    return offsets;
}

/**
 * Score for destroying a swarm member.
 * @param {boolean} isLeader
 * @returns {number}
 */
function getSwarmMemberScore(isLeader) {
    return isLeader ? SWARM_SCORE_LEADER : SWARM_SCORE_MEMBER;
}

/**
 * Returns true if a swarm formation should spawn.
 * @param {number}  level
 * @param {number}  roll          random [0,1)
 * @param {boolean} hasActiveSwarm
 * @param {boolean} isBossWave
 * @param {boolean} timerReady    true when spawn timer <= 0 and cooldown <= 0
 * @returns {boolean}
 */
function shouldSpawnSwarm(level, roll, hasActiveSwarm, isBossWave, timerReady) {
    return level >= SWARM_SPAWN_MIN_WAVE &&
           !hasActiveSwarm &&
           !isBossWave &&
           timerReady &&
           roll < SWARM_SPAWN_CHANCE;
}

// =============================================================================
// Asteroid spawning helpers
// =============================================================================

/**
 * Construct a new asteroid object. vx/vy are optional; random velocity used if omitted.
 * @param {string} [type='normal'] - 'normal' | 'crystal' | 'volatile' | 'iron'
 */
function makeAsteroid(x, y, sizeIndex, vx, vy, type = 'normal') {
    const radius = ASTEROID_SIZES[sizeIndex];
    let avx = vx;
    let avy = vy;
    if (avx === undefined || avy === undefined) {
        let speed = ASTEROID_SPEED_MIN +
                    Math.random() * (ASTEROID_SPEED_MAX - ASTEROID_SPEED_MIN);
        if (type === 'crystal') speed *= CRYSTAL_SPEED_MULT;
        else if (type === 'iron') speed *= IRON_SPEED_MULT;
        const a = Math.random() * Math.PI * 2;
        avx = Math.cos(a) * speed;
        avy = Math.sin(a) * speed;
    }
    const verts = type === 'crystal' ? generateCrystalVerts(radius) : generateAsteroidVerts(radius);
    const fractureLines = generateFractureLines(verts, getFractureLineCount(sizeIndex));
    return {
        x, y,
        vx: avx, vy: avy,
        sizeIndex,
        radius,
        type,
        verts,
        angle: 0,
        rotSpeed: (Math.random() - 0.5) * 2,
        hp: type === 'iron' ? IRON_HP : 1,
        flashTimer: 0,
        fractureLines,
        cracking: false,
        crackTimer: 0,
        id: ++_asteroidIdCounter
    };
}

/**
 * Remove `asteroid` from `asteroidsArr` and, if not smallest size, push 2 smaller children.
 * @param {object} asteroid
 * @param {object[]} asteroidsArr
 * @returns {object[]} new array
 */
function splitAsteroid(asteroid, asteroidsArr) {
    const next = asteroidsArr.filter(a => a !== asteroid);

    if (asteroid.sizeIndex < 2) {
        const childIdx = asteroid.sizeIndex + 1;
        const speed    = ASTEROID_SPEED_MIN +
                         Math.random() * (ASTEROID_SPEED_MAX - ASTEROID_SPEED_MIN);
        const baseAngle = Math.random() * Math.PI * 2;

        // Two children fly in opposite directions from the split angle
        for (let i = 0; i < 2; i++) {
            const a = baseAngle + i * Math.PI;
            next.push(makeAsteroid(
                asteroid.x,
                asteroid.y,
                childIdx,
                Math.cos(a) * speed,
                Math.sin(a) * speed
            ));
        }
    }

    return next;
}

/** Score for destroying an asteroid by sizeIndex (0=large, 1=medium, 2=small). */
function getAsteroidScore(sizeIndex) {
    return ASTEROID_SCORE_VALUES[sizeIndex];
}

/** Score for destroying a UFO by size string. */
function getUFOScore(size) {
    return UFO_SCORE[size];
}

/**
 * Assign a special asteroid type from a uniform random roll in [0, 1).
 * @param {number} roll
 * @returns {'crystal'|'volatile'|'iron'|'normal'}
 */
function assignAsteroidType(roll) {
    if (roll < CRYSTAL_TYPE_CHANCE) return 'crystal';
    if (roll < CRYSTAL_TYPE_CHANCE + VOLATILE_TYPE_CHANCE) return 'volatile';
    if (roll < CRYSTAL_TYPE_CHANCE + VOLATILE_TYPE_CHANCE + IRON_TYPE_CHANCE) return 'iron';
    return 'normal';
}

/**
 * Score for destroying an asteroid, accounting for special type multipliers.
 * @param {number} sizeIndex
 * @param {string} type
 * @returns {number} integer score
 */
function getTypedAsteroidScore(sizeIndex, type) {
    const base = ASTEROID_SCORE_VALUES[sizeIndex];
    if (type === 'crystal') return Math.round(base * CRYSTAL_SCORE_MULT);
    if (type === 'volatile') return Math.round(base * VOLATILE_SCORE_MULT);
    if (type === 'iron') return Math.round(base * IRON_SCORE_MULT);
    return base;
}

/**
 * Advance all bullets: move, decrement life, remove expired, wrap edges.
 * @param {object[]} bulletsArr
 * @param {number} dt  seconds
 * @param {number} width
 * @param {number} height
 * @returns {object[]}
 */
function updateBullets(bulletsArr, dt, width, height) {
    const out = [];
    for (const b of bulletsArr) {
        const newLife = b.life - dt;
        if (newLife <= 0) continue;
        const nx = b.x + b.vx * dt;
        const ny = b.y + b.vy * dt;
        const w  = wrapPosition(nx, ny, width, height);
        out.push({ ...b, x: w.x, y: w.y, life: newLife });
    }
    return out;
}

/**
 * Rotate a ship angle by direction and turnSpeed over dt.
 * @param {number} angle  current angle in radians
 * @param {'left'|'right'|'none'} direction
 * @param {number} turnSpeed  radians/s
 * @param {number} dt  seconds
 * @returns {number} new angle
 */
function rotateShip(angle, direction, turnSpeed, dt) {
    if (direction === 'left')  return angle - turnSpeed * dt;
    if (direction === 'right') return angle + turnSpeed * dt;
    return angle;
}

/**
 * Add thrust vector to velocity (no friction).
 * @param {number} vx
 * @param {number} vy
 * @param {number} angle  facing direction in radians
 * @param {number} thrustAcc  acceleration magnitude (pixels/s^2)
 * @param {number} dt  seconds
 * @returns {{ vx: number, vy: number }}
 */
function applyThrust(vx, vy, angle, thrustAcc, dt) {
    return {
        vx: vx + Math.cos(angle) * thrustAcc * dt,
        vy: vy + Math.sin(angle) * thrustAcc * dt
    };
}

/** Returns true when another bullet can be fired. */
function canFire(bulletsArr, maxBullets) {
    return bulletsArr.length < maxBullets;
}

/**
 * Create a new power-up at (x, y) of given type with random drift velocity.
 */
function makePowerUp(x, y, type) {
    const a = Math.random() * Math.PI * 2;
    return {
        x, y, type,
        vx: Math.cos(a) * POWERUP_SPEED,
        vy: Math.sin(a) * POWERUP_SPEED,
        angle: 0,
        rotSpeed: POWERUP_ROT_SPEED,
        life: POWERUP_LIFETIME
    };
}

/**
 * Advance all power-ups: move, rotate, decrement life, remove expired, wrap edges.
 * @returns {object[]} new filtered array
 */
function updatePowerUps(arr, dt, width, height) {
    const out = [];
    for (const p of arr) {
        const newLife = p.life - dt;
        if (newLife <= 0) continue;
        const newAngle = p.angle + p.rotSpeed * dt;
        const nx = p.x + p.vx * dt;
        const ny = p.y + p.vy * dt;
        const w  = wrapPosition(nx, ny, width, height);
        out.push({ ...p, x: w.x, y: w.y, angle: newAngle, life: newLife });
    }
    return out;
}

/**
 * Returns true if a power-up should spawn when an asteroid of sizeIndex is destroyed.
 * Only medium (1) and small (2) asteroids can drop power-ups.
 */
function shouldSpawnPowerUp(sizeIndex, roll) {
    return sizeIndex >= 1 && roll < POWERUP_SPAWN_CHANCE;
}

/**
 * Returns max bullet count based on active power-up type.
 */
function getMaxBullets(activePowerUp) {
    return activePowerUp && activePowerUp.type === 'rapidfire'
        ? RAPID_FIRE_MAX_BULLETS
        : MAX_BULLETS;
}

/**
 * Decay shake intensity by SHAKE_DECAY each frame; clamp to 0 below SHAKE_MIN.
 */
function decayShakeIntensity(intensity) {
    const next = intensity * (1 - SHAKE_DECAY);
    return next < SHAKE_MIN ? 0 : next;
}

/**
 * Calculate random shake offsets clamped to ±intensity. Returns {ox, oy}.
 */
function calcShakeOffset(intensity) {
    if (!isFinite(intensity) || intensity <= 0) return { ox: 0, oy: 0 };
    const ox = (Math.random() * 2 - 1) * intensity;
    const oy = (Math.random() * 2 - 1) * intensity;
    return { ox, oy };
}

/** Returns the number of trail particles to spawn when an asteroid of sizeIndex is destroyed. */
function getAsteroidTrailCount(sizeIndex) {
    return TRAIL_ASTEROID_COUNTS[sizeIndex];
}

/**
 * Build the 3-bullet spread shot array from the ship's current state.
 */
function getSpreadShotBullets(sx, sy, svx, svy, angle) {
    const noseX = sx + Math.cos(angle) * SHIP_SIZE;
    const noseY = sy + Math.sin(angle) * SHIP_SIZE;
    return SPREAD_SHOT_OFFSETS.map(offset => ({
        x:    noseX,
        y:    noseY,
        vx:   svx + Math.cos(angle + offset) * BULLET_SPEED,
        vy:   svy + Math.sin(angle + offset) * BULLET_SPEED,
        life: BULLET_LIFE
    }));
}

/**
 * Compute next game state given current state and a discrete event.
 * @param {'ATTRACT'|'GAME'|'GAME_OVER'} state
 * @param {'coin'|'start'|'lives_zero'|'timeout'} event
 * @param {boolean} coinInsertedFlag
 * @returns {string}
 */
function getNextGameState(state, event, coinInsertedFlag) {
    if (state === 'ATTRACT') {
        if (event === 'start' && coinInsertedFlag) return 'GAME';
        return 'ATTRACT';
    }
    if (state === 'GAME') {
        if (event === 'lives_zero') return 'GAME_OVER';
        return 'GAME';
    }
    if (state === 'GAME_OVER') {
        if (event === 'timeout') return 'ATTRACT';
        return 'GAME_OVER';
    }
    return state;
}

/**
 * Decrement lives by 1, clamped at 0.
 * @param {number} livesCount
 * @returns {{ lives: number, gameOver: boolean }}
 */
function decrementLives(livesCount) {
    if (livesCount <= 0) return { lives: 0, gameOver: true };
    const n = livesCount - 1;
    return { lives: n, gameOver: n <= 0 };
}

/** Asteroids to spawn at a given level: 3 + level. */
function nextLevelAsteroidCount(lvl) {
    return 3 + lvl;
}

/**
 * Returns true if an asteroid spawn position is safely far from the ship.
 * @param {number} ax  asteroid x
 * @param {number} ay  asteroid y
 * @param {number} shipX
 * @param {number} shipY
 * @param {number} minDist  minimum safe distance
 * @returns {boolean}
 */
function isSafeSpawnPosition(ax, ay, shipX, shipY, minDist) {
    const dx = ax - shipX;
    const dy = ay - shipY;
    return (dx * dx + dy * dy) >= minDist * minDist;
}

/**
 * Angle from one point to another (Math.atan2).
 * @returns {number} radians
 */
function aimAngle(fromX, fromY, toX, toY) {
    return Math.atan2(toY - fromY, toX - fromX);
}

// =============================================================================
// Ship
// =============================================================================

function createShip() {
    return {
        x: WIDTH / 2,
        y: HEIGHT / 2,
        angle: -Math.PI / 2,    // pointing up
        vx: 0, vy: 0,
        thrusting: false,
        dead: false,
        respawnTimer: 0,
        invincibleTimer: 0,
        activePowerUp: null,
        activityLevel: 0.0,
        muzzleFlashTimer: 0.0,
        fireColorBlend: 0.0,
        lightningCharge: 0
    };
}

// =============================================================================
// Asteroid spawning helpers
// =============================================================================

function spawnAsteroids(count, sizeIndex, shipX, shipY) {
    const MIN_DIST = 150;
    const sx = shipX !== undefined ? shipX : WIDTH  / 2;
    const sy = shipY !== undefined ? shipY : HEIGHT / 2;

    for (let i = 0; i < count; i++) {
        let x, y, attempts = 0;
        do {
            if (Math.random() < 0.5) {
                x = Math.random() < 0.5 ? 0 : WIDTH;
                y = Math.random() * HEIGHT;
            } else {
                x = Math.random() * WIDTH;
                y = Math.random() < 0.5 ? 0 : HEIGHT;
            }
            attempts++;
        } while (!isSafeSpawnPosition(x, y, sx, sy, MIN_DIST) && attempts < 30);
        const type = level >= SPECIAL_TYPES_MIN_WAVE
            ? assignAsteroidType(Math.random())
            : 'normal';
        asteroids.push(makeAsteroid(x, y, sizeIndex, undefined, undefined, type));
    }
}

function spawnAttractAsteroids() {
    attractAsteroids = [];
    for (let i = 0; i < 6; i++) {
        attractAsteroids.push(makeAsteroid(
            Math.random() * WIDTH,
            Math.random() * HEIGHT,
            0
        ));
    }
}

// =============================================================================
// Feature 011 — Swarm Formation
// =============================================================================

function spawnSwarmFormation() {
    const edge = Math.floor(Math.random() * 4);  // 0=top, 1=bottom, 2=left, 3=right
    let lx, ly, travelAngle;
    if (edge === 0) {
        lx = Math.random() * WIDTH; ly = -20;
        travelAngle = Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    } else if (edge === 1) {
        lx = Math.random() * WIDTH; ly = HEIGHT + 20;
        travelAngle = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    } else if (edge === 2) {
        lx = -20; ly = Math.random() * HEIGHT;
        travelAngle = (Math.random() - 0.5) * 0.4;
    } else {
        lx = WIDTH + 20; ly = Math.random() * HEIGHT;
        travelAngle = Math.PI + (Math.random() - 0.5) * 0.4;
    }

    const patterns = ['v', 'line', 'circle'];
    const pattern  = patterns[Math.floor(Math.random() * patterns.length)];
    const count    = SWARM_MEMBER_COUNT_MIN + Math.floor(Math.random() * (SWARM_MEMBER_COUNT_MAX - SWARM_MEMBER_COUNT_MIN + 1));
    const speed    = SWARM_SPEED_MIN + Math.random() * (SWARM_SPEED_MAX - SWARM_SPEED_MIN);
    const vx       = Math.cos(travelAngle) * speed;
    const vy       = Math.sin(travelAngle) * speed;

    const offsets = calcSwarmMemberOffsets(pattern, count, travelAngle);

    const members = offsets.map((off, i) => ({
        x: lx + off.x,
        y: ly + off.y,
        vx, vy,
        radius: i === 0 ? SWARM_LEADER_RADIUS : SWARM_MEMBER_RADIUS,
        isLeader: i === 0,
        isScattered: false,
        offsetX: off.x,
        offsetY: off.y,
        verts: generateSwarmAsteroidVerts(i === 0 ? SWARM_LEADER_RADIUS : SWARM_MEMBER_RADIUS),
        scatterTrailTimer: 0
    }));

    activeSwarmFormation = {
        members,
        pattern,
        travelAngle,
        circleAngle: 0,
        centerX: lx,
        centerY: ly
    };

    startSwarmEntranceSound();
}

function scatterSwarm() {
    if (!activeSwarmFormation) return;
    for (let i = 1; i < activeSwarmFormation.members.length; i++) {
        const m = activeSwarmFormation.members[i];
        if (m.isScattered) continue;
        const a     = Math.random() * Math.PI * 2;
        const speed = SWARM_SCATTER_SPEED_MIN + Math.random() * (SWARM_SCATTER_SPEED_MAX - SWARM_SCATTER_SPEED_MIN);
        m.vx = Math.cos(a) * speed;
        m.vy = Math.sin(a) * speed;
        m.isScattered = true;
        m.scatterTrailTimer = SWARM_SCATTER_TRAIL_DURATION;
    }
    stopSwarmEntranceSound();
}

function checkSwarmCleared() {
    if (!activeSwarmFormation) return;
    if (activeSwarmFormation.members.length === 0) {
        score += SWARM_SCORE_CLEARED;
        swarmClearedTexts.push({
            x: activeSwarmFormation.centerX,
            y: activeSwarmFormation.centerY,
            life: SWARM_CLEARED_TEXT_LIFE,
            maxLife: SWARM_CLEARED_TEXT_LIFE
        });
        playSwarmClearedSound();
        stopSwarmEntranceSound();
        activeSwarmFormation = null;
        swarmCooldownTimer = SWARM_SPAWN_COOLDOWN;
    }
}

function updateSwarmFormation(dt) {
    if (!activeSwarmFormation) return;

    const f = activeSwarmFormation;
    const leader = f.members[0];

    // Update circle rotation angle
    if (f.pattern === 'circle') {
        f.circleAngle += SWARM_CIRCLE_ROT_SPEED * dt;
    }

    // Determine if leader is still in formation
    const leaderInFormation = leader && !leader.isScattered;

    if (leaderInFormation && leader) {
        // Move leader
        leader.x += leader.vx * dt;
        leader.y += leader.vy * dt;
        f.centerX = leader.x;
        f.centerY = leader.y;

        // Update non-scattered members relative to leader
        for (let i = 1; i < f.members.length; i++) {
            const m = f.members[i];
            if (m.isScattered) continue;
            if (f.pattern === 'circle') {
                const totalN = f.members.length - 1;
                const a      = f.circleAngle + (i - 1) / totalN * Math.PI * 2;
                m.x = leader.x + SWARM_CIRCLE_RADIUS * Math.cos(a);
                m.y = leader.y + SWARM_CIRCLE_RADIUS * Math.sin(a);
                m.vx = leader.vx;
                m.vy = leader.vy;
            } else {
                m.x = leader.x + m.offsetX;
                m.y = leader.y + m.offsetY;
            }
        }

        // Check if leader exited screen
        const margin = 30;
        const leaderExited = leader.x < -margin || leader.x > WIDTH + margin ||
                             leader.y < -margin || leader.y > HEIGHT + margin;
        if (leaderExited) {
            // Despawn all non-scattered members
            f.members = f.members.filter(m => m.isScattered);
            if (f.members.length === 0) {
                stopSwarmEntranceSound();
                activeSwarmFormation = null;
                swarmCooldownTimer = SWARM_SPAWN_COOLDOWN;
                return;
            }
        }
    }

    // Move scattered members independently, with screen wrap
    for (const m of f.members) {
        if (!m.isScattered) continue;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const w = wrapPosition(m.x, m.y, WIDTH, HEIGHT);
        m.x = w.x; m.y = w.y;

        // Orange trail particles during scatter
        if (m.scatterTrailTimer > 0) {
            m.scatterTrailTimer -= dt;
            for (let k = 0; k < SWARM_SCATTER_TRAIL_COUNT; k++) {
                allocTrailParticle(m.x, m.y, m.vx + (Math.random() - 0.5) * 20, m.vy + (Math.random() - 0.5) * 20,
                    SWARM_COLOR_MEMBER, SWARM_SCATTER_TRAIL_LIFE);
            }
        }
    }
}

// =============================================================================
// Particle helpers
// =============================================================================

function spawnAsteroidExplosion(x, y) {
    const count = PARTICLE_COUNT + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
        const a  = Math.random() * Math.PI * 2;
        const sp = PARTICLE_SPEED_MIN + Math.random() * (PARTICLE_SPEED_MAX - PARTICLE_SPEED_MIN);
        particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: PARTICLE_LIFE, maxLife: PARTICLE_LIFE,
            type: 'spark'
        });
    }
}

function spawnDustCloud(x, y) {
    const count = DUST_PARTICLE_COUNT_MIN +
                  Math.floor(Math.random() * (DUST_PARTICLE_COUNT_MAX - DUST_PARTICLE_COUNT_MIN + 1));
    for (let i = 0; i < count; i++) {
        const a  = Math.random() * Math.PI * 2;
        const sp = DUST_SPEED_MIN + Math.random() * (DUST_SPEED_MAX - DUST_SPEED_MIN);
        const life = DUST_LIFE_MIN + Math.random() * (DUST_LIFE_MAX - DUST_LIFE_MIN);
        particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life, maxLife: life,
            type: 'dust',
            color: DUST_COLOR,
            baseAlpha: DUST_ALPHA
        });
    }
}

function spawnShipExplosion(s) {
    // Spark cloud
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const a  = Math.random() * Math.PI * 2;
        const sp = PARTICLE_SPEED_MIN + Math.random() * (PARTICLE_SPEED_MAX - PARTICLE_SPEED_MIN);
        particles.push({
            x: s.x, y: s.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: PARTICLE_LIFE * 1.5, maxLife: PARTICLE_LIFE * 1.5,
            type: 'spark'
        });
    }

    // Three ship-edge segments tumbling outward
    const ang = s.angle;
    const pts = [
        { x: s.x + Math.cos(ang)                 * SHIP_SIZE,       y: s.y + Math.sin(ang)                 * SHIP_SIZE },
        { x: s.x + Math.cos(ang + 2.5)            * (SHIP_SIZE * 0.6), y: s.y + Math.sin(ang + 2.5)            * (SHIP_SIZE * 0.6) },
        { x: s.x + Math.cos(ang - 2.5)            * (SHIP_SIZE * 0.6), y: s.y + Math.sin(ang - 2.5)            * (SHIP_SIZE * 0.6) }
    ];

    for (let i = 0; i < 3; i++) {
        const p1  = pts[i];
        const p2  = pts[(i + 1) % 3];
        const cx  = (p1.x + p2.x) / 2;
        const cy  = (p1.y + p2.y) / 2;
        const a   = Math.random() * Math.PI * 2;
        const sp  = 50 + Math.random() * 100;
        particles.push({
            x: cx, y: cy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 1.5, maxLife: 1.5,
            type: 'segment',
            x1: p1.x - cx, y1: p1.y - cy,
            x2: p2.x - cx, y2: p2.y - cy
        });
    }
}

// =============================================================================
// Trail particle helpers
// =============================================================================

function allocTrailParticle(x, y, vx, vy, color, life) {
    const p = trailPool[trailPoolHead % TRAIL_POOL_SIZE];
    p.x = x; p.y = y;
    p.vx = vx; p.vy = vy;
    p.color = color;
    p.life = life; p.maxLife = life;
    trailPoolHead++;
}

function spawnShipTrail(s) {
    const rearAngle = s.angle + Math.PI;
    const rx = s.x + Math.cos(rearAngle) * SHIP_SIZE * 0.4;
    const ry = s.y + Math.sin(rearAngle) * SHIP_SIZE * 0.4;
    for (let i = 0; i < TRAIL_SHIP_COUNT; i++) {
        const spread = (Math.random() * 2 - 1) * TRAIL_SHIP_CONE;
        const particleAngle = rearAngle + spread;
        const speed = TRAIL_SHIP_SPEED_MIN + Math.random() * (TRAIL_SHIP_SPEED_MAX - TRAIL_SHIP_SPEED_MIN);
        const vx = s.vx + Math.cos(particleAngle) * speed;
        const vy = s.vy + Math.sin(particleAngle) * speed;
        const color = TRAIL_SHIP_COLORS[Math.floor(Math.random() * TRAIL_SHIP_COLORS.length)];
        const life = TRAIL_SHIP_LIFE_MIN + Math.random() * (TRAIL_SHIP_LIFE_MAX - TRAIL_SHIP_LIFE_MIN);
        allocTrailParticle(rx, ry, vx, vy, color, life);
    }
}

function spawnBulletTrail(b) {
    const vx = (Math.random() * 2 - 1) * 5;
    const vy = (Math.random() * 2 - 1) * 5;
    allocTrailParticle(b.x, b.y, vx, vy, '#ffffff', TRAIL_BULLET_LIFE);
}

function spawnAsteroidTrail(x, y, sizeIndex) {
    const count = getAsteroidTrailCount(sizeIndex);
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = TRAIL_ASTEROID_SPEED_MIN + Math.random() * (TRAIL_ASTEROID_SPEED_MAX - TRAIL_ASTEROID_SPEED_MIN);
        const vx = Math.cos(a) * speed;
        const vy = Math.sin(a) * speed;
        const life = TRAIL_ASTEROID_LIFE_MIN + Math.random() * (TRAIL_ASTEROID_LIFE_MAX - TRAIL_ASTEROID_LIFE_MIN);
        allocTrailParticle(x, y, vx, vy, '#CCCCCC', life);
    }
    if (sizeIndex === 0) spawnExplosionRing(x, y, '#ffffff');
}

function spawnUFODestructionTrail(x, y) {
    for (let i = 0; i < TRAIL_UFO_COUNT; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = TRAIL_ASTEROID_SPEED_MIN + Math.random() * (TRAIL_ASTEROID_SPEED_MAX - TRAIL_ASTEROID_SPEED_MIN);
        const vx = Math.cos(a) * speed;
        const vy = Math.sin(a) * speed;
        const life = TRAIL_ASTEROID_LIFE_MIN + Math.random() * (TRAIL_ASTEROID_LIFE_MAX - TRAIL_ASTEROID_LIFE_MIN);
        allocTrailParticle(x, y, vx, vy, '#00FF66', life);
    }
    spawnExplosionRing(x, y, '#00FF66');
}

function spawnExplosionRing(x, y, color) {
    explosionRings.push({ x, y, radius: 0, color, life: EXPLOSION_RING_LIFE, maxLife: EXPLOSION_RING_LIFE });
}

function spawnIronSparks(x, y) {
    for (let i = 0; i < IRON_SPARK_COUNT; i++) {
        const a  = Math.random() * Math.PI * 2;
        const sp = IRON_SPARK_SPEED_MIN + Math.random() * (IRON_SPARK_SPEED_MAX - IRON_SPARK_SPEED_MIN);
        particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: IRON_SPARK_LIFE, maxLife: IRON_SPARK_LIFE,
            type: 'spark',
            color: '#FFFF00'
        });
    }
}

function spawnVolatileExplosionVFX(x, y) {
    spawnExplosionRing(x, y, '#FF6600');
    const colors = ['#FF6600', '#FF4400'];
    for (let i = 0; i < VOLATILE_PARTICLE_COUNT; i++) {
        const a  = Math.random() * Math.PI * 2;
        const sp = PARTICLE_SPEED_MIN + Math.random() * (PARTICLE_SPEED_MAX - PARTICLE_SPEED_MIN);
        particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: PARTICLE_LIFE, maxLife: PARTICLE_LIFE,
            type: 'spark',
            color: colors[i % 2]
        });
    }
}

function spawnKillFlashRing(x, y, radius, color) {
    killFlashRings.push({ x, y, maxRadius: radius, elapsed: 0, color });
    if (killFlashRings.length > KILL_FLASH_MAX_RINGS) killFlashRings.splice(0, 1);
}

function spawnAfterimageLines(x, y, angle, verts, color) {
    if (!verts || verts.length === 0) return;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const worldVerts = verts.map(v => ({
        x: x + cosA * v.x - sinA * v.y,
        y: y + sinA * v.x + cosA * v.y
    }));
    for (let i = 0; i < verts.length; i++) {
        const a = worldVerts[i];
        const b = worldVerts[(i + 1) % verts.length];
        afterimageLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, cx: x, cy: y, timer: 0, color });
    }
    while (afterimageLines.length > KILL_FLASH_MAX_LINES) afterimageLines.shift();
}

function spawnKillFlashVFX(x, y, sizeIndex, verts, angle) {
    const color = getKillFlashColor(Math.random());
    killComboBonus = getNextComboBonus(killComboBonus, killComboTimer);
    killComboTimer = KILL_FLASH_COMBO_WINDOW;
    const radius = getKillFlashBonusRadius(getKillFlashBaseRadius(sizeIndex), killComboBonus);
    spawnKillFlashRing(x, y, radius, color);
    spawnAfterimageLines(x, y, angle, verts, color);
    playKillFlashPing();
}

function spawnImpactSparks(x, y, bvx, bvy, isUFO) {
    const baseAngle = Math.atan2(-bvy, -bvx);
    for (let i = 0; i < IMPACT_SPARK_COUNT; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * 2 * IMPACT_SPARK_CONE;
        const speed = IMPACT_SPARK_SPEED_MIN + Math.random() * (IMPACT_SPARK_SPEED_MAX - IMPACT_SPARK_SPEED_MIN);
        const len   = IMPACT_SPARK_LEN_MIN + Math.random() * (IMPACT_SPARK_LEN_MAX - IMPACT_SPARK_LEN_MIN);
        const s     = impactSparks[impactSparksHead % IMPACT_SPARK_POOL_SIZE];
        impactSparksHead++;
        s.x = x; s.y = y;
        s.vx = Math.cos(angle) * speed; s.vy = Math.sin(angle) * speed;
        s.life = IMPACT_SPARK_LIFE; s.maxLife = IMPACT_SPARK_LIFE;
        s.len = len; s.angle = angle; s.isUFO = isUFO;
    }
}

function spawnGrazeGlow(ax, ay, ar, sx, sy) {
    grazeGlows.push({
        x: ax, y: ay,
        radius: ar + GRAZE_RING_ASTEROID_EXTRA,
        life: GRAZE_RING_LIFE, maxLife: GRAZE_RING_LIFE,
        maxAlpha: GRAZE_RING_ASTEROID_ALPHA
    });
    grazeGlows.push({
        x: sx, y: sy,
        radius: GRAZE_RING_SHIP_RADIUS,
        life: GRAZE_RING_LIFE, maxLife: GRAZE_RING_LIFE,
        maxAlpha: GRAZE_RING_SHIP_ALPHA
    });
}

// =============================================================================
// UFO
// =============================================================================

function makeBulletTrailSegs() {
    const segs = [];
    for (let i = 0; i < BULLET_TRAIL_SEG_MAX; i++) {
        segs.push({ x1: 0, y1: 0, x2: 0, y2: 0, life: 0, maxLife: BULLET_TRAIL_SEG_LIFE, isUFO: false });
    }
    return segs;
}

function makeUFOVerts() {
    const verts = [];
    for (let i = 0; i < 8; i++) {
        verts.push({
            x: Math.cos(i / 8 * 2 * Math.PI) * 20,
            y: Math.sin(i / 8 * 2 * Math.PI) * 8 + 4
        });
    }
    return verts;
}

function createUFO() {
    const size      = Math.random() < 0.5 ? 'large' : 'small';
    const fromLeft  = Math.random() < 0.5;
    const speed     = size === 'large' ? UFO_LARGE_SPEED : UFO_SMALL_SPEED;
    return {
        x:         fromLeft ? -20 : WIDTH + 20,
        y:         HEIGHT * 0.1 + Math.random() * HEIGHT * 0.8,
        vx:        fromLeft ? speed : -speed,
        vy:        size === 'small' ? (Math.random() - 0.5) * 60 : 0,
        size,
        fireTimer: UFO_FIRE_INTERVAL,
        bullets:   []
    };
}

function updateUFO(dt) {
    if (!ufo) {
        ufoSpawnTimer -= dt;
        if (ufoSpawnTimer <= 0) {
            ufo = createUFO();
            startSaucerSound();
        }
        return;
    }

    ufo.x += ufo.vx * dt;
    ufo.y += ufo.vy * dt;

    // Vertical bounce for small UFO to stay on screen
    if (ufo.size === 'small') {
        if (ufo.y < HEIGHT * 0.1 || ufo.y > HEIGHT * 0.9) ufo.vy *= -1;
    }

    // Exit check
    if ((ufo.vx > 0 && ufo.x > WIDTH + 20) || (ufo.vx < 0 && ufo.x < -20)) {
        stopSaucerSound();
        ufo = null;
        ufoSpawnTimer = UFO_SPAWN_MIN + Math.random() * (UFO_SPAWN_MAX - UFO_SPAWN_MIN);
        return;
    }

    // Firing
    ufo.fireTimer -= dt;
    if (ufo.fireTimer <= 0) {
        ufo.fireTimer = UFO_FIRE_INTERVAL;
        let fireAngle;
        if (ufo.size === 'large') {
            fireAngle = Math.random() * Math.PI * 2;
        } else {
            // Small UFO aims at ship with slight random spread
            if (ship && !ship.dead) {
                fireAngle = aimAngle(ufo.x, ufo.y, ship.x, ship.y) + (Math.random() - 0.5) * 0.3;
            } else {
                fireAngle = Math.random() * Math.PI * 2;
            }
        }
        ufo.bullets.push({
            x: ufo.x, y: ufo.y,
            vx: Math.cos(fireAngle) * UFO_BULLET_SPEED,
            vy: Math.sin(fireAngle) * UFO_BULLET_SPEED,
            life: BULLET_LIFE,
            prevX: ufo.x, prevY: ufo.y, isUFO: true,
            trailSegs: makeBulletTrailSegs(), trailSegHead: 0
        });
    }

    // Collect trail segs from UFO bullets expiring this frame
    for (const b of ufo.bullets) {
        if (b.life - dt <= 0 && b.trailSegs) {
            for (const seg of b.trailSegs) {
                if (seg.life > 0) orphanedBulletTrailSegs.push({ ...seg, isUFO: true });
            }
        }
    }
    ufo.bullets = updateBullets(ufo.bullets, dt, WIDTH, HEIGHT);
    for (const b of ufo.bullets) {
        if (!b.trailSegs) continue;
        const seg = b.trailSegs[b.trailSegHead % 8];
        seg.x1 = b.prevX; seg.y1 = b.prevY; seg.x2 = b.x; seg.y2 = b.y;
        seg.life = BULLET_TRAIL_SEG_LIFE; seg.maxLife = BULLET_TRAIL_SEG_LIFE; seg.isUFO = b.isUFO;
        b.trailSegHead++;
        b.prevX = b.x; b.prevY = b.y;
        b.trailSegs.forEach(s => { if (s.life > 0) s.life -= dt; });
    }
}

// =============================================================================
// Game initialisation
// =============================================================================

function startGame() {
    score     = 0;
    lives     = STARTING_LIVES;
    level     = 1;
    gameState = 'GAME';
    asteroids  = [];
    bullets    = [];
    particles  = [];
    powerups   = [];
    shakeIntensity   = 0;
    impactFlashTimer = 0;
    ufo        = null;
    ufoSpawnTimer = UFO_SPAWN_MIN + Math.random() * (UFO_SPAWN_MAX - UFO_SPAWN_MIN);
    ship = createShip();
    spawnAsteroids(nextLevelAsteroidCount(level), 0, ship.x, ship.y);
    killFlashRings = []; afterimageLines = []; killComboTimer = 0; killComboBonus = 0;
    impactSparks.forEach(s => { s.life = 0; });
    impactSparksHead = 0;
    grazeGlows = [];
    grazeAsteroidCooldowns = new Map();
    orphanedBulletTrailSegs = [];
    lightningBolts = [];
    lightningNodes = [];
    eWasDown = false;
    activeSwarmFormation = null; swarmSpawnTimer = SWARM_SPAWN_DELAY; swarmCooldownTimer = 0; swarmClearedTexts = [];
}

function resetAttract() {
    gameState    = 'ATTRACT';
    coinInserted = false;
    asteroids    = [];
    bullets      = [];
    particles    = [];
    powerups     = [];
    ufo          = null;
    ship         = null;
    shakeIntensity   = 0;
    impactFlashTimer = 0;
    killFlashRings = []; afterimageLines = []; killComboTimer = 0; killComboBonus = 0;
    impactSparks.forEach(s => { s.life = 0; });
    impactSparksHead = 0;
    grazeGlows = [];
    grazeAsteroidCooldowns = new Map();
    orphanedBulletTrailSegs = [];
    lightningBolts = [];
    lightningNodes = [];
    eWasDown = false;
    if (swarmEntranceOscs) stopSwarmEntranceSound();
    activeSwarmFormation = null; swarmSpawnTimer = 0; swarmCooldownTimer = 0; swarmClearedTexts = [];
    if (saucerInt) stopSaucerSound();
    spawnAttractAsteroids();
}

// =============================================================================
// Canvas / event binding (browser-only)
// =============================================================================

function onResize() {
    WIDTH  = canvas.width  = window.innerWidth;
    HEIGHT = canvas.height = window.innerHeight;
}

function onKeyDown(e) {
    // Prevent browser scroll on game keys
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        e.preventDefault();
    }

    initAudio();

    if (e.code === 'KeyC' && gameState === 'ATTRACT') {
        coinInserted = true;
    }

    if (e.code === 'Digit1' && gameState === 'ATTRACT' && coinInserted) {
        startGame();
        return;
    }

    keys[e.code] = true;
}

function onKeyUp(e) {
    keys[e.code] = false;
}

function init() {
    canvas = document.getElementById('gameCanvas');
    if (!canvas) return;

    WIDTH  = canvas.width  = window.innerWidth;
    HEIGHT = canvas.height = window.innerHeight;
    ctx    = canvas.getContext('2d');

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup',   onKeyUp);
    window.addEventListener('resize', onResize);

    resetAttract();

    trailPool = [];
    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
        trailPool.push({ life: 0, maxLife: 1, x: 0, y: 0, vx: 0, vy: 0, color: '#fff' });
    }
    trailPoolHead = 0;
    explosionRings = [];
    bulletTrailTick = 0;

    impactSparks = [];
    for (let i = 0; i < IMPACT_SPARK_POOL_SIZE; i++) {
        impactSparks.push({ x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: IMPACT_SPARK_LIFE, len: 0, angle: 0, isUFO: false });
    }
    impactSparksHead = 0;
    grazeGlows = [];
    grazeAsteroidCooldowns = new Map();
    orphanedBulletTrailSegs = [];

    lastTime = performance.now();
    requestAnimationFrame(loop);
}

// =============================================================================
// Update
// =============================================================================

function fireLightning() {
    const sx = ship.x + Math.cos(ship.angle) * SHIP_SIZE;
    const sy = ship.y + Math.sin(ship.angle) * SHIP_SIZE;

    const targets = findLightningTargets(
        ship.x, ship.y, asteroids, ufo,
        LIGHTNING_FIRST_RANGE, LIGHTNING_CHAIN_RANGE, LIGHTNING_MAX_CHAINS
    );

    ship.lightningCharge = 0;

    if (targets.length === 0) {
        // Harmless arc: vanity bolt from ship nose in facing direction
        const ex    = sx + Math.cos(ship.angle) * LIGHTNING_HARMLESS_LENGTH;
        const ey    = sy + Math.sin(ship.angle) * LIGHTNING_HARMLESS_LENGTH;
        const count = LIGHTNING_VERT_COUNT_MIN + Math.floor(Math.random() * (LIGHTNING_VERT_COUNT_MAX - LIGHTNING_VERT_COUNT_MIN + 1));
        lightningBolts.push({
            links: [{ src: { x: sx, y: sy }, tgt: { x: ex, y: ey }, verts: calcLightningJaggedVerts(sx, sy, ex, ey, count), visibleAt: 0 }],
            elapsed: 0,
            maxTime: LIGHTNING_BOLT_DURATION,
            frameCount: 0
        });
        playLightningHarmlessSound();
        return;
    }

    for (let i = 0; i < targets.length; i++) {
        const tgt = targets[i];
        if (tgt.isUFO) {
            score += getUFOScore(ufo.size);
            if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
            spawnAsteroidExplosion(ufo.x, ufo.y);
            spawnUFODestructionTrail(ufo.x, ufo.y);
            spawnKillFlashVFX(ufo.x, ufo.y, null, makeUFOVerts(), 0);
            stopSaucerSound();
            ufo = null;
            ufoSpawnTimer = UFO_SPAWN_MIN + Math.random() * (UFO_SPAWN_MAX - UFO_SPAWN_MIN);
        } else {
            const a = tgt.ref;
            score += getTypedAsteroidScore(a.sizeIndex, a.type);
            if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
            spawnAsteroidExplosion(a.x, a.y);
            spawnAsteroidTrail(a.x, a.y, a.sizeIndex);
            spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle);
            triggerShake([SHAKE_LARGE, SHAKE_MEDIUM, SHAKE_SMALL][a.sizeIndex]);
            asteroids = splitAsteroid(a, asteroids);
        }
        playLightningSnapSound(i * LIGHTNING_CHAIN_STAGGER);
    }

    // Build visual links
    const links = [];
    for (let i = 0; i < targets.length; i++) {
        const srcPos = i === 0 ? { x: sx, y: sy } : { x: targets[i - 1].x, y: targets[i - 1].y };
        const tgtPos = { x: targets[i].x, y: targets[i].y };
        const count  = LIGHTNING_VERT_COUNT_MIN + Math.floor(Math.random() * (LIGHTNING_VERT_COUNT_MAX - LIGHTNING_VERT_COUNT_MIN + 1));
        links.push({
            src: srcPos,
            tgt: tgtPos,
            verts: calcLightningJaggedVerts(srcPos.x, srcPos.y, tgtPos.x, tgtPos.y, count),
            visibleAt: i * LIGHTNING_CHAIN_STAGGER
        });
    }
    lightningBolts.push({ links, elapsed: 0, maxTime: LIGHTNING_BOLT_DURATION, frameCount: 0 });

    for (const tgt of targets) {
        lightningNodes.push({ x: tgt.x, y: tgt.y, life: LIGHTNING_NODE_DURATION, maxLife: LIGHTNING_NODE_DURATION });
    }

    playLightningFireSound();
}

function updateLightningBolts(dt) {
    for (let i = lightningBolts.length - 1; i >= 0; i--) {
        const bolt = lightningBolts[i];
        bolt.elapsed += dt;
        bolt.frameCount++;
        if (bolt.frameCount % LIGHTNING_REGEN_FRAMES === 0) {
            for (const link of bolt.links) {
                link.verts = calcLightningJaggedVerts(link.src.x, link.src.y, link.tgt.x, link.tgt.y, link.verts.length);
            }
        }
        if (bolt.elapsed >= bolt.maxTime) lightningBolts.splice(i, 1);
    }
}

function updateLightningNodes(dt) {
    for (let i = lightningNodes.length - 1; i >= 0; i--) {
        lightningNodes[i].life -= dt;
        if (lightningNodes[i].life <= 0) lightningNodes.splice(i, 1);
    }
}

function update(dt) {
    blinkTimer += dt;

    if (gameState === 'ATTRACT') {
        updateAttract(dt);
        return;
    }

    shakeIntensity   = decayShakeIntensity(shakeIntensity);
    impactFlashTimer = Math.max(0, impactFlashTimer - dt);

    if (gameState === 'GAME_OVER') {
        gameOverTimer -= dt;
        if (gameOverTimer <= 0) {
            highScore = Math.max(highScore, score);
            resetAttract();
        }
        return;
    }

    // ---- GAME ----
    updateShip(dt);
    tickShipPowerUp(dt);
    updateAsteroidsList(dt);
    updateBulletsInGame(dt);
    updateUFO(dt);
    updateParticles(dt);
    updateTrailPool(dt);
    updateExplosionRings(dt);
    updateKillFlashVFX(dt);
    updateImpactSparks(dt); updateGrazeGlows(dt); checkShipGraze(dt);
    updatePowerUpsGame(dt);
    checkCollisions();
    updateLightningBolts(dt);
    updateLightningNodes(dt);

    // Feature 011: swarm spawn timer and update
    if (activeSwarmFormation) {
        updateSwarmFormation(dt);
    } else {
        swarmSpawnTimer    = Math.max(0, swarmSpawnTimer    - dt);
        swarmCooldownTimer = Math.max(0, swarmCooldownTimer - dt);
        const isBossWave = (typeof ufo !== 'undefined' && ufo && ufo.isBoss) ? true : false;
        if (shouldSpawnSwarm(level, Math.random(), false, isBossWave, swarmSpawnTimer <= 0 && swarmCooldownTimer <= 0)) {
            spawnSwarmFormation();
        }
    }
    // Update cleared texts even when no active formation
    for (let i = swarmClearedTexts.length - 1; i >= 0; i--) {
        swarmClearedTexts[i].life -= dt;
        swarmClearedTexts[i].y   -= 30 * dt;
        if (swarmClearedTexts[i].life <= 0) swarmClearedTexts.splice(i, 1);
    }

    // Level complete when all asteroids cleared
    if (asteroids.length === 0) {
        level++;
        if (ufo) { stopSaucerSound(); ufo = null; }
        ufoSpawnTimer = UFO_SPAWN_MIN;
        // Feature 011: reset swarm spawn timer for new wave
        activeSwarmFormation = null;
        swarmSpawnTimer      = SWARM_SPAWN_DELAY;
        swarmCooldownTimer   = 0;
        const sx = ship && !ship.dead ? ship.x : WIDTH  / 2;
        const sy = ship && !ship.dead ? ship.y : HEIGHT / 2;
        spawnAsteroids(nextLevelAsteroidCount(level), 0, sx, sy);
    }
}

function updateAttract(dt) {
    for (const a of attractAsteroids) {
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        const w = wrapPosition(a.x, a.y, WIDTH, HEIGHT);
        a.x = w.x; a.y = w.y;
        a.angle += a.rotSpeed * dt;
    }
}

function updateShip(dt) {
    if (!ship) return;

    if (ship.dead) {
        ship.respawnTimer -= dt;
        if (ship.respawnTimer <= 0) {
            ship.x = WIDTH  / 2;
            ship.y = HEIGHT / 2;
            ship.vx = 0; ship.vy = 0;
            ship.angle = -Math.PI / 2;
            ship.dead  = false;
            ship.invincibleTimer = INVINCIBLE_TIME;
        }
        return;
    }

    if (ship.invincibleTimer > 0) ship.invincibleTimer -= dt;

    // Rotation
    if (keys['ArrowLeft']) {
        ship.angle = rotateShip(ship.angle, 'left',  TURN_SPEED, dt);
    } else if (keys['ArrowRight']) {
        ship.angle = rotateShip(ship.angle, 'right', TURN_SPEED, dt);
    }

    // Thrust
    const wasThrusting = ship.thrusting;
    ship.thrusting = !!keys['ArrowUp'];
    ship.activityLevel    = updateShipActivity(ship.activityLevel, ship.thrusting, dt);
    ship.fireColorBlend   = Math.max(0, ship.fireColorBlend - FIRE_COLOR_DECAY_RATE * dt);
    ship.muzzleFlashTimer = Math.max(0, ship.muzzleFlashTimer - dt);
    if (ship.thrusting) {
        const v = applyThrust(ship.vx, ship.vy, ship.angle, THRUST_ACC, dt);
        ship.vx = v.vx; ship.vy = v.vy;
        if (!wasThrusting) startThrustSound();
        spawnShipTrail(ship);
    } else if (wasThrusting) {
        stopThrustSound();
    }

    // Move + wrap
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    const w = wrapPosition(ship.x, ship.y, WIDTH, HEIGHT);
    ship.x = w.x; ship.y = w.y;

    // Fire (one-shot on press)
    if (keys['Space'] && !spaceWasDown) {
        if (canFire(bullets, getMaxBullets(ship.activePowerUp))) {
            if (ship.activePowerUp && ship.activePowerUp.type === 'spreadshot') {
                const spreadBullets = getSpreadShotBullets(ship.x, ship.y, ship.vx, ship.vy, ship.angle).map(b => ({
                    ...b,
                    prevX: ship.x, prevY: ship.y, isUFO: false,
                    trailSegs: makeBulletTrailSegs(), trailSegHead: 0
                }));
                bullets.push(...spreadBullets);
            } else {
                const noseX = ship.x + Math.cos(ship.angle) * SHIP_SIZE;
                const noseY = ship.y + Math.sin(ship.angle) * SHIP_SIZE;
                bullets.push({
                    x: noseX, y: noseY,
                    vx: ship.vx + Math.cos(ship.angle) * BULLET_SPEED,
                    vy: ship.vy + Math.sin(ship.angle) * BULLET_SPEED,
                    life: BULLET_LIFE,
                    prevX: ship.x, prevY: ship.y, isUFO: false,
                    trailSegs: makeBulletTrailSegs(), trailSegHead: 0
                });
            }
            playFireSound();
            ship.activityLevel = addFireActivity(ship.activityLevel);
            ship.fireColorBlend = Math.min(1.0, ship.fireColorBlend + ACTIVITY_FIRE_ADD);
            ship.muzzleFlashTimer = MUZZLE_FLASH_DURATION;
        }
    }
    spaceWasDown = !!keys['Space'];

    // E key: fire lightning (one-shot on press)
    if (keys['KeyE'] && !eWasDown) {
        if (canFireLightning(ship.lightningCharge, ship.dead, gameState === 'GAME')) {
            fireLightning();
        }
    }
    eWasDown = !!keys['KeyE'];
}

function updateAsteroidsList(dt) {
    const completedCracks = [];
    for (const a of asteroids) {
        if (!a.cracking) {
            a.x += a.vx * dt;
            a.y += a.vy * dt;
            const w = wrapPosition(a.x, a.y, WIDTH, HEIGHT);
            a.x = w.x; a.y = w.y;
            a.angle += a.rotSpeed * dt;
            a.flashTimer = Math.max(0, (a.flashTimer || 0) - dt);
        } else {
            a.crackTimer -= dt;
            if (a.crackTimer <= 0) completedCracks.push(a);
        }
    }
    for (const a of completedCracks) {
        asteroids = splitAsteroid(a, asteroids);
        spawnDustCloud(a.x, a.y);
        playSplitSound();
    }
}

function updateBulletsInGame(dt) {
    bulletTrailTick++;
    // Collect trail segs from player bullets expiring this frame
    for (const b of bullets) {
        if (b.life - dt <= 0 && b.trailSegs) {
            for (const seg of b.trailSegs) {
                if (seg.life > 0) orphanedBulletTrailSegs.push({ ...seg, isUFO: b.isUFO });
            }
        }
    }
    bullets = updateBullets(bullets, dt, WIDTH, HEIGHT);
    if (bulletTrailTick % 2 === 0) {
        for (const b of bullets) spawnBulletTrail(b);
    }
    for (const b of bullets) {
        if (!b.trailSegs) continue;
        const seg = b.trailSegs[b.trailSegHead % 8];
        seg.x1 = b.prevX; seg.y1 = b.prevY; seg.x2 = b.x; seg.y2 = b.y;
        seg.life = BULLET_TRAIL_SEG_LIFE; seg.maxLife = BULLET_TRAIL_SEG_LIFE; seg.isUFO = b.isUFO;
        b.trailSegHead++;
        b.prevX = b.x; b.prevY = b.y;
        b.trailSegs.forEach(s => { if (s.life > 0) s.life -= dt; });
    }
    orphanedBulletTrailSegs = orphanedBulletTrailSegs.filter(s => { s.life -= dt; return s.life > 0; });
}

function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
    }
}

function updateTrailPool(dt) {
    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
        const p = trailPool[i];
        if (p && p.life > 0) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
        }
    }
}

function updateExplosionRings(dt) {
    for (let i = explosionRings.length - 1; i >= 0; i--) {
        const ring = explosionRings[i];
        ring.radius += EXPLOSION_RING_EXPAND * dt;
        ring.life -= dt;
        if (ring.life <= 0) explosionRings.splice(i, 1);
    }
}

function updateKillFlashVFX(dt) {
    killComboTimer = Math.max(0, killComboTimer - dt);
    if (killComboTimer === 0) killComboBonus = 0;
    for (let i = killFlashRings.length - 1; i >= 0; i--) {
        killFlashRings[i].elapsed += dt;
        if (killFlashRings[i].elapsed >= KILL_FLASH_RING_DURATION) killFlashRings.splice(i, 1);
    }
    for (let i = afterimageLines.length - 1; i >= 0; i--) {
        afterimageLines[i].timer += dt;
        if (afterimageLines[i].timer >= AFTERIMAGE_HOLD + AFTERIMAGE_SHRINK) afterimageLines.splice(i, 1);
    }
}

function updateImpactSparks(dt) {
    for (const s of impactSparks) {
        if (s.life > 0) {
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.life -= dt;
        }
    }
}

function updateGrazeGlows(dt) {
    grazeGlows.forEach(g => { g.life -= dt; });
    grazeGlows = grazeGlows.filter(g => g.life > 0);
}

function checkShipGraze(dt) {
    if (!ship || ship.dead || ship.invincibleTimer > 0) return;
    grazeAsteroidCooldowns.forEach((t, id) => {
        const next = t - dt;
        if (next <= 0) grazeAsteroidCooldowns.delete(id);
        else grazeAsteroidCooldowns.set(id, next);
    });
    for (const a of asteroids) {
        if (a.cracking || grazeAsteroidCooldowns.has(a.id)) continue;
        if (checkGraze(ship.x, ship.y, SHIP_SIZE * 0.5, a.x, a.y, a.radius * 0.85)) {
            spawnGrazeGlow(a.x, a.y, a.radius, ship.x, ship.y);
            playGrazeZing();
            grazeAsteroidCooldowns.set(a.id, GRAZE_COOLDOWN);
        }
    }
}

function updatePowerUpsGame(dt) {
    powerups = updatePowerUps(powerups, dt, WIDTH, HEIGHT);
}

function tickShipPowerUp(dt) {
    if (!ship || !ship.activePowerUp) return;
    if (ship.activePowerUp.type === 'extralife') return;
    ship.activePowerUp.timer -= dt;
    if (ship.activePowerUp.timer <= 0) ship.activePowerUp = null;
}

function spawnShieldBreak(x, y) {
    for (let i = 0; i < SHIELD_BREAK_COUNT; i++) {
        const a  = (i / SHIELD_BREAK_COUNT) * Math.PI * 2;
        const sp = 150 + Math.random() * 80;
        particles.push({
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 0.5, maxLife: 0.5,
            type: 'segment',
            x1: Math.cos(a) * 4,  y1: Math.sin(a) * 4,
            x2: Math.cos(a) * 10, y2: Math.sin(a) * 10,
            color: '#0ff'
        });
    }
}

function breakShield() {
    spawnShieldBreak(ship.x, ship.y);
    playShieldBreak();
    ship.activePowerUp = null;
}

function collectPowerUp(pu) {
    if (pu.type === 'extralife') {
        lives++;
    } else {
        ship.activePowerUp = { type: pu.type, timer: POWERUP_DURATION };
    }
    playPowerUpCollect();
}

function triggerShake(newIntensity) {
    shakeIntensity = Math.max(shakeIntensity, newIntensity);
}

function triggerImpactFlash() {
    impactFlashTimer = IMPACT_FLASH_DURATION;
}

function killShip() {
    if (!ship || ship.dead) return;
    stopThrustSound();
    spawnShipExplosion(ship);
    playShipExplosion();
    triggerShake(SHAKE_SHIP);
    triggerImpactFlash();
    ship.dead      = true;
    ship.thrusting = false;
    ship.respawnTimer = RESPAWN_DELAY;

    const result = decrementLives(lives);
    lives = result.lives;

    if (result.gameOver) {
        highScore     = Math.max(highScore, score);
        gameState     = 'GAME_OVER';
        gameOverTimer = GAME_OVER_DELAY;
    }
}

// =============================================================================
// Collision detection
// =============================================================================

/**
 * Handle a volatile asteroid AOE explosion using an iterative queue.
 * The origin and any asteroid within VOLATILE_AOE_RADIUS are destroyed.
 * Chain reactions occur if another volatile asteroid is in range.
 * A destroyed volatile cannot re-trigger itself (visited Set guard).
 */
function handleVolatileChainExplosion(originAsteroid) {
    const visited = new Set();
    const queue   = [originAsteroid];
    visited.add(originAsteroid);

    while (queue.length > 0) {
        const src = queue.shift();
        for (const a of asteroids) {
            if (visited.has(a)) continue;
            if (circleCollide(src.x, src.y, VOLATILE_AOE_RADIUS, a.x, a.y, 0)) {
                visited.add(a);
                score += getTypedAsteroidScore(a.sizeIndex, a.type);
                if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
                spawnAsteroidExplosion(a.x, a.y);
                spawnAsteroidTrail(a.x, a.y, a.sizeIndex);
                spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle);
                triggerShake([SHAKE_LARGE, SHAKE_MEDIUM, SHAKE_SMALL][a.sizeIndex]);
                if (a.type === 'volatile') queue.push(a);
            }
        }
    }

    asteroids = asteroids.filter(a => !visited.has(a));

    // UFO within AOE
    if (ufo && circleCollide(originAsteroid.x, originAsteroid.y, VOLATILE_AOE_RADIUS, ufo.x, ufo.y, 0)) {
        score += getUFOScore(ufo.size);
        if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
        spawnAsteroidExplosion(ufo.x, ufo.y);
        spawnUFODestructionTrail(ufo.x, ufo.y);
        spawnKillFlashVFX(ufo.x, ufo.y, null, makeUFOVerts(), 0);
        stopSaucerSound();
        ufo = null;
        ufoSpawnTimer = UFO_SPAWN_MIN + Math.random() * (UFO_SPAWN_MAX - UFO_SPAWN_MIN);
    }

    // Ship within AOE
    if (ship && !ship.dead && ship.invincibleTimer <= 0) {
        if (circleCollide(originAsteroid.x, originAsteroid.y, VOLATILE_AOE_RADIUS, ship.x, ship.y, 0)) {
            killShip();
        }
    }
}

function checkCollisions() {
    const shipR = SHIP_SIZE * 0.5;
    const ufoR  = 16;

    // Ship bullets → asteroids
    for (let bi = bullets.length - 1; bi >= 0; bi--) {
        const b = bullets[bi];
        let hit = false;
        for (let ai = asteroids.length - 1; ai >= 0; ai--) {
            const a = asteroids[ai];
            if (a.cracking) continue;
            if (!circleCollide(b.x, b.y, 2, a.x, a.y, a.radius * 0.85)) continue;

            const aType = a.type || 'normal';

            if (aType === 'volatile') {
                score += getTypedAsteroidScore(a.sizeIndex, 'volatile');
                if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
                spawnVolatileExplosionVFX(a.x, a.y);
                spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle);
                playVolatileExplosion();
                triggerShake(SHAKE_LARGE);
                handleVolatileChainExplosion(a);
                const impX = (b.x + a.x) / 2; const impY = (b.y + a.y) / 2;
                spawnImpactSparks(impX, impY, b.vx, b.vy, false);
                playImpactTick(IMPACT_TICK_FREQ_ASTEROID);
                bullets.splice(bi, 1);
                hit = true;
                break;
            } else if (aType === 'iron' && a.hp > 1) {
                a.hp--;
                a.flashTimer = IRON_FLASH_DURATION;
                spawnIronSparks(a.x, a.y);
                playIronHit();
                triggerShake(SHAKE_SMALL);
                const impX = (b.x + a.x) / 2; const impY = (b.y + a.y) / 2;
                spawnImpactSparks(impX, impY, b.vx, b.vy, false);
                playImpactTick(IMPACT_TICK_FREQ_ASTEROID);
                bullets.splice(bi, 1);
                hit = true;
                break;
            } else if (aType === 'iron') {
                // Final hit (hp === 1)
                score += getTypedAsteroidScore(a.sizeIndex, 'iron');
                if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
                spawnAsteroidExplosion(a.x, a.y);
                spawnAsteroidTrail(a.x, a.y, a.sizeIndex);
                spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle);
                playAsteroidExplosion();
                triggerShake([SHAKE_LARGE, SHAKE_MEDIUM, SHAKE_SMALL][a.sizeIndex]);
                a.cracking = true; a.crackTimer = CRACK_ANIM_DURATION; playCrackSound();
                const impX = (b.x + a.x) / 2; const impY = (b.y + a.y) / 2;
                spawnImpactSparks(impX, impY, b.vx, b.vy, false);
                playImpactTick(IMPACT_TICK_FREQ_ASTEROID);
                bullets.splice(bi, 1);
                hit = true;
                break;
            } else if (aType === 'crystal') {
                score += getTypedAsteroidScore(a.sizeIndex, 'crystal');
                if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
                spawnAsteroidExplosion(a.x, a.y);
                spawnAsteroidTrail(a.x, a.y, a.sizeIndex);
                spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle);
                playCrystalShatter();
                triggerShake([SHAKE_LARGE, SHAKE_MEDIUM, SHAKE_SMALL][a.sizeIndex]);
                a.cracking = true; a.crackTimer = CRACK_ANIM_DURATION; playCrackSound();
                // Guaranteed power-up drop
                const types = ['shield', 'rapidfire', 'spreadshot', 'extralife'];
                powerups.push(makePowerUp(a.x, a.y, types[Math.floor(Math.random() * 4)]));
                const impX = (b.x + a.x) / 2; const impY = (b.y + a.y) / 2;
                spawnImpactSparks(impX, impY, b.vx, b.vy, false);
                playImpactTick(IMPACT_TICK_FREQ_ASTEROID);
                bullets.splice(bi, 1);
                hit = true;
                break;
            } else {
                // normal
                score += getAsteroidScore(a.sizeIndex);
                if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
                spawnAsteroidExplosion(a.x, a.y);
                spawnAsteroidTrail(a.x, a.y, a.sizeIndex);
                spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle);
                playAsteroidExplosion();
                triggerShake([SHAKE_LARGE, SHAKE_MEDIUM, SHAKE_SMALL][a.sizeIndex]);
                a.cracking = true; a.crackTimer = CRACK_ANIM_DURATION; playCrackSound();
                if (shouldSpawnPowerUp(a.sizeIndex, Math.random())) {
                    const types = ['shield', 'rapidfire', 'spreadshot', 'extralife'];
                    powerups.push(makePowerUp(a.x, a.y, types[Math.floor(Math.random() * 4)]));
                }
                const impX = (b.x + a.x) / 2; const impY = (b.y + a.y) / 2;
                spawnImpactSparks(impX, impY, b.vx, b.vy, false);
                playImpactTick(IMPACT_TICK_FREQ_ASTEROID);
                bullets.splice(bi, 1);
                hit = true;
                break;
            }
        }
        if (hit) continue;

        // Ship bullets → UFO
        if (ufo && circleCollide(b.x, b.y, 2, ufo.x, ufo.y, ufoR)) {
            score += getUFOScore(ufo.size);
            if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
            spawnAsteroidExplosion(ufo.x, ufo.y);
            spawnUFODestructionTrail(ufo.x, ufo.y);
            spawnKillFlashVFX(ufo.x, ufo.y, null, makeUFOVerts(), 0);
            playAsteroidExplosion();
            triggerShake(SHAKE_UFO);
            stopSaucerSound();
            const impX = (b.x + ufo.x) / 2; const impY = (b.y + ufo.y) / 2;
            spawnImpactSparks(impX, impY, b.vx, b.vy, true);
            playImpactTick(IMPACT_TICK_FREQ_UFO);
            ufo = null;
            bullets.splice(bi, 1);
            ufoSpawnTimer = UFO_SPAWN_MIN + Math.random() * (UFO_SPAWN_MAX - UFO_SPAWN_MIN);
        }
    }

    // UFO bullets → asteroids (no score)
    if (ufo) {
        for (let bi = ufo.bullets.length - 1; bi >= 0; bi--) {
            const b = ufo.bullets[bi];
            for (let ai = asteroids.length - 1; ai >= 0; ai--) {
                const a = asteroids[ai];
                if (circleCollide(b.x, b.y, 2, a.x, a.y, a.radius * 0.85)) {
                    asteroids = splitAsteroid(a, asteroids);
                    ufo.bullets.splice(bi, 1);
                    break;
                }
            }
        }
    }

    // Asteroids destroy uncollected power-ups
    for (let pi = powerups.length - 1; pi >= 0; pi--) {
        for (const a of asteroids) {
            if (circleCollide(a.x, a.y, a.radius * 0.85, powerups[pi].x, powerups[pi].y, 12)) {
                spawnAsteroidExplosion(powerups[pi].x, powerups[pi].y);
                powerups.splice(pi, 1);
                break;
            }
        }
    }

    // UFO bullets destroy uncollected power-ups
    if (ufo) {
        for (let bi = ufo.bullets.length - 1; bi >= 0; bi--) {
            for (let pi = powerups.length - 1; pi >= 0; pi--) {
                if (circleCollide(ufo.bullets[bi].x, ufo.bullets[bi].y, 2, powerups[pi].x, powerups[pi].y, 12)) {
                    spawnAsteroidExplosion(powerups[pi].x, powerups[pi].y);
                    powerups.splice(pi, 1);
                    ufo.bullets.splice(bi, 1);
                    break;
                }
            }
        }
    }

    // Feature 011: Ship bullets → swarm members
    if (activeSwarmFormation) {
        const swarmMembers = activeSwarmFormation.members;
        for (let bi = bullets.length - 1; bi >= 0; bi--) {
            const b = bullets[bi];
            let hit = false;
            for (let mi = swarmMembers.length - 1; mi >= 0; mi--) {
                const m = swarmMembers[mi];
                if (!circleCollide(b.x, b.y, 2, m.x, m.y, m.radius)) continue;
                score += getSwarmMemberScore(m.isLeader);
                if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);
                spawnAsteroidExplosion(m.x, m.y);
                spawnAsteroidTrail(m.x, m.y, 2);
                spawnKillFlashVFX(m.x, m.y, 2, m.verts, 0);
                triggerShake(SHAKE_SMALL);
                if (m.isLeader) {
                    scatterSwarm();
                    playSwarmLeaderDestroySound();
                }
                swarmMembers.splice(mi, 1);
                bullets.splice(bi, 1);
                hit = true;
                checkSwarmCleared();
                break;
            }
            if (hit) continue;
        }
    }

    // Feature 011: Normal asteroids ↔ swarm members (mutual destruction)
    if (activeSwarmFormation) {
        const swarmMembers = activeSwarmFormation.members;
        for (let ai = asteroids.length - 1; ai >= 0; ai--) {
            const a = asteroids[ai];
            if (a.cracking) continue;
            let asteroidHit = false;
            for (let mi = swarmMembers.length - 1; mi >= 0; mi--) {
                const m = swarmMembers[mi];
                if (!circleCollide(a.x, a.y, a.radius * 0.85, m.x, m.y, m.radius)) continue;
                // Mutual destruction — no score for swarm member
                if (m.isLeader) {
                    scatterSwarm();
                    playSwarmLeaderDestroySound();
                }
                swarmMembers.splice(mi, 1);
                checkSwarmCleared();
                asteroidHit = true;
                spawnAsteroidExplosion(a.x, a.y);
                spawnAsteroidTrail(a.x, a.y, a.sizeIndex);
                asteroids = splitAsteroid(a, asteroids);
                break;
            }
            if (asteroidHit) { ai = Math.min(ai, asteroids.length - 1); }
        }
    }

    // Ship → asteroids / UFO / UFO bullets (only when not invincible or dead)
    if (!ship || ship.dead || ship.invincibleTimer > 0) return;

    // Ship collects power-ups
    for (let pi = powerups.length - 1; pi >= 0; pi--) {
        const pu = powerups[pi];
        if (circleCollide(ship.x, ship.y, SHIP_SIZE * 0.5, pu.x, pu.y, 12)) {
            collectPowerUp(pu);
            powerups.splice(pi, 1);
        }
    }

    for (const a of asteroids) {
        if (circleCollide(ship.x, ship.y, shipR, a.x, a.y, a.radius * 0.85)) {
            if (ship.activePowerUp && ship.activePowerUp.type === 'shield') {
                breakShield();
            } else {
                killShip();
            }
            return;
        }
    }

    // Feature 011: Ship → swarm members
    if (activeSwarmFormation) {
        for (const m of activeSwarmFormation.members) {
            if (circleCollide(ship.x, ship.y, shipR, m.x, m.y, m.radius)) {
                if (ship.activePowerUp && ship.activePowerUp.type === 'shield') {
                    breakShield();
                } else {
                    killShip();
                }
                return;
            }
        }
    }

    if (ufo) {
        if (circleCollide(ship.x, ship.y, shipR, ufo.x, ufo.y, ufoR)) {
            if (ship.activePowerUp && ship.activePowerUp.type === 'shield') {
                breakShield();
            } else {
                killShip();
            }
            return;
        }
        for (const b of ufo.bullets) {
            if (circleCollide(b.x, b.y, 2, ship.x, ship.y, shipR)) {
                if (ship.activePowerUp && ship.activePowerUp.type === 'shield') {
                    breakShield();
                } else {
                    killShip();
                }
                return;
            }
        }
    }
}

// =============================================================================
// Draw
// =============================================================================

function draw() {
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (gameState === 'ATTRACT') {
        drawAttract();
    } else if (gameState === 'GAME') {
        drawGame();
    } else if (gameState === 'GAME_OVER') {
        drawGame();
        drawGameOver();
    }

    if (impactFlashTimer > 0 && gameState !== 'ATTRACT') {
        const alpha = (impactFlashTimer / IMPACT_FLASH_DURATION) * IMPACT_FLASH_ALPHA;
        ctx.globalAlpha = alpha;
        ctx.fillStyle   = '#fff';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.globalAlpha = 1;
    }
}

function drawAttract() {
    for (const a of attractAsteroids) drawAsteroid(a);
    drawParticles();

    ctx.fillStyle  = '#fff';
    ctx.textAlign  = 'center';
    ctx.font       = '14px monospace';
    ctx.fillText('HIGH SCORE', WIDTH / 2, 38);
    ctx.font       = '24px monospace';
    ctx.fillText(String(highScore).padStart(6, '0'), WIDTH / 2, 64);

    ctx.font = '32px monospace';
    if (!coinInserted) {
        ctx.fillStyle = '#fff';
        ctx.fillText("INSERT COIN 'C'", WIDTH / 2, HEIGHT / 2);
    } else {
        // Blink at ~1 Hz
        if (Math.floor(blinkTimer) % 2 === 0) {
            ctx.fillStyle = '#fff';
            ctx.fillText("PRESS '1' TO START", WIDTH / 2, HEIGHT / 2);
        }
    }
}

function drawGame() {
    const raw = calcShakeOffset(shakeIntensity);
    const ox = Math.max(-shakeIntensity, Math.min(shakeIntensity, raw.ox));
    const oy = Math.max(-shakeIntensity, Math.min(shakeIntensity, raw.oy));
    ctx.save();
    ctx.translate(ox, oy);

    drawTrailParticles();
    drawExplosionRings();
    drawBulletTrailSegs();
    for (const a of asteroids) drawAsteroid(a);

    // Ship bullets (white)
    ctx.fillStyle = '#fff';
    for (const b of bullets) ctx.fillRect(b.x - 1, b.y - 1, 2, 2);

    // Draw ship aura (handles own invincibility pulse internally)
    if (ship && !ship.dead) drawShipAura(ship);

    // Draw ship (blink when invincible)
    if (ship && !ship.dead) {
        const showShip = ship.invincibleTimer <= 0 || Math.floor(blinkTimer * 8) % 2 === 0;
        if (showShip) drawShip(ship);
    }

    // UFO and its bullets
    if (ufo) {
        drawUFO(ufo);
        ctx.fillStyle = '#ff0';
        for (const b of ufo.bullets) ctx.fillRect(b.x - 1, b.y - 1, 2, 2);
    }

    drawGrazeGlows();
    drawParticles();
    drawImpactSparks();
    for (const p of powerups) drawPowerUp(p);
    if (ship && !ship.dead && ship.activePowerUp && ship.activePowerUp.type === 'shield') {
        drawShieldBubble(ship);
    }
    drawKillFlashRings();
    drawAfterimageLines();
    drawLightningBolts();
    drawLightningNodes();
    drawSwarmAsteroids();
    drawSwarmClearedTexts();
    drawHUD();

    ctx.restore();
}

function drawSwarmAsteroids() {
    if (!activeSwarmFormation) return;
    const pulseAlpha = SWARM_PULSE_ALPHA_MIN +
        (SWARM_PULSE_ALPHA_MAX - SWARM_PULSE_ALPHA_MIN) *
        (0.5 + 0.5 * Math.sin(blinkTimer * 2 * Math.PI * SWARM_PULSE_HZ));

    for (const m of activeSwarmFormation.members) {
        const color     = m.isLeader ? SWARM_COLOR_LEADER : SWARM_COLOR_MEMBER;
        const glowAlpha = m.isLeader ? 0.25 : 0.15;
        const lineW     = m.isLeader ? 1.5 : 1;

        ctx.save();
        ctx.translate(m.x, m.y);

        // Outer glow (shape at +2px radius)
        ctx.globalAlpha = glowAlpha;
        ctx.strokeStyle = color;
        ctx.lineWidth   = 1;
        ctx.save();
        ctx.scale((m.radius + 2) / m.radius, (m.radius + 2) / m.radius);
        ctx.beginPath();
        ctx.moveTo(m.verts[0].x, m.verts[0].y);
        for (let i = 1; i < m.verts.length; i++) ctx.lineTo(m.verts[i].x, m.verts[i].y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // Main polygon with pulse alpha
        ctx.globalAlpha = pulseAlpha;
        ctx.strokeStyle = color;
        ctx.lineWidth   = lineW;
        ctx.beginPath();
        ctx.moveTo(m.verts[0].x, m.verts[0].y);
        for (let i = 1; i < m.verts.length; i++) ctx.lineTo(m.verts[i].x, m.verts[i].y);
        ctx.closePath();
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.restore();
    }
}

function drawSwarmClearedTexts() {
    if (!swarmClearedTexts || swarmClearedTexts.length === 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font      = '48px monospace';  // 2x HUD 24px font
    for (const t of swarmClearedTexts) {
        const alpha = Math.max(0, t.life / t.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle   = SWARM_COLOR_MEMBER;
        ctx.fillText('SWARM CLEARED', t.x, t.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle  = '#fff';
    ctx.font       = '48px monospace';
    ctx.textAlign  = 'center';
    ctx.fillText('GAME OVER', WIDTH / 2, HEIGHT / 2);
}

function drawShipAura(s) {
    const r = AURA_IDLE_RADIUS + (AURA_ACTIVE_RADIUS - AURA_IDLE_RADIUS) * s.activityLevel;
    let baseAlpha = AURA_IDLE_ALPHA + (AURA_ACTIVE_ALPHA - AURA_IDLE_ALPHA) * s.activityLevel;

    // Channel arithmetic: lerp white → thrust color when thrusting, then blend toward fire color
    let cr = 255, cg = 255, cb = 255;
    if (s.thrusting) {
        // AURA_THRUST_COLOR #00CCFF = (0, 204, 255)
        cr = Math.round(255 + (0   - 255) * s.activityLevel);
        cg = Math.round(255 + (204 - 255) * s.activityLevel);
        // cb stays 255 (both endpoints are 255)
    }
    // AURA_FIRE_COLOR #FF8800 = (255, 136, 0)
    cr = Math.round(cr + (255 - cr) * s.fireColorBlend);
    cg = Math.round(cg + (136 - cg) * s.fireColorBlend);
    cb = Math.round(cb + (0   - cb) * s.fireColorBlend);

    const toHex = v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0').toUpperCase();
    let color = `#${toHex(cr)}${toHex(cg)}${toHex(cb)}`;

    if (s.invincibleTimer > 0) {
        baseAlpha = (Math.floor(blinkTimer * AURA_PULSE_HZ * 2) % 2 === 0) ? AURA_ACTIVE_ALPHA : 0;
        color = '#FFFFFF';
    }

    ctx.save();
    ctx.fillStyle = color;

    // Outermost ring
    ctx.globalAlpha = baseAlpha * 0.3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Middle ring
    ctx.globalAlpha = baseAlpha * 0.6;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r * 0.66, 0, Math.PI * 2);
    ctx.fill();

    // Innermost ring
    ctx.globalAlpha = baseAlpha;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r * 0.33, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawThrustFlare(s) {
    // Called from within drawShip's translated+rotated ctx block
    if (!s.thrusting) return;
    const flareLen = FLARE_LEN_MIN + Math.random() * (FLARE_LEN_MAX - FLARE_LEN_MIN);
    const bx = -SHIP_SIZE * 0.4;   // rear outlet x in ship-local space
    const tipX = bx - flareLen;
    const colors = ['#FFFFFF', '#FFDD00', '#FF6600', '#FF2200'];
    const widths = [3, 2.5, 2, 1];
    for (let i = 0; i < 4; i++) {
        const t0 = i / 4;
        const t1 = (i + 1) / 4;
        const x0 = bx + (tipX - bx) * t0 + (Math.random() * 4 - 2);
        const y0 = (Math.random() * 4 - 2);
        const x1 = bx + (tipX - bx) * t1 + (Math.random() * 4 - 2);
        const y1 = (Math.random() * 4 - 2);
        ctx.strokeStyle = colors[i];
        ctx.lineWidth   = widths[i];
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
    }
}

function drawMuzzleFlash(s) {
    // Called from within drawShip's translated+rotated ctx block
    if (s.muzzleFlashTimer <= 0) return;
    const halfSize = s.muzzleFlashTimer > MUZZLE_FLASH_DURATION * 0.5 ? 4 : 2;
    const alpha    = s.muzzleFlashTimer / MUZZLE_FLASH_DURATION;
    const nx = SHIP_SIZE;
    const ny = 0;

    ctx.fillStyle   = '#FFFFFF';
    ctx.globalAlpha = alpha;

    // Axis-aligned diamond
    ctx.beginPath();
    ctx.moveTo(nx,             ny - halfSize);
    ctx.lineTo(nx + halfSize,  ny);
    ctx.lineTo(nx,             ny + halfSize);
    ctx.lineTo(nx - halfSize,  ny);
    ctx.closePath();
    ctx.fill();

    // 45°-rotated diamond (tilted square)
    const d = halfSize * 0.707;
    ctx.beginPath();
    ctx.moveTo(nx - d, ny - d);
    ctx.lineTo(nx + d, ny - d);
    ctx.lineTo(nx + d, ny + d);
    ctx.lineTo(nx - d, ny + d);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 1;
}

function drawShip(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 2;

    // Triangle hull
    ctx.beginPath();
    ctx.moveTo( SHIP_SIZE,           0);
    ctx.lineTo(-SHIP_SIZE * 0.6, -SHIP_SIZE * 0.5);
    ctx.lineTo(-SHIP_SIZE * 0.4,  0);
    ctx.lineTo(-SHIP_SIZE * 0.6,  SHIP_SIZE * 0.5);
    ctx.closePath();
    ctx.stroke();

    // Feature 007: animated thrust flare and muzzle flash
    drawThrustFlare(s);
    drawMuzzleFlash(s);

    ctx.restore();
}

function drawFractureLines(a, alpha) {
    if (!a.fractureLines || a.fractureLines.length === 0 || alpha <= 0) return;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.globalAlpha = alpha;
    for (const line of a.fractureLines) {
        ctx.beginPath();
        ctx.moveTo(line.p1.x, line.p1.y);
        ctx.lineTo(line.p2.x, line.p2.y);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

function drawCrackingAsteroid(a) {
    const progress    = 1.0 - (a.crackTimer / CRACK_ANIM_DURATION);
    const flashRatio  = CRACK_FLASH_DURATION / CRACK_ANIM_DURATION;
    const fracAlpha   = progress < flashRatio ? progress / flashRatio : 1.0;
    const splitOffset = progress > flashRatio
        ? (CRACK_SPLIT_DISTANCE / 2) * ((progress - flashRatio) / (1.0 - flashRatio))
        : 0;

    // Normal vector of first fracture line for the split direction
    const line0 = (a.fractureLines && a.fractureLines.length > 0)
        ? a.fractureLines[0]
        : { p1: { x: 0, y: 0 }, p2: { x: 1, y: 0 } };
    const dx  = line0.p2.x - line0.p1.x;
    const dy  = line0.p2.y - line0.p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx  = -dy / len;
    const ny  =  dx / len;

    const aType = a.type || 'normal';
    let strokeColor;
    if      (aType === 'crystal')  strokeColor = '#00FFFF';
    else if (aType === 'iron')     strokeColor = '#AAAA44';
    else if (aType === 'volatile') strokeColor = '#FF4400';
    else                           strokeColor = '#fff';

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth   = 2;

    // Draw two offset copies of the polygon outline
    for (const sign of [1, -1]) {
        ctx.save();
        ctx.translate(nx * splitOffset * sign, ny * splitOffset * sign);
        ctx.beginPath();
        ctx.moveTo(a.verts[0].x, a.verts[0].y);
        for (let i = 1; i < a.verts.length; i++) ctx.lineTo(a.verts[i].x, a.verts[i].y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }

    drawFractureLines(a, fracAlpha);
}

function drawAsteroid(a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);

    if (a.cracking) {
        drawCrackingAsteroid(a);
        ctx.restore();
        return;
    }

    const aType = a.type || 'normal';

    if (aType === 'crystal') {
        ctx.strokeStyle = '#00FFFF';
        ctx.lineWidth   = 2;
        ctx.beginPath();
        ctx.moveTo(a.verts[0].x, a.verts[0].y);
        for (let i = 1; i < a.verts.length; i++) ctx.lineTo(a.verts[i].x, a.verts[i].y);
        ctx.closePath();
        ctx.stroke();
        // Inner glow: 50% scale, 20% opacity
        ctx.save();
        ctx.scale(0.5, 0.5);
        ctx.globalAlpha = 0.2;
        ctx.strokeStyle = '#00FFFF';
        ctx.beginPath();
        ctx.moveTo(a.verts[0].x, a.verts[0].y);
        for (let i = 1; i < a.verts.length; i++) ctx.lineTo(a.verts[i].x, a.verts[i].y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    } else if (aType === 'volatile') {
        // Sinusoidal pulse: alpha 0.6 to 1.0 at 3 Hz
        const pulseAlpha = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(blinkTimer * 2 * Math.PI * 3));
        ctx.globalAlpha = pulseAlpha;
        ctx.strokeStyle = '#FF4400';
        ctx.lineWidth   = 2;
        ctx.beginPath();
        ctx.moveTo(a.verts[0].x, a.verts[0].y);
        for (let i = 1; i < a.verts.length; i++) ctx.lineTo(a.verts[i].x, a.verts[i].y);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
    } else if (aType === 'iron') {
        ctx.strokeStyle = (a.flashTimer > 0) ? '#FFFFFF' : '#AAAA44';
        ctx.lineWidth   = 3;
        ctx.beginPath();
        ctx.moveTo(a.verts[0].x, a.verts[0].y);
        for (let i = 1; i < a.verts.length; i++) ctx.lineTo(a.verts[i].x, a.verts[i].y);
        ctx.closePath();
        ctx.stroke();
        // Feature 008: iron fracture lines visible as damage accumulates
        drawFractureLines(a, getIronFractureAlpha(a.hp));
    } else {
        // normal
        ctx.strokeStyle = '#fff';
        ctx.lineWidth   = 2;
        ctx.beginPath();
        ctx.moveTo(a.verts[0].x, a.verts[0].y);
        for (let i = 1; i < a.verts.length; i++) ctx.lineTo(a.verts[i].x, a.verts[i].y);
        ctx.closePath();
        ctx.stroke();
    }

    ctx.restore();
}

function drawUFO(u) {
    ctx.save();
    ctx.translate(u.x, u.y);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 2;

    // Bottom hull oval
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Top dome arc
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 7, 0, Math.PI, 0);
    ctx.stroke();

    ctx.restore();
}

function drawBulletTrailSegs() {
    ctx.save();
    ctx.lineWidth = BULLET_TRAIL_LINE_WIDTH;
    const drawSeg = (seg) => {
        if (seg.life <= 0) return;
        const t     = 1 - (seg.life / seg.maxLife);
        const color = getBulletTrailColor(seg.isUFO, t);
        const alpha = BULLET_TRAIL_SEG_ALPHA_START * (seg.life / seg.maxLife);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
    };
    for (const b of bullets) {
        if (b.trailSegs) for (const seg of b.trailSegs) drawSeg(seg);
    }
    if (ufo) {
        for (const b of ufo.bullets) {
            if (b.trailSegs) for (const seg of b.trailSegs) drawSeg(seg);
        }
    }
    for (const seg of orphanedBulletTrailSegs) drawSeg(seg);
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawGrazeGlows() {
    ctx.save();
    for (const g of grazeGlows) {
        const t = g.life / g.maxLife;
        ctx.globalAlpha = g.maxAlpha * t;
        ctx.strokeStyle = '#FFFF44';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawImpactSparks() {
    ctx.save();
    ctx.lineWidth = 1;
    for (const s of impactSparks) {
        if (s.life <= 0) continue;
        const alpha = s.life / s.maxLife;
        ctx.globalAlpha = alpha;
        const color = s.life <= IMPACT_SPARK_WHITE_THRESHOLD
            ? '#FFFFFF'
            : (s.isUFO ? IMPACT_SPARK_COLOR_UFO : IMPACT_SPARK_COLOR_ASTEROID);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + Math.cos(s.angle) * s.len, s.y + Math.sin(s.angle) * s.len);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawParticles() {
    for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        if (p.type === 'segment') {
            ctx.strokeStyle = p.color || '#fff';
            ctx.lineWidth   = 2;
            ctx.beginPath();
            ctx.moveTo(p.x + p.x1, p.y + p.y1);
            ctx.lineTo(p.x + p.x2, p.y + p.y2);
            ctx.stroke();
        } else if (p.type === 'dust') {
            ctx.globalAlpha = alpha * (p.baseAlpha || DUST_ALPHA);
            ctx.fillStyle = p.color || DUST_COLOR;
            ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
        } else {
            ctx.fillStyle = p.color || '#fff';
            ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
    }
}

function drawTrailParticles() {
    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
        const p = trailPool[i];
        if (!p || p.life <= 0) continue;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

function drawExplosionRings() {
    for (const ring of explosionRings) {
        ctx.globalAlpha = (ring.life / ring.maxLife) * 0.8;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

function drawKillFlashRings() {
    for (const ring of killFlashRings) {
        const t = ring.elapsed / KILL_FLASH_RING_DURATION;
        ctx.globalAlpha = Math.max(0, 1.0 - t);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = KILL_FLASH_LINE_WIDTH_START + (KILL_FLASH_LINE_WIDTH_END - KILL_FLASH_LINE_WIDTH_START) * t;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, Math.max(0.1, ring.maxRadius * t), 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

function drawAfterimageLines() {
    for (const line of afterimageLines) {
        let x1, y1, x2, y2, alpha;
        if (line.timer < AFTERIMAGE_HOLD) {
            x1 = line.x1; y1 = line.y1;
            x2 = line.x2; y2 = line.y2;
            alpha = AFTERIMAGE_ALPHA_START;
        } else {
            const shrinkT = Math.min(1, (line.timer - AFTERIMAGE_HOLD) / AFTERIMAGE_SHRINK);
            x1 = line.x1 + (line.cx - line.x1) * shrinkT;
            y1 = line.y1 + (line.cy - line.y1) * shrinkT;
            x2 = line.x2 + (line.cx - line.x2) * shrinkT;
            y2 = line.y2 + (line.cy - line.y2) * shrinkT;
            alpha = AFTERIMAGE_ALPHA_START * (1 - shrinkT);
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

function drawLightningBolts() {
    if (!ctx) return;
    for (const bolt of lightningBolts) {
        let globalAlpha;
        if (bolt.elapsed < LIGHTNING_BOLT_FADE_START) {
            globalAlpha = 1.0;
        } else {
            globalAlpha = Math.max(0, 1.0 - (bolt.elapsed - LIGHTNING_BOLT_FADE_START) / (bolt.maxTime - LIGHTNING_BOLT_FADE_START));
        }

        for (const link of bolt.links) {
            if (bolt.elapsed < link.visibleAt) continue;

            // Primary jagged polyline
            ctx.save();
            ctx.globalAlpha = globalAlpha;
            ctx.strokeStyle = '#00FFFF';
            ctx.lineWidth   = LIGHTNING_PRIMARY_LINE_WIDTH;
            ctx.beginPath();
            ctx.moveTo(link.src.x, link.src.y);
            for (const v of link.verts) ctx.lineTo(v.x, v.y);
            ctx.lineTo(link.tgt.x, link.tgt.y);
            ctx.stroke();

            // Forks on random segments
            const allPts = [link.src, ...link.verts, link.tgt];
            for (let i = 0; i < allPts.length - 1; i++) {
                if (Math.random() > LIGHTNING_FORK_CHANCE) continue;
                const a  = allPts[i];
                const b  = allPts[i + 1];
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const len = Math.hypot(dx, dy) || 1;
                const px  = -dy / len;
                const py  =  dx / len;
                const forkLen    = LIGHTNING_FORK_LENGTH_MIN + Math.random() * (LIGHTNING_FORK_LENGTH_MAX - LIGHTNING_FORK_LENGTH_MIN);
                const perpOffset = (Math.random() * 2 - 1) * forkLen * 0.5;
                const fx1 = mx + px * perpOffset;
                const fy1 = my + py * perpOffset;
                const forkAngle = Math.atan2(py, px) + (Math.random() - 0.5) * Math.PI * 0.5;
                const fx2 = fx1 + Math.cos(forkAngle) * forkLen;
                const fy2 = fy1 + Math.sin(forkAngle) * forkLen;
                ctx.globalAlpha = globalAlpha * 0.5;
                ctx.strokeStyle = '#4488FF';
                ctx.lineWidth   = LIGHTNING_FORK_LINE_WIDTH;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(fx1, fy1);
                ctx.lineTo(fx2, fy2);
                ctx.stroke();
            }
            ctx.restore();
        }
    }
    ctx.globalAlpha = 1;
}

function drawLightningNodes() {
    if (!ctx) return;
    ctx.save();
    for (const node of lightningNodes) {
        const t      = node.life / node.maxLife;
        const radius = Math.max(0.1, LIGHTNING_NODE_RADIUS * t);
        ctx.globalAlpha = t;
        ctx.fillStyle   = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawLightningChargeBar() {
    if (!ship || !ctx) return;
    const bx = WIDTH - 20;
    const by = HEIGHT / 2 - LIGHTNING_HUD_HEIGHT / 2;

    // Border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth   = 1;
    ctx.strokeRect(bx - 1, by - 1, LIGHTNING_HUD_WIDTH + 2, LIGHTNING_HUD_HEIGHT + 2);

    // Background
    ctx.fillStyle = '#002244';
    ctx.fillRect(bx, by, LIGHTNING_HUD_WIDTH, LIGHTNING_HUD_HEIGHT);

    // Fill bar
    const fillH = (ship.lightningCharge / LIGHTNING_CHARGE_MAX) * LIGHTNING_HUD_HEIGHT;
    if (fillH > 0) {
        const grad = ctx.createLinearGradient(0, by + LIGHTNING_HUD_HEIGHT, 0, by);
        grad.addColorStop(0,   '#002244');
        grad.addColorStop(0.5, '#00CCFF');
        grad.addColorStop(1.0, '#FFFFFF');
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by + LIGHTNING_HUD_HEIGHT - fillH, LIGHTNING_HUD_WIDTH, fillH);
    }

    // Pulse overlay when fully charged
    if (ship.lightningCharge >= LIGHTNING_CHARGE_MAX) {
        const pulseAlpha = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(blinkTimer * 2 * Math.PI * LIGHTNING_HUD_PULSE_HZ));
        ctx.globalAlpha = pulseAlpha;
        ctx.fillStyle   = '#FFFFFF';
        ctx.fillRect(bx, by, LIGHTNING_HUD_WIDTH, LIGHTNING_HUD_HEIGHT);
        ctx.globalAlpha = 1;
    }
}

function drawShieldBubble(s) {
    const r = SHIELD_RADIUS_MIN +
              (SHIELD_RADIUS_MAX - SHIELD_RADIUS_MIN) * 0.5 * (1 + Math.sin(blinkTimer * Math.PI * 2));
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r + SHIP_SIZE, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
}

function drawPowerUp(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    const pulse = 0.5 + 0.5 * Math.sin(blinkTimer * Math.PI * 4);

    let color;
    let drawShape;
    if (p.type === 'shield') {
        color = '#0ff';
        drawShape = (scale) => {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
                const r = 10 * scale;
                if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                else         ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.stroke();
        };
    } else if (p.type === 'rapidfire') {
        color = '#f80';
        drawShape = (scale) => {
            const s = 10 * scale;
            ctx.beginPath();
            ctx.moveTo(s, 0); ctx.lineTo(-s * 0.5, -s * 0.6); ctx.lineTo(-s * 0.5, s * 0.6);
            ctx.closePath(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(s * 0.5, 0); ctx.lineTo(-s, -s * 0.6); ctx.lineTo(-s, s * 0.6);
            ctx.closePath(); ctx.stroke();
        };
    } else if (p.type === 'spreadshot') {
        color = '#f0f';
        drawShape = (scale) => {
            const r = 3 * scale;
            const offsets = [[-Math.PI / 9, 1], [0, 0], [Math.PI / 9, 1]];
            for (const [a, d] of offsets) {
                const ox = Math.cos(a - Math.PI / 2) * 8 * scale * d;
                const oy = Math.sin(a - Math.PI / 2) * 8 * scale * d;
                ctx.beginPath();
                ctx.arc(ox, oy, r, 0, Math.PI * 2);
                ctx.stroke();
            }
        };
    } else { // extralife
        color = '#0f0';
        drawShape = (scale) => {
            const h = 7 * scale;
            ctx.beginPath();
            ctx.moveTo(-h, 0); ctx.lineTo(h, 0);
            ctx.moveTo(0, -h); ctx.lineTo(0, h);
            ctx.stroke();
        };
    }

    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.save(); ctx.scale(1.4, 1.4); drawShape(1); ctx.restore();

    ctx.globalAlpha = pulse;
    ctx.lineWidth = 2;
    drawShape(1);

    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawPowerUpHUD() {
    if (!ship || !ship.activePowerUp || ship.activePowerUp.type === 'extralife') return;
    const pu = ship.activePowerUp;
    const colors = { shield: '#0ff', rapidfire: '#f80', spreadshot: '#f0f' };
    const c = colors[pu.type] || '#fff';
    const barW = 80;
    const barH = 4;
    const bx = 20;
    const by = 85;
    const fill = Math.max(0, pu.timer / POWERUP_DURATION) * barW;
    ctx.fillStyle = '#333';
    ctx.fillRect(bx, by, barW, barH);
    ctx.fillStyle = c;
    ctx.fillRect(bx, by, fill, barH);
    ctx.fillStyle = c;
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(pu.type.toUpperCase(), bx, by - 3);
}

function drawHUD() {
    ctx.fillStyle  = '#fff';
    ctx.font       = '24px monospace';
    ctx.textAlign  = 'left';
    ctx.fillText(String(score).padStart(6, '0'), 20, 40);

    // High score (centered)
    ctx.textAlign = 'center';
    ctx.font      = '14px monospace';
    ctx.fillText('HIGH SCORE', WIDTH / 2, 25);
    ctx.font      = '24px monospace';
    ctx.fillText(String(highScore).padStart(6, '0'), WIDTH / 2, 50);

    // Lives icons
    for (let i = 0; i < lives; i++) drawMiniShip(20 + i * 26, 68);
    drawPowerUpHUD();
    if (ship && !ship.dead) drawLightningChargeBar();
}

function drawMiniShip(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.5;
    ctx.beginPath();
    ctx.moveTo( 8,  0);
    ctx.lineTo(-5, -4);
    ctx.lineTo(-3,  0);
    ctx.lineTo(-5,  4);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
}

// =============================================================================
// Main loop
// =============================================================================

function loop(timestamp) {
    let dt = (timestamp - lastTime) / 1000;
    dt     = Math.min(dt, 0.1);   // cap spiral-of-death guard
    lastTime = timestamp;

    update(dt);
    draw();

    if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(loop);
    }
}

// =============================================================================
// Bootstrap (browser only)
// =============================================================================

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}

// =============================================================================
// Exports for Node.js unit testing
// =============================================================================

if (typeof module !== 'undefined') {
    module.exports = {
        wrapPosition,
        circleCollide,
        splitAsteroid,
        getAsteroidScore,
        getUFOScore,
        updateBullets,
        rotateShip,
        applyThrust,
        canFire,
        getNextGameState,
        decrementLives,
        nextLevelAsteroidCount,
        isSafeSpawnPosition,
        aimAngle,
        makePowerUp,
        updatePowerUps,
        shouldSpawnPowerUp,
        getMaxBullets,
        getSpreadShotBullets,
        decayShakeIntensity,
        calcShakeOffset,
        getAsteroidTrailCount,
        assignAsteroidType,
        getTypedAsteroidScore,
        getKillFlashColor,
        getKillFlashBaseRadius,
        getKillFlashBonusRadius,
        getNextComboBonus,
        updateShipActivity,
        addFireActivity,
        generateFractureLines,
        getFractureLineCount,
        getIronFractureAlpha,
        getBulletTrailColor,
        checkGraze,
        getLightningChargeAfterKill,
        calcLightningJaggedVerts,
        canFireLightning,
        findLightningTargets,
        generateSwarmAsteroidVerts,
        calcSwarmMemberOffsets,
        getSwarmMemberScore,
        shouldSpawnSwarm,
    };
}
