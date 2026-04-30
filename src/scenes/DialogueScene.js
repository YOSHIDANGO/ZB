import { DIALOGUE } from '../GameData.js';
import { sfxBeep } from '../Audio.js';

export default class DialogueScene extends Phaser.Scene {
    constructor() { super({ key:'DialogueScene' }); }

    init(data) {
        this._key       = data.dialogueKey;
        this._nextScene = data.nextScene;
        this._nextData  = data.nextData || {};
    }

    create() {
        this._started = false;
        this._idx = 0;
        this._lines = DIALOGUE[this._key] || [];

        const W=960, H=540;

        // 暗転背景
        this.add.rectangle(0,0,W,H,0x000000,.82).setOrigin(0);

        // 会話ウィンドウ
        const box = this.add.rectangle(W/2,H-110,W-40,140,0x0a0018,.95).setOrigin(0.5);
        this.add.rectangle(W/2,H-110,W-40,140,0x6633aa,.0).setOrigin(0.5).setStrokeStyle(1,0x8844cc,.6);

        this._speakerText = this.add.text(50,H-178,'',{
            fontSize:'16px',color:'#bb88ff',stroke:'#000',strokeThickness:3
        });
        this._lineText = this.add.text(50,H-155,'',{
            fontSize:'20px',color:'#ffffff',stroke:'#000',strokeThickness:3,
            wordWrap:{width:860}
        });
        this._promptText = this.add.text(W-50,H-52,'▼',{
            fontSize:'18px',color:'#bb88ff',stroke:'#000',strokeThickness:3
        }).setOrigin(1,1);
        this.tweens.add({targets:this._promptText,alpha:0.2,yoyo:true,repeat:-1,duration:400});

        this._showLine();

        // 入力
        this.input.keyboard.on('keydown-Z',     () => this._next());
        this.input.keyboard.on('keydown-X',     () => this._next());
        this.input.keyboard.on('keydown-SPACE', () => this._next());
        this.input.keyboard.on('keydown-ENTER', () => this._next());
        this.input.once('pointerdown', () => this._next());

        document.getElementById('bp')?.addEventListener('pointerdown', () => this._next(), {once:true});
        document.getElementById('bs')?.addEventListener('pointerdown', () => this._next(), {once:true});
    }

    _showLine() {
        if (this._idx >= this._lines.length) { this._proceed(); return; }
        const line = this._lines[this._idx];
        this._speakerText.setText(line.speaker);
        this._lineText.setText(line.text);
        sfxBeep();
    }

    _next() {
        this._idx++;
        if (this._idx >= this._lines.length) {
            this._proceed();
        } else {
            this._showLine();
            // 再バインド
            this.input.once('pointerdown', () => this._next());
            document.getElementById('bp')?.addEventListener('pointerdown', () => this._next(), {once:true});
        }
    }

    _proceed() {
        this.input.keyboard.removeAllListeners();
        this.cameras.main.fade(300,0,0,0);
        this.time.delayedCall(320, () => {
            this.scene.start(this._nextScene, this._nextData);
        });
    }
}
