import { BACKGROUND_DATA } from '../GameData.js';
import { initSfx } from '../Audio.js';

const SW = 128;
const SH = 160;

function ensureAnim(scene, key, frames, frameRate, repeat) {
    if (!scene.anims.exists(key)) {
        scene.anims.create({ key, frames, frameRate, repeat });
    }
}

function frameList(sheet, indices) {
    return indices.map((frame) => ({ key: sheet, frame }));
}

export default class BootScene extends Phaser.Scene {
    constructor() { super({ key:'BootScene' }); }

    preload() {
        Object.values(BACKGROUND_DATA).forEach((bg) => {
            this.load.image(bg.key, bg.file);
        });

        this.load.spritesheet('player_sheet', './assets/player/player_sheet.png', { frameWidth: SW, frameHeight: SH });
        this.load.spritesheet('costume_rush_1', './assets/player/costume_rush_1.png', { frameWidth: SW, frameHeight: SH });
        this.load.spritesheet('costume_rush_2', './assets/player/costume_rush_2.png', { frameWidth: SW, frameHeight: SH });
        this.load.spritesheet('costume_rush_3', './assets/player/costume_rush_3.png', { frameWidth: SW, frameHeight: SH });

        // Default / fallback enemy sheets
        this.load.spritesheet('enemy_default_sheet', './assets/enemies/zombie_default.png', { frameWidth: SW, frameHeight: SH });
        this.load.spritesheet('enemy_normal_sheet', './assets/enemies/zombie_default.png', { frameWidth: SW, frameHeight: SH });
        this.load.spritesheet('enemy_fast_sheet', './assets/enemies/zombie_default.png', { frameWidth: SW, frameHeight: SH });
        this.load.spritesheet('enemy_tank_sheet', './assets/enemies/zombie_default.png', { frameWidth: SW, frameHeight: SH });

        // Replaceable regular enemy sheets
        const enemyFiles = [
            'girl_uniform', 'boy_student', 'female_teacher', 'girl_gym', 'yankee_boy', 'yankee_girl',
            'highschool_girl', 'security_guard', 'housewife', 'office_lady', 'shopper', 'clerk',
            'college_girl', 'courier', 'salaryman', 'station_staff', 'passenger', 'model',
            'influencer', 'secretary', 'receptionist', 'hostess', 'cabaret_girl', 'gal',
        ];
        enemyFiles.forEach((name) => {
            this.load.spritesheet(`${name}_sheet`, `./assets/enemies/${name}.png`, { frameWidth: SW, frameHeight: SH });
        });

        // Replaceable boss sheets
        const bossFiles = [
            'gym_teacher_boss', 'banchou_boss', 'vice_principal_boss', 'mother_boss',
            'store_manager_boss', 'police_officer_boss', 'conductor_boss',
            'runaway_station_staff_boss', 'announcer_boss', 'security_captain_boss',
            'female_ceo_boss', 'zombie_queen_boss',
        ];
        bossFiles.forEach((name) => {
            this.load.spritesheet(`${name}_sheet`, `./assets/enemies/boss/${name}.png`, { frameWidth: SW, frameHeight: SH });
        });

        this.load.image('hit_fx', './assets/effects/hit.png');

        // Replaceable SFX files
        this.load.audio('gunshot', './assets/sfx/gunshot.mp3');
        this.load.audio('bat_hit', './assets/sfx/bat_hit.mp3');
        this.load.audio('crit', './assets/sfx/crit.mp3');
        this.load.audio('zombie_die', './assets/sfx/zombie_die.mp3');
        this.load.audio('hurt', './assets/sfx/hurt.mp3');
        this.load.audio('item', './assets/sfx/item.mp3');
        this.load.audio('boss_roar', './assets/sfx/boss_roar.mp3');
        this.load.audio('select', './assets/sfx/select.mp3');
        this.load.audio('rain_loop', './assets/sfx/rain_loop.mp3');
        this.load.audio('blackout_footstep_walk', './assets/sfx/blackout_footstep_walk.mp3');
        this.load.audio('blackout_footstep_run', './assets/sfx/blackout_footstep_run.mp3');
        this.load.audio('blackout_moan_1', './assets/sfx/blackout_moan_1.mp3');
        this.load.audio('blackout_moan_2', './assets/sfx/blackout_moan_2.mp3');

        // Replaceable BGM files
        this.load.audio('title_bgm', './assets/bgm/title.mp3');
        this.load.audio('normal_bgm', './assets/bgm/normal.mp3');
        this.load.audio('rush_bgm', './assets/bgm/rush.mp3');
        this.load.audio('boss_bgm', './assets/bgm/boss.mp3');
        this.load.audio('ending_bgm', './assets/bgm/ending.mp3');

        const W=960, H=540;
        const bar = this.add.rectangle(W/2, H/2+30, 0, 12, 0xffffff).setOrigin(0,0.5);
        this.add.rectangle(W/2, H/2+30, 400, 12, 0x333333).setOrigin(0.5);
        this.add.text(W/2, H/2-20, 'LOADING...', { fontSize:'24px', color:'#ffffff' }).setOrigin(0.5);
        this.load.on('progress', v => { bar.width = 400*v; bar.x = W/2-200; });
    }

    create() {
        initSfx(this.game);
        this._makeAnims();
        this.scene.start('TitleScene');
    }

    _makeAnims() {
        // Player: 0 idle, 1-4 walk, 5-6 melee, 7-8 shoot, 9 hurt, 10 down
        ensureAnim(this, 'p_idle',   frameList('player_sheet', [0]),       1, -1);
        ensureAnim(this, 'p_walk',   frameList('player_sheet', [1,2,3,4]), 8, -1);
        ensureAnim(this, 'p_punch1', frameList('player_sheet', [5,6]),    12,  0);
        ensureAnim(this, 'p_punch2', frameList('player_sheet', [5,6]),    12,  0);
        ensureAnim(this, 'p_punch3', frameList('player_sheet', [5,6]),    12,  0);
        ensureAnim(this, 'p_shoot',  frameList('player_sheet', [7,8]),    12,  0);
        ensureAnim(this, 'p_hurt',   frameList('player_sheet', [9]),       1,  0);
        ensureAnim(this, 'p_dead',   frameList('player_sheet', [10]),      1,  0);

        ['costume_rush_1', 'costume_rush_2', 'costume_rush_3'].forEach((sheet) => {
            ensureAnim(this, `${sheet}_idle`,   frameList(sheet, [0]),       1, -1);
            ensureAnim(this, `${sheet}_walk`,   frameList(sheet, [1,2,3,4]), 8, -1);
            ensureAnim(this, `${sheet}_punch1`, frameList(sheet, [5,6]),    12,  0);
            ensureAnim(this, `${sheet}_punch2`, frameList(sheet, [5,6]),    12,  0);
            ensureAnim(this, `${sheet}_punch3`, frameList(sheet, [5,6]),    12,  0);
            ensureAnim(this, `${sheet}_shoot`,  frameList(sheet, [7,8]),    12,  0);
            ensureAnim(this, `${sheet}_hurt`,   frameList(sheet, [9]),       1,  0);
            ensureAnim(this, `${sheet}_dead`,   frameList(sheet, [10]),      1,  0);
        });

        // Enemy defaults / aliases
        const defaultAliases = ['e_default', 'e_n', 'e_f', 'e_t'];
        defaultAliases.forEach((pre) => {
            ensureAnim(this, `${pre}_idle`,   frameList('enemy_default_sheet', [0]),     1, -1);
            ensureAnim(this, `${pre}_walk`,   frameList('enemy_default_sheet', [1,2,3]), 8, -1);
            ensureAnim(this, `${pre}_hurt`,   frameList('enemy_default_sheet', [6]),     1,  0);
            ensureAnim(this, `${pre}_attack`, frameList('enemy_default_sheet', [4,5]),  10,  0);
            ensureAnim(this, `${pre}_atk`,    frameList('enemy_default_sheet', [4,5]),  10,  0);
            ensureAnim(this, `${pre}_dead`,   frameList('enemy_default_sheet', [7]),     1,  0);
        });

        const enemyMap = {
            girl_uniform_sheet: 'e_girl_uniform',
            boy_student_sheet: 'e_boy_student',
            female_teacher_sheet: 'e_female_teacher',
            girl_gym_sheet: 'e_girl_gym',
            yankee_boy_sheet: 'e_yankee_boy',
            yankee_girl_sheet: 'e_yankee_girl',
            highschool_girl_sheet: 'e_highschool_girl',
            security_guard_sheet: 'e_security_guard',
            housewife_sheet: 'e_housewife',
            office_lady_sheet: 'e_office_lady',
            shopper_sheet: 'e_shopper',
            clerk_sheet: 'e_clerk',
            college_girl_sheet: 'e_college_girl',
            courier_sheet: 'e_courier',
            salaryman_sheet: 'e_salaryman',
            station_staff_sheet: 'e_station_staff',
            passenger_sheet: 'e_passenger',
            model_sheet: 'e_model',
            influencer_sheet: 'e_influencer',
            secretary_sheet: 'e_secretary',
            receptionist_sheet: 'e_receptionist',
            hostess_sheet: 'e_hostess',
            cabaret_girl_sheet: 'e_cabaret_girl',
            gal_sheet: 'e_gal',
        };

        Object.entries(enemyMap).forEach(([sheet, pre]) => {
            ensureAnim(this, `${pre}_idle`,   frameList(sheet, [0]),     1, -1);
            ensureAnim(this, `${pre}_walk`,   frameList(sheet, [1,2,3]), 8, -1);
            ensureAnim(this, `${pre}_hurt`,   frameList(sheet, [6]),     1,  0);
            ensureAnim(this, `${pre}_attack`, frameList(sheet, [4,5]),  10,  0);
            ensureAnim(this, `${pre}_atk`,    frameList(sheet, [4,5]),  10,  0);
            ensureAnim(this, `${pre}_dead`,   frameList(sheet, [7]),     1,  0);
        });

        const bossMap = {
            enemy_tank_sheet: 'b_default',
            gym_teacher_boss_sheet: 'b_gym_teacher_boss',
            banchou_boss_sheet: 'b_banchou_boss',
            vice_principal_boss_sheet: 'b_vice_principal_boss',
            mother_boss_sheet: 'b_mother_boss',
            store_manager_boss_sheet: 'b_store_manager_boss',
            police_officer_boss_sheet: 'b_police_officer_boss',
            conductor_boss_sheet: 'b_conductor_boss',
            runaway_station_staff_boss_sheet: 'b_runaway_station_staff_boss',
            announcer_boss_sheet: 'b_announcer_boss',
            security_captain_boss_sheet: 'b_security_captain_boss',
            female_ceo_boss_sheet: 'b_female_ceo_boss',
            zombie_queen_boss_sheet: 'b_zombie_queen_boss',
        };

        Object.entries(bossMap).forEach(([sheet, pre]) => {
            ensureAnim(this, `${pre}_idle`,   frameList(sheet, [0]),     1, -1);
            ensureAnim(this, `${pre}_walk`,   frameList(sheet, [1,2,3]), 6, -1);
            ensureAnim(this, `${pre}_hurt`,   frameList(sheet, [6]),     1,  0);
            ensureAnim(this, `${pre}_attack`, frameList(sheet, [4,5]),  10,  0);
            ensureAnim(this, `${pre}_atk`,    frameList(sheet, [4,5]),  10,  0);
            ensureAnim(this, `${pre}_dead`,   frameList(sheet, [7]),     1,  0);
        });

        // Boss fallback aliases expected by GameScene
        ['idle','walk','hurt','dead','attack','atk'].forEach((s) => {
            const src = s === 'idle' ? [0] : s === 'walk' ? [1,2,3] : (s === 'attack' || s === 'atk') ? [4,5] : s === 'hurt' ? [6] : [7];
            const rate = s === 'walk' ? 6 : (s === 'attack' || s === 'atk') ? 10 : 1;
            const repeat = (s === 'idle' || s === 'walk') ? -1 : 0;
            ensureAnim(this, `boss_${s}`, frameList('enemy_tank_sheet', src), rate, repeat);
        });
    }
}
