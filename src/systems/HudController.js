// ─────────────────────────────────────────────────────────────
//  HUD CONTROLLER
// ─────────────────────────────────────────────────────────────
const W = 960, H = 540;

export class HudController {
    constructor(scene) {
        this.scene = scene;
        this._build();
    }

    _build() {
        const scene = this.scene;
        const sf = 0;

        // -- PLAYER HUD --
        this._hudFrame1 = scene.add.rectangle(122, 28, 214, 38, 0x111111, .88).setStrokeStyle(3, 0xf5d94e, 1).setScrollFactor(sf).setDepth(99989);
        this._hpBg = scene.add.rectangle(48, 28, 152, 12, 0x330011, 1).setOrigin(0, 0.5).setScrollFactor(sf).setDepth(99990);
        this._hpBar = scene.add.rectangle(50, 28, 148, 8, 0xff3355, 1).setOrigin(0, 0.5).setScrollFactor(sf).setDepth(99991);
        this._hpLabel = scene.add.text(205, 19, 'HP', { fontSize: '13px', fontFamily: 'Arial Black,sans-serif', color: '#ffefaa', stroke: '#000', strokeThickness: 3 }).setScrollFactor(sf).setDepth(99992);
        this._livesT = scene.add.text(14, 40, '♥♥♥', { fontSize: '20px', fontFamily: 'Arial Black,sans-serif', color: '#ff4466', stroke: '#000', strokeThickness: 4 }).setScrollFactor(sf).setDepth(99992);

        this._playerPortFrame = scene.add.rectangle(24, 28, 28, 32, 0x111111, .96).setStrokeStyle(2, 0xf5d94e, 1).setScrollFactor(sf).setDepth(99992);
        this._playerPortrait = scene.add.sprite(24, 28, 'player_sheet', 0).setScrollFactor(sf).setDepth(99993).setOrigin(.5, .5);
        this._playerPortrait.setScale(0.52).setCrop(18, 0, 92, 76);

        // -- SCORE (TOP CENTER) --
        this._scoreBox = scene.add.rectangle(W / 2, 28, 132, 40, 0x111111, .88).setStrokeStyle(3, 0xf5d94e, 1).setOrigin(.5, .5).setScrollFactor(sf).setDepth(99989);
        this._scoreT = scene.add.text(W / 2, 8, '0', { fontSize: '24px', fontFamily: 'Arial Black,sans-serif', color: '#ffdd88', stroke: '#000', strokeThickness: 5 }).setOrigin(.5, 0).setScrollFactor(sf).setDepth(99991);
        this._scoreLabel = scene.add.text(W / 2, 30, 'SCORE', { fontSize: '11px', fontFamily: 'Arial Black,sans-serif', color: '#e6d7a0', stroke: '#000', strokeThickness: 3 }).setOrigin(.5, 0).setScrollFactor(sf).setDepth(99991);
        this._hiT = scene.add.text(W / 2 + 84, 10, `HI: ${parseInt(localStorage.getItem('zp_hi') || '0').toLocaleString()}`, { fontSize: '12px', fontFamily: 'Arial Black,sans-serif', color: '#ffb74d', stroke: '#000', strokeThickness: 3 }).setOrigin(0, 0).setScrollFactor(sf).setDepth(99991);

        // -- COMBO --
        this._comboT = scene.add.text(W / 2, 72, '', { fontSize: '28px', color: '#ffee44', stroke: '#000', strokeThickness: 5 }).setOrigin(.5, 0).setScrollFactor(sf).setDepth(99991).setAlpha(0);

        // -- SPECIAL --
        this._spLabel = scene.add.text(12, 62, 'SPECIAL', { fontSize: '13px', fontFamily: 'Arial Black,sans-serif', color: '#ffe39a', stroke: '#000', strokeThickness: 3 }).setScrollFactor(sf).setDepth(99991);
        this._spBg = scene.add.rectangle(12, 82, 150, 10, 0x2a2208).setOrigin(0).setScrollFactor(sf).setDepth(99990);
        this._spBar = scene.add.rectangle(13, 83, 148, 8, 0xffcf55).setOrigin(0).setScrollFactor(sf).setDepth(99991);
        this._spReady = scene.add.text(168, 73, '', { fontSize: '13px', fontFamily: 'Arial Black,sans-serif', color: '#fff0a8', stroke: '#000', strokeThickness: 3 }).setScrollFactor(sf).setDepth(99991).setAlpha(0);

        // -- BOSS HP (TOP RIGHT) --
        this._bossFrame = scene.add.rectangle(W - 150, 28, 276, 38, 0x111111, .88).setStrokeStyle(3, 0xff6688, 1).setOrigin(.5, .5).setScrollFactor(sf).setDepth(99989).setVisible(false);
        this._bossBarBg = scene.add.rectangle(W - 248, 28, 164, 12, 0x2b0b14, 1).setOrigin(0, 0.5).setScrollFactor(sf).setDepth(99990).setVisible(false);
        this._bossBarFill = scene.add.rectangle(W - 246, 28, 160, 8, 0xcc2244, 1).setOrigin(0, 0.5).setScrollFactor(sf).setDepth(99991).setVisible(false);
        this._bossNameT = scene.add.text(W - 74, 19, '', { fontSize: '13px', fontFamily: 'Arial Black,sans-serif', color: '#ff99b8', stroke: '#000', strokeThickness: 4 }).setOrigin(1, 0.5).setScrollFactor(sf).setDepth(99992).setVisible(false);
        this._bossBadge = scene.add.text(W - 262, 28, 'B', { fontSize: '16px', fontFamily: 'Arial Black,sans-serif', color: '#ff99b8', stroke: '#000', strokeThickness: 3 }).setOrigin(.5, .5).setScrollFactor(sf).setDepth(99992).setVisible(false);

        // -- BANNER --
        this._bannerT = scene.add.text(W / 2, 120, '', { fontSize: '36px', fontFamily: 'Arial Black,sans-serif', color: '#fff', stroke: '#000', strokeThickness: 6, align: 'center' }).setOrigin(.5).setScrollFactor(sf).setDepth(99995).setAlpha(0);

        // -- OVERLAY --
        this._overlayBg = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0).setScrollFactor(sf).setDepth(99996);
        this._overlayT = scene.add.text(W / 2, H / 2 - 40, '', { fontSize: '54px', fontFamily: 'Arial Black,sans-serif', color: '#fff', stroke: '#000', strokeThickness: 6 }).setOrigin(.5).setScrollFactor(sf).setDepth(99997).setAlpha(0);
        this._overlayS = scene.add.text(W / 2, H / 2 + 20, '', { fontSize: '22px', color: '#ccc', stroke: '#000', strokeThickness: 4, align: 'center' }).setOrigin(.5).setScrollFactor(sf).setDepth(99997).setAlpha(0);
        this._overlayR = scene.add.text(W / 2, H / 2 + 80, '', { fontSize: '20px', color: '#aaddff', stroke: '#000', strokeThickness: 3 }).setOrigin(.5).setScrollFactor(sf).setDepth(99997).setAlpha(0);
    }

    update(player, boss, midBoss) {
        const p = player;

        // HP
        const r = p.hp / p.maxHp;
        this._hpBar.width = Math.max(0, Math.floor(r * 148));
        this._hpBar.setFillStyle(r > .5 ? 0xff3355 : r > .25 ? 0xff7700 : 0xff2200);

        // Lives
        this._livesT.setText('♥'.repeat(Math.max(0, p.lives)));

        // Score
        this._scoreT.setText(p.score.toLocaleString());
        if (p.score > parseInt(localStorage.getItem('zp_hi') || '0')) {
            localStorage.setItem('zp_hi', String(p.score));
            this._hiT.setText(`HI: ${p.score.toLocaleString()}`).setColor('#ffff00');
        } else {
            this._hiT.setText(`HI: ${parseInt(localStorage.getItem('zp_hi') || '0').toLocaleString()}`).setColor('#ffb74d');
        }

        // Combo
        if (p.combo >= 2) {
            this._comboT.setText(`${p.combo} HIT!`).setAlpha(1);
            this.scene.tweens.killTweensOf(this._comboT);
        } else if (p.combo === 0 && this._comboT.alpha > 0) {
            this.scene.tweens.add({ targets: this._comboT, alpha: 0, duration: 300 });
        }

        // Special
        const spRatio = p.special / p.specialMax;
        this._spBar.width = Math.max(0, Math.floor(148 * spRatio));
        this._spBar.setFillStyle(p.special >= p.specialMax ? 0xffee88 : 0xffcf55);
        if (p.special >= p.specialMax) {
            const pulse = 0.55 + Math.max(0, Math.sin(this.scene.time.now * 0.012)) * 0.45;
            this._spReady.setText('READY').setAlpha(0.6 + pulse * 0.4).setScale(1 + pulse * 0.08);
            this._spBar.setFillStyle(0xffee88).setAlpha(0.82 + pulse * 0.18);
        } else {
            this._spReady.setText('').setAlpha(0).setScale(1);
            this._spBar.setAlpha(1);
        }

        // Boss HP bar
        const b = boss || midBoss;
        if (b && !b.dead) {
            const br = b.hp / b.maxHp;
            this._bossFrame.setVisible(true);
            this._bossBarBg.setVisible(true);
            this._bossBarFill.setVisible(true);
            this._bossNameT.setVisible(true);
            this._bossBadge.setVisible(true);
            this._bossBarFill.width = Math.max(0, Math.floor(160 * br));
            this._bossBarFill.setFillStyle(br > .5 ? 0xcc2244 : 0xff5522);
            this._bossNameT.setText(b.name).setColor(b.nameColor || '#ff6688');
            this._bossBadge.setText((b.name || 'B').slice(0, 1));
        } else {
            this._bossFrame.setVisible(false);
            this._bossBarBg.setVisible(false);
            this._bossBarFill.setVisible(false);
            this._bossNameT.setVisible(false);
            this._bossBadge.setVisible(false);
        }
    }

    showBanner(text, color = '#ffffff', dur = 1400) {
        this._bannerT.setText(text).setColor(color).setAlpha(1);
        this.scene.tweens.killTweensOf(this._bannerT);
        this.scene.tweens.add({ targets: this._bannerT, alpha: 0, duration: 700, delay: dur - 700 });
    }

    showOverlay(main, sub, prompt, mainColor = '#ffffff') {
        this.scene.tweens.add({ targets: this._overlayBg, fillAlpha: .78, duration: 500 });
        this._overlayT.setText(main).setColor(mainColor).setAlpha(1);
        this._overlayS.setText(sub).setAlpha(1);
        this._overlayR.setText(prompt).setAlpha(1);
        this.scene.tweens.add({ targets: this._overlayR, alpha: .25, yoyo: true, repeat: -1, duration: 600 });
    }
}
