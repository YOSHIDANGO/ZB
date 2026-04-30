// ═══════════════════════════════════════════════════════════════
//  Audio.js — Web Audio API 効果音合成
// ═══════════════════════════════════════════════════════════════
let ctx = null;
let phaserGame = null;
const managedSounds = new Map();

let currentBgm = null;
let currentBgmKey = '';
let bgmFadeTween = null;

function stopSoundInstance(sound) {
    if (!sound) return;
    try { sound.stop(); } catch (e) {}
    try { sound.destroy(); } catch (e) {}
}

function clearCurrentBgm() {
    if (bgmFadeTween) {
        try { bgmFadeTween.stop(); } catch (e) {}
        bgmFadeTween = null;
    }
    stopSoundInstance(currentBgm);
    currentBgm = null;
    currentBgmKey = '';
}

function fadeOutAndDispose(scene, sound, duration = 1000) {
    if (!scene || !sound) {
        stopSoundInstance(sound);
        return;
    }
    try {
        if (bgmFadeTween) {
            try { bgmFadeTween.stop(); } catch (e) {}
            bgmFadeTween = null;
        }
        bgmFadeTween = scene.tweens.add({
            targets: sound,
            volume: 0,
            duration,
            ease: 'Linear',
            onComplete: () => {
                bgmFadeTween = null;
                stopSoundInstance(sound);
            },
        });
    } catch (e) {
        stopSoundInstance(sound);
    }
}

export function playBgm(scene, key, config = {}) {
    try {
        if (!scene || !scene.cache?.audio?.exists(key)) return null;
        const volume = config.volume ?? 0.72;
        const loop = config.loop ?? true;

        if (currentBgm && currentBgmKey === key) {
            currentBgm.setLoop(loop);
            currentBgm.setVolume(volume);
            if (!currentBgm.isPlaying) currentBgm.play();
            return currentBgm;
        }

        const prevBgm = currentBgm;
        const prevKey = currentBgmKey;
        currentBgm = null;
        currentBgmKey = '';

        const nextBgm = scene.sound.add(key, { loop, volume });
        currentBgm = nextBgm;
        currentBgmKey = key;
        nextBgm.once('destroy', () => {
            if (currentBgm === nextBgm) {
                currentBgm = null;
                currentBgmKey = '';
            }
        });
        nextBgm.play();

        if (prevBgm) {
            const needFade = prevKey === 'rush_bgm' || prevKey === 'boss_bgm';
            if (needFade && prevBgm !== nextBgm) {
                const fadeDuration = prevKey === 'boss_bgm' ? 1400 : 1200;
                fadeOutAndDispose(scene, prevBgm, fadeDuration);
            } else {
                stopSoundInstance(prevBgm);
            }
        }

        return nextBgm;
    } catch (e) {
        return null;
    }
}

export function stopBgm() {
    clearCurrentBgm();
}

export function getCurrentBgmKey() {
    return currentBgmKey;
}

export function initSfx(game) {
    phaserGame = game;
}

export function playSfx(key, config = {}) {
    try {
        if (phaserGame && phaserGame.cache && phaserGame.cache.audio && phaserGame.cache.audio.exists(key)) {
            phaserGame.sound.play(key, config);
            return true;
        }
    } catch(e) {}
    return false;
}
function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    // モバイルで停止していたら再開
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}

// ── 基本波形生成 ─────────────────────────────────────────────
function tone(freq, type, dur, gain = 0.2, detune = 0, delay = 0) {
    try {
        const c = ac();
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.value = freq;
        o.detune.value = detune;
        g.gain.setValueAtTime(gain, c.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
        o.connect(g); g.connect(c.destination);
        o.start(c.currentTime + delay);
        o.stop(c.currentTime + delay + dur);
    } catch(e) {}
}

// ── ホワイトノイズ生成（打撃・銃声に使用） ────────────────────
function noise(dur, gain = 0.3, delay = 0, highpass = 0, lowpass = 22000) {
    try {
        const c    = ac();
        const sr   = c.sampleRate;
        const buf  = c.createBuffer(1, Math.ceil(sr * dur), sr);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource();
        src.buffer = buf;
        const g = c.createGain();
        g.gain.setValueAtTime(gain, c.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
        // フィルタチェーン
        let node = src;
        if (highpass > 0) {
            const hp = c.createBiquadFilter();
            hp.type = 'highpass'; hp.frequency.value = highpass;
            node.connect(hp); node = hp;
        }
        if (lowpass < 22000) {
            const lp = c.createBiquadFilter();
            lp.type = 'lowpass'; lp.frequency.value = lowpass;
            node.connect(lp); node = lp;
        }
        node.connect(g); g.connect(c.destination);
        src.start(c.currentTime + delay);
    } catch(e) {}
}

// ── 打撃音（バット系）──────────────────────────────────────────
// 低域ノイズ（ドスッ感）+ 高域ノイズ（スパッ感）+ 軽い唸り
export function sfxPunch1() {
    if (playSfx('bat_hit', { volume: 0.7 })) return;
    noise(0.055, 0.55, 0,     200,  2200);  // 鈍い打撃ノイズ
    tone(95, 'sawtooth', 0.06, 0.20, 0, 0); // 低音ボディ
}
export function sfxPunch2() {
    if (playSfx('bat_hit', { volume: 0.78 })) return;
    noise(0.065, 0.62, 0,     180,  2600);  // やや重い
    noise(0.025, 0.18, 0.01, 1800, 8000);  // 高域スパッ
    tone(80, 'sawtooth', 0.07, 0.22, 0, 0);
}
export function sfxPunch3() {
    if (playSfx('bat_hit', { volume: 0.85 })) return;
    // フィニッシャー：重い一撃
    noise(0.10,  0.75, 0,    100,  1800);   // ドスン低域
    noise(0.04,  0.28, 0.01, 2000, 9000);  // スパッ高域
    tone(60,  'sawtooth', 0.12, 0.30, 0,    0);   // 重低音
    tone(120, 'square',   0.06, 0.15, 0, 0.02);   // 付帯音
}

// ── 銃声（リアル系）────────────────────────────────────────────
// 爆発的なアタック + 高域残響 + 低音ボン
export function sfxShot() {
    if (playSfx('gunshot', { volume: 0.7 })) return;
    // 爆発アタック
    noise(0.008, 1.2,  0,    200, 20000);  // ドン（全帯域）
    noise(0.12,  0.45, 0.005, 800, 6000); // 残響中域
    noise(0.06,  0.22, 0.002, 3000, 18000); // 高域キン
    // 低域ボン
    tone(80,  'sawtooth', 0.08, 0.35, 0, 0);
    tone(140, 'square',   0.04, 0.15, 0, 0.003);
    // ピッチダウン（銃声のピッチフォール感）
    try {
        const c = ac();
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(320, c.currentTime);
        o.frequency.exponentialRampToValueAtTime(40, c.currentTime + 0.09);
        g.gain.setValueAtTime(0.20, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.10);
        o.connect(g); g.connect(c.destination);
        o.start(); o.stop(c.currentTime + 0.11);
    } catch(e) {}
}

// ── プレイヤー被弾音 ───────────────────────────────────────────
export function sfxHurt() {
    if (playSfx('hurt', { volume: 0.6 })) return;
    noise(0.08, 0.40, 0, 300, 4000);
    tone(180, 'sawtooth', 0.08, 0.18);
}


// ── クリティカル音 ─────────────────────────────────────────────
export function sfxCrit() {
    if (playSfx('crit', { volume: 0.78 })) return;
    noise(0.04, 0.45, 0, 1800, 12000);
    tone(1200, 'square', 0.05, 0.12);
    tone(760, 'sine', 0.08, 0.10, 0, 0.015);
}

// ── 死亡音 ─────────────────────────────────────────────────────
export function sfxDie() {
    if (playSfx('zombie_die', { volume: 0.72 })) return;
    noise(0.15, 0.55, 0, 100, 2000);
    tone(90,  'sawtooth', 0.20, 0.28);
    tone(60,  'square',   0.15, 0.20, 0, 0.04);
}

// ── アイテム取得音 ─────────────────────────────────────────────
export function sfxItem() {
    if (playSfx('item', { volume: 0.7 })) return;
    tone(660, 'sine', 0.06, 0.18);
    tone(880, 'sine', 0.06, 0.16, 0, 0.06);
    tone(1100,'sine', 0.04, 0.12, 0, 0.10);
}

// ── ボス咆哮 ───────────────────────────────────────────────────
export function sfxBossRoar() {
    if (playSfx('boss_roar', { volume: 0.75 })) return;
    for (let i = 0; i < 4; i++) {
        noise(0.35, 0.30, i * 0.10, 60, 800);
        tone(90 - i * 18, 'sawtooth', 0.5, 0.26, 0, i * 0.11);
    }
}

// ── UI音 ──────────────────────────────────────────────────────
export function sfxSelect() { if (playSfx('select', { volume: 0.5 })) return; tone(440, 'sine', 0.06, 0.15); }
export function sfxBeep()   { tone(660, 'square', 0.04, 0.12); }


export function playLoopedSfx(slot, key, config = {}) {
    try {
        if (!phaserGame || !phaserGame.cache?.audio?.exists(key)) return null;
        let snd = managedSounds.get(slot);
        if (!snd || snd.key !== key) {
            snd?.stop();
            snd?.destroy();
            snd = phaserGame.sound.add(key, { loop: true, ...config });
            managedSounds.set(slot, snd);
        }
        snd.setLoop(true);
        snd.setVolume(config.volume ?? snd.volume ?? 1);
        if (!snd.isPlaying) snd.play(config);
        return snd;
    } catch (e) {}
    return null;
}

export function stopLoopedSfx(slot) {
    try {
        const snd = managedSounds.get(slot);
        if (!snd) return;
        snd.stop();
        snd.destroy();
        managedSounds.delete(slot);
    } catch (e) {}
}
