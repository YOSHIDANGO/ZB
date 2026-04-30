const BUILD_VERSION = 'v5.2.0';
import TouchController  from './input/TouchController.js';
import BootScene        from './scenes/BootScene.js';
import TitleScene       from './scenes/TitleScene.js';
import DialogueScene    from './scenes/DialogueScene.js';
import GameScene        from './scenes/GameScene.js';
import EndingScene      from './scenes/EndingScene.js';

const touch = new TouchController();

const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 960,
    height: 540,
    backgroundColor: '#000000',
    scene: [BootScene, TitleScene, DialogueScene, GameScene, EndingScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    callbacks: {
        postBoot: g => g.registry.set('touchController', touch),
    },
});

window.game = game;

const refreshLayout = () => {
    try {
        if (window.game?.scale) {
            window.game.scale.refresh();
        }
    } catch (e) {}
};

window.addEventListener('resize', refreshLayout);
window.addEventListener('orientationchange', refreshLayout);
window.addEventListener('load', refreshLayout);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then(reg => {
            console.log('SW registered', BUILD_VERSION, reg.scope);
            if (reg.waiting) { console.log('SW waiting', BUILD_VERSION); }
        }).catch(err => {
            console.error('SW register failed:', err);
        });
    });
}

refreshLayout();
