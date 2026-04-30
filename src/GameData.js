// ═══════════════════════════════════════════════════════════════
//  GAME DATA — スマホブラウザ向け拡張データ定義
//  背景・敵・ステージ進行はこのファイル中心で差し替え可能
// ═══════════════════════════════════════════════════════════════

export const BACKGROUND_DATA = {
    school_corridor: { key: 'bg_school_corridor', file: './assets/bg/corridor.png', label: '学校廊下' },
    school_hall: { key: 'bg_school_hall', file: './assets/bg/entrance.png', label: '学校ホール' },
    school_gate: { key: 'bg_school_gate', file: './assets/bg/gate.png', label: '学校校門前' },
    residential: { key: 'bg_residential', file: './assets/bg/residential.png', label: '住宅街' },
    shopping_street: { key: 'bg_shopping_street', file: './assets/bg/shopping_street.png', label: '商店街' },
    station_front: { key: 'bg_station_front', file: './assets/bg/station_front.png', label: '駅前' },
    station_inside: { key: 'bg_station_inside', file: './assets/bg/station_inside.png', label: '駅構内' },
    station_platform: { key: 'bg_station_platform', file: './assets/bg/station_platform.png', label: '駅ホーム' },
    train_inside: { key: 'bg_train_inside', file: './assets/bg/train_inside.png', label: '電車内' },
    city_station_front: { key: 'bg_city_station_front', file: './assets/bg/city_station_front.png', label: '都会駅前' },
    city_office_street: { key: 'bg_city_office_street', file: './assets/bg/city_office_street.png', label: '都会オフィス街' },
    city_downtown: { key: 'bg_city_downtown', file: './assets/bg/city_downtown.png', label: '都会繁華街' },
};

export const DIALOGUE = {
    intro: [
        { speaker: '???', text: '……うそでしょ。' },
        { speaker: '主人公', text: 'え、なにこれ……学校、めちゃくちゃなんだけど。血とか……マジ無理なんだけど。' },
        { speaker: '主人公', text: 'ちょっと待って、落ち着けウチ。夢じゃないなら、とりあえずここ出ないと終わる。' },
        { speaker: '主人公', text: '校舎抜けて外に出る。駅まで行けば……誰か、生きてる人いるかもだし。' },
        { speaker: '主人公', text: 'とりあえずこのバットと……念のために持ってた銃でなんとかなるか。' },
    ],

    school_hall_clear: [
        { speaker: '主人公', text: 'はぁ……はぁ……ホール突破。マジで全部ゾンビとか、映画かよ。' },
        { speaker: '主人公', text: 'とりあえず校門。ここ出ないとガチで詰む。' },
    ],

    school_gate_clear: [
        { speaker: '主人公', text: '外……出れた。けど、街も普通じゃないじゃん。' },
        { speaker: '主人公', text: '住宅街抜けて駅行こ。人多い場所なら、まだ誰か生きてるでしょ……たぶん。' },
    ],

    shopping_clear: [
        { speaker: '主人公', text: '商店街まで来たのに……静かすぎ。いつもならうるさいくらい人いるのに。' },
        { speaker: '主人公', text: 'なんかさ……街全体が死んでるみたい。やだ、想像したら鳥肌。' },
    ],

    station_front_clear: [
        { speaker: '主人公', text: '駅前まで来た……でも人いないとかありえないでしょ普通。' },
        { speaker: '主人公', text: '電車止まってるけど……中、通れそう。行くしかないか。' },
    ],

    train_inside_clear: [
        { speaker: '主人公', text: '都会着いたっぽいけど……なんか、逆にヤバくない？' },
        { speaker: '主人公', text: 'ゾンビの数、学校の比じゃないんだけど。これ中心に近づいてるとか？' },
    ],

    city_office_clear: [
        { speaker: '主人公', text: 'オフィス街も突破……はぁ、もう足パンパンなんだけど。' },
        { speaker: '主人公', text: 'でもさ……ゾンビの流れ、全部繁華街の奥に集まってない？' },
    ],

    ending: [
        { speaker: '主人公', text: '……終わった？マジで？' },
        { speaker: '主人公', text: '街、めちゃくちゃだけど……でもウチ、生きてる。' },
        { speaker: '主人公', text: 'まだどこかに、生き残ってる人いるよね。だったらウチ、探す。' },
        { speaker: '主人公', text: 'ゾンビだらけでも、世界終わったとか決めつけたくないし。' },
        { speaker: '── STAFF ROLL ──', text: 'Zombie Panic Belt Action  v10 mobile' },
    ],

    boss_school_corridor: [
        { speaker: '主人公', text: 'ちょ、体育教師ゾンビとか笑えないんだけど！' },
        { speaker: '主人公', text: '授業サボって怒られたことあるけど、さすがにゾンビは聞いてないって。' },
    ],

    boss_school_hall: [
        { speaker: '主人公', text: '番長ゾンビ……って感じ。こういうの絶対群れのリーダーじゃん。' },
        { speaker: '主人公', text: 'ごめんだけど、ウチ今それどころじゃないんだよね。' },
    ],

    boss_school_gate: [
        { speaker: '主人公', text: '教頭ゾンビまでいるの……もう学校カオスすぎでしょ。' },
        { speaker: '主人公', text: 'はいはい説教はあとで聞くから。今は通して。' },
    ],

    boss_residential: [
        { speaker: '主人公', text: 'うわ、このおばさんゾンビめっちゃ執念深そう……。' },
        { speaker: '主人公', text: 'ご近所トラブルとかレベルじゃないって、もう。' },
    ],

    boss_shopping: [
        { speaker: '主人公', text: '店長ゾンビ！？商品棚ぶん投げてくるとかヤバすぎ。' },
        { speaker: '主人公', text: 'ウチ客なんだけど！？接客態度どうなってんの！' },
    ],

    boss_station_front: [
        { speaker: '主人公', text: '警察ゾンビ……しかも銃持ってるとかだる。' },
        { speaker: '主人公', text: 'でもここで止まるわけにはいかないし。やるしかないか。' },
    ],

    boss_station_inside: [
        { speaker: '主人公', text: 'この車掌ゾンビ、群れ操ってない？' },
        { speaker: '主人公', text: 'うわ……やっぱただのゾンビじゃないんだ。' },
    ],

    boss_station_platform: [
        { speaker: '主人公', text: 'ホームで暴れるとか迷惑すぎなんだけど！' },
        { speaker: '主人公', text: '電車来ないのにホーム落ちとかシャレになんないから。' },
    ],

    boss_train_inside: [
        { speaker: '主人公', text: 'なにこのゾンビ……叫び声で群れ呼んでる！？' },
        { speaker: '主人公', text: '満員電車より最悪なんだけどこれ。' },
    ],

    boss_city_station_front: [
        { speaker: '主人公', text: '都会の駅前まで来て、まだ強いのいるとかマジか。' },
        { speaker: '主人公', text: 'ここ抜けたら、絶対なんかいるよね……。' },
    ],

    boss_city_office_street: [
        { speaker: '主人公', text: '女社長ゾンビ……なんかオーラやばいんだけど。' },
        { speaker: '主人公', text: 'この街のボス感あるんだけどマジで。' },
    ],

    boss_city_downtown: [
        { speaker: '主人公', text: '……いた。こいつが親玉っぽい。' },
        { speaker: '主人公', text: '街中のゾンビ、全部こいつに引っ張られてる感じする。' },
        { speaker: '主人公', text: 'ウチ、ここまで逃げてきただけじゃない。終わらせるために来たんだよ。' },
    ],
};

export const ENEMY_CONFIG = {
    girl_uniform:      { name:'女子生徒（制服）', hp:30, dmg:7,  spx:35, spy:18, cd:1120, kb:1.0, pts:125, sheet:'girl_uniform_sheet', animPrefix:'e_girl_uniform', aiType:'swarm', speedClass:'normal', attackRange:46, detectRange:230, strafeAmp:24, size:'medium', genderType:'female' },
    boy_student:       { name:'男子生徒', hp:36, dmg:8,  spx:30, spy:16, cd:1360, kb:0.95, pts:135, sheet:'boy_student_sheet', animPrefix:'e_boy_student', aiType:'walk',  speedClass:'normal', attackRange:50, detectRange:225, size:'medium', genderType:'male' },
    female_teacher:    { name:'女性教師',   hp:40, dmg:10, spx:27, spy:15, cd:1420, kb:0.9, pts:165, sheet:'female_teacher_sheet', animPrefix:'e_female_teacher', aiType:'range', speedClass:'tank', attackRange:78, detectRange:260, retreatRange:96, strafeAmp:14, size:'medium', genderType:'female' },
    girl_gym:          { name:'女子生徒（体操服）', hp:28, dmg:7, spx:47, spy:24, cd:980, kb:0.8, pts:125, sheet:'girl_gym_sheet', animPrefix:'e_girl_gym', aiType:'rush', speedClass:'fast', attackRange:44, detectRange:285, burstDuration:520, pauseDuration:170, size:'small', genderType:'female' },
    yankee_boy:        { name:'男子生徒（ヤンキー）', hp:40, dmg:10, spx:40, spy:21, cd:1080, kb:0.7, pts:165, sheet:'yankee_boy_sheet', animPrefix:'e_yankee_boy', aiType:'tank', speedClass:'tank', attackRange:50, detectRange:250, size:'large', genderType:'male' },
    yankee_girl:       { name:'女子生徒（ヤンキー）', hp:34, dmg:9, spx:49, spy:24, cd:980, kb:0.8, pts:160, sheet:'yankee_girl_sheet', animPrefix:'e_yankee_girl', aiType:'rush', speedClass:'fast', attackRange:48, detectRange:295, burstDuration:560, pauseDuration:140, size:'medium', genderType:'female' },
    highschool_girl:   { name:'女子高生',   hp:24, dmg:7,  spx:36, spy:18, cd:1080, kb:1.1, pts:115, sheet:'highschool_girl_sheet', animPrefix:'e_highschool_girl', aiType:'swarm', speedClass:'normal', attackRange:42, detectRange:240, size:'small', genderType:'female' },
    security_guard:    { name:'警備員',     hp:56, dmg:12, spx:20, spy:12, cd:1650, kb:0.4, pts:220, sheet:'security_guard_sheet', animPrefix:'e_security_guard', aiType:'tank', speedClass:'tank', attackRange:56, detectRange:210, size:'large', genderType:'male' },
    housewife:         { name:'主婦',       hp:44, dmg:10, spx:30, spy:15, cd:1300, kb:0.9, pts:170, sheet:'housewife_sheet', animPrefix:'e_housewife', aiType:'grab', speedClass:'tank', attackRange:50, detectRange:230, burstDuration:300, pauseDuration:260, size:'medium', genderType:'female' },
    office_lady:       { name:'OL',         hp:32, dmg:8,  spx:34, spy:18, cd:1250, kb:1.0, pts:145, sheet:'office_lady_sheet', animPrefix:'e_office_lady', aiType:'walk', speedClass:'normal', attackRange:46, detectRange:235, size:'medium', genderType:'female' },
    shopper:           { name:'買い物客',   hp:28, dmg:7,  spx:31, spy:17, cd:1200, kb:1.0, pts:110, sheet:'shopper_sheet', animPrefix:'e_shopper', aiType:'swarm', speedClass:'normal', attackRange:44, detectRange:225, strafeAmp:16, size:'medium', genderType:'female' },
    clerk:             { name:'店員',       hp:34, dmg:8,  spx:29, spy:15, cd:1320, kb:1.0, pts:135, sheet:'clerk_sheet', animPrefix:'e_clerk', aiType:'walk', speedClass:'normal', attackRange:46, detectRange:220, size:'medium', genderType:'female' },
    college_girl:      { name:'女子大生',   hp:26, dmg:8,  spx:52, spy:26, cd:940, kb:0.8, pts:145, sheet:'college_girl_sheet', animPrefix:'e_college_girl', aiType:'rush', speedClass:'fast', attackRange:42, detectRange:300, burstDuration:580, pauseDuration:120, size:'small', genderType:'female' },
    courier:           { name:'配達員',     hp:34, dmg:9,  spx:50, spy:26, cd:980, kb:0.8, pts:150, sheet:'courier_sheet', animPrefix:'e_courier', aiType:'rush', speedClass:'fast', attackRange:44, detectRange:300, size:'medium', genderType:'male' },
    salaryman:         { name:'サラリーマン', hp:38, dmg:9, spx:31, spy:16, cd:1350, kb:0.9, pts:150, sheet:'salaryman_sheet', animPrefix:'e_salaryman', aiType:'walk', speedClass:'normal', attackRange:46, detectRange:225, size:'medium', genderType:'male' },
    station_staff:     { name:'駅員',       hp:48, dmg:10, spx:24, spy:14, cd:1450, kb:0.6, pts:180, sheet:'station_staff_sheet', animPrefix:'e_station_staff', aiType:'tank', speedClass:'tank', attackRange:52, detectRange:220, size:'medium', genderType:'male' },
    passenger:         { name:'外国人客',       hp:24, dmg:7,  spx:33, spy:18, cd:1100, kb:1.1, pts:105, sheet:'passenger_sheet', animPrefix:'e_passenger', aiType:'swarm', speedClass:'normal', attackRange:42, detectRange:230, strafeAmp:20, size:'small', genderType:'female' },
    model:             { name:'モデル',     hp:28, dmg:9,  spx:54, spy:28, cd:900, kb:0.8, pts:175, sheet:'model_sheet', animPrefix:'e_model', aiType:'rush', speedClass:'fast', attackRange:40, detectRange:310, size:'small', genderType:'female' },
    influencer:        { name:'ホスト', hp:34, dmg:10, spx:28, spy:15, cd:1180, kb:0.9, pts:185, sheet:'influencer_sheet', animPrefix:'e_influencer', aiType:'range', speedClass:'fast', attackRange:82, detectRange:275, retreatRange:102, strafeAmp:18, size:'medium', genderType:'female' },
    secretary:         { name:'秘書',       hp:32, dmg:9,  spx:32, spy:17, cd:1180, kb:0.9, pts:170, sheet:'secretary_sheet', animPrefix:'e_secretary', aiType:'range', speedClass:'normal', attackRange:72, detectRange:260, retreatRange:96, strafeAmp:16, size:'medium', genderType:'female' },
    receptionist:      { name:'受付',       hp:36, dmg:8,  spx:26, spy:15, cd:1250, kb:0.9, pts:165, sheet:'receptionist_sheet', animPrefix:'e_receptionist', aiType:'walk', speedClass:'normal', attackRange:48, detectRange:220, size:'medium', genderType:'female' },
    hostess:           { name:'ホステス',   hp:34, dmg:10, spx:34, spy:17, cd:1100, kb:0.9, pts:180, sheet:'hostess_sheet', animPrefix:'e_hostess', aiType:'range', speedClass:'fast', attackRange:80, detectRange:280, retreatRange:100, strafeAmp:18, size:'medium', genderType:'female' },
    cabaret_girl:      { name:'キャバ嬢',   hp:30, dmg:10, spx:50, spy:26, cd:920, kb:0.8, pts:180, sheet:'cabaret_girl_sheet', animPrefix:'e_cabaret_girl', aiType:'rush', speedClass:'fast', attackRange:42, detectRange:305, size:'small', genderType:'female' },
    gal:               { name:'ギャル',     hp:28, dmg:10, spx:56, spy:29, cd:860, kb:0.8, pts:190, sheet:'gal_sheet', animPrefix:'e_gal', aiType:'rush', speedClass:'fast', attackRange:42, detectRange:315, burstDuration:620, pauseDuration:110, size:'small', genderType:'female' },

    // ── 酸液系（aiType:'acid'） ─────────────────────────────────────────────────────
    // 中距離を保ちながら緑の酸液弾を放物線で投げつける。射程内では後退＆横ストレイフ。
    // 至近距離では近接攻撃に切り替わる。銃撃連打では安全圏を保たれやすくなる。
    // acidShotCd: 連射間隔ms / acidRange: 最大射程px / acidMinRange: 近接切替px / acidWindup: 溜め時間ms
    mutant_girl:  { name:'変異女子生徒', hp:38, dmg:14, spx:30, spy:16, cd:1400, kb:0.9, pts:210,
                    sheet:'girl_uniform_sheet', animPrefix:'e_girl_uniform',
                    aiType:'acid', speedClass:'normal', attackRange:55, detectRange:360,
                    retreatRange:130, strafeAmp:22, size:'medium', genderType:'female',
                    acidShotCd:2400, acidRange:360, acidMinRange:85, acidWindup:440 },

    acid_housewife: { name:'酸液主婦',   hp:46, dmg:16, spx:26, spy:14, cd:1500, kb:0.8, pts:240,
                      sheet:'housewife_sheet', animPrefix:'e_housewife',
                      aiType:'acid', speedClass:'tank', attackRange:58, detectRange:340,
                      retreatRange:140, strafeAmp:16, size:'medium', genderType:'female',
                      acidShotCd:2100, acidRange:340, acidMinRange:90, acidWindup:480 },

    toxic_office_lady: { name:'毒OL',    hp:34, dmg:13, spx:36, spy:19, cd:1300, kb:0.85, pts:220,
                         sheet:'office_lady_sheet', animPrefix:'e_office_lady',
                         aiType:'acid', speedClass:'normal', attackRange:50, detectRange:380,
                         retreatRange:120, strafeAmp:24, size:'medium', genderType:'female',
                         acidShotCd:1900, acidRange:380, acidMinRange:80, acidWindup:380 },

    toxic_college_girl: { name:'毒女子大生',    hp:34, dmg:13, spx:36, spy:19, cd:1300, kb:0.85, pts:220,
                        sheet:'college_girl_sheet', animPrefix:'e_college_girl',
                        aiType:'acid', speedClass:'normal', attackRange:50, detectRange:380,
                        retreatRange:120, strafeAmp:24, size:'medium', genderType:'female',
                        acidShotCd:1900, acidRange:380, acidMinRange:80, acidWindup:380 },

    toxic_cabaret_girl: { name:'毒キャバ嬢',    hp:34, dmg:13, spx:36, spy:19, cd:1300, kb:0.85, pts:220,
                    sheet:'cabaret_girl_sheet', animPrefix:'e_cabaret_girl',
                    aiType:'acid', speedClass:'normal', attackRange:50, detectRange:380,
                    retreatRange:120, strafeAmp:24, size:'medium', genderType:'female',
                    acidShotCd:1900, acidRange:380, acidMinRange:80, acidWindup:380 },

    acid_gal:     { name:'酸液ギャル',   hp:30, dmg:15, spx:50, spy:26, cd:1100, kb:0.8, pts:250,
                    sheet:'gal_sheet', animPrefix:'e_gal',
                    aiType:'acid', speedClass:'fast', attackRange:46, detectRange:400,
                    retreatRange:110, strafeAmp:28, size:'small', genderType:'female',
                    acidShotCd:1700, acidRange:400, acidMinRange:75, acidWindup:320 },
};

export const MIDBOSS_CONFIG = {
    gym_teacher: { name:'体育教師', hp:150, dmg:14, spx:34, spy:18, pts:900, color:'#ff8844', aiType:'rush' , sheet:'gym_teacher_boss_sheet', animPrefix:'b_gym_teacher_boss'},
    banchou:     { name:'番長', hp:170, dmg:15, spx:36, spy:18, pts:1000, color:'#ff6633', aiType:'grab' , sheet:'banchou_boss_sheet', animPrefix:'b_banchou_boss'},
    vice_principal: { name:'教頭', hp:180, dmg:15, spx:30, spy:16, pts:1100, color:'#ffaa44', aiType:'range' , sheet:'vice_principal_boss_sheet', animPrefix:'b_vice_principal_boss'},
    mother:      { name:'迷惑おばさん', hp:190, dmg:16, spx:28, spy:15, pts:1200, color:'#ff7788', aiType:'grab' , sheet:'mother_boss_sheet', animPrefix:'b_mother_boss'},
    store_manager: { name:'スーパー店長', hp:210, dmg:17, spx:30, spy:16, pts:1300, color:'#ffaa22', aiType:'range' , sheet:'store_manager_boss_sheet', animPrefix:'b_store_manager_boss'},
    police_officer: { name:'警察官', hp:220, dmg:18, spx:32, spy:18, pts:1450, color:'#6699ff', aiType:'range' , sheet:'police_officer_boss_sheet', animPrefix:'b_police_officer_boss'},
    conductor:   { name:'車掌', hp:240, dmg:18, spx:28, spy:17, pts:1600, color:'#aa66ff', aiType:'summon' , sheet:'conductor_boss_sheet', animPrefix:'b_conductor_boss'},
    runaway_station_staff: { name:'ヤクザ', hp:260, dmg:19, spx:34, spy:18, pts:1750, color:'#ff4444', aiType:'rush' , sheet:'runaway_station_staff_boss_sheet', animPrefix:'b_runaway_station_staff_boss'},
    announcer:   { name:'ゾンビプリンセス', hp:280, dmg:19, spx:28, spy:17, pts:1900, color:'#ff66cc', aiType:'summon' , sheet:'announcer_boss_sheet', animPrefix:'b_announcer_boss'},
    security_captain: { name:'ゾンビ隊長', hp:320, dmg:21, spx:34, spy:18, pts:2300, color:'#ffaa00', aiType:'tank' , sheet:'security_captain_boss_sheet', animPrefix:'b_security_captain_boss'},
    female_ceo:  { name:'女社長', hp:360, dmg:23, spx:36, spy:20, pts:2800, color:'#ff4499', aiType:'boss' , sheet:'female_ceo_boss_sheet', animPrefix:'b_female_ceo_boss'},
};

export const BOSS_CONFIG = {
    zombie_queen: { name:'ゾンビクイーン', hp:580, dmg:28, spx:46, spy:24, pts:8000, color:'#ff0033', aiType:'boss' , sheet:'zombie_queen_boss_sheet', animPrefix:'b_zombie_queen_boss'},
};

export const STAGE_ENEMY_POOLS = {
    school_corridor: {
        common: ['girl_uniform', 'boy_student', 'yankee_girl', 'yankee_boy'],
        unique: ['girl_gym', 'female_teacher'],
    },
    school_hall: {
        common: ['girl_uniform', 'boy_student', 'yankee_girl', 'yankee_boy'],
        unique: ['girl_gym', 'female_teacher'],
    },
    school_gate: {
        common: ['girl_uniform', 'boy_student', 'yankee_girl', 'yankee_boy', 'highschool_girl'],
        unique: ['girl_gym', 'female_teacher', 'security_guard'],
    },
    residential: {
        common: ['girl_uniform', 'boy_student', 'highschool_girl', 'yankee_girl', 'yankee_boy', 'courier'],
        unique: ['housewife', 'shopper', 'female_teacher'],
    },
    shopping_street: {
        common: ['housewife', 'yankee_boy', 'office_lady', 'shopper', 'salaryman', 'highschool_girl'],
        unique: ['clerk', 'college_girl', 'courier', 'passenger'],
    },
    station_front: {
        common: ['office_lady', 'salaryman', 'model', 'girl_uniform', 'passenger', 'courier'],
        unique: ['college_girl', 'station_staff', 'shopper', 'secretary'],
    },
    station_inside: {
        common: ['office_lady', 'salaryman', 'passenger', 'girl_uniform', 'college_girl'],
        unique: ['station_staff', 'courier', 'model'],
    },
    station_platform: {
        common: ['office_lady', 'passenger', 'girl_uniform', 'yankee_girl', 'salaryman', 'college_girl'],
        unique: ['station_staff', 'courier', 'model'],
    },
    train_inside: {
        common: ['office_lady', 'salaryman', 'passenger', 'gal', 'college_girl', 'girl_uniform'],
        unique: ['model'],
    },
    city_station_front: {
        common: ['college_girl', 'salaryman', 'yankee_girl', 'gal', 'office_lady', 'passenger', 'courier'],
        unique: ['model', 'influencer', 'secretary', 'hostess'],
    },
    city_office_street: {
        common: ['office_lady', 'salaryman', 'secretary', 'receptionist', 'college_girl'],
        unique: ['model', 'influencer', 'hostess'],
    },
    city_downtown: {
        common: ['gal', 'model', 'influencer', 'hostess', 'cabaret_girl', 'college_girl'],
        unique: ['office_lady', 'salaryman', 'passenger', 'secretary'],
    },
};

// laneY(oy): oy は WALK_AREA 内の相対オフセット（中央=0基準）
// 旧コードでは H/2 + oy でほぼ全値が minY(350) に張り付いていた問題を修正。
// WaveController._pickY() が WALK_AREA の中央(425)を基準に加算するので
// ここではそのまま oy を返すだけでよい（-60〜+60 程度を推奨）。
function laneY(oy = 0) {
    return oy;
}

export const STAGES = [
    {
        id: 'stage01',
        name: '学校廊下',
        clearDialogue: null,
        sections: [{
            id: 'school_corridor',
            name: '学校廊下',
            bgKey: BACKGROUND_DATA.school_corridor.key,
            waves: [
                { enemies: [
                    { pool:['girl_uniform','boy_student','yankee_girl'], count:3, oyPool:[laneY(-36), laneY(30), laneY(12)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','boy_student','yankee_boy'], count:2, oyPool:[laneY(48), laneY(-18)] },
                    { pool:['girl_gym','female_teacher'], count:2, oyPool:[laneY(12), laneY(-42)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','yankee_girl','yankee_boy'], count:3, oyPool:[laneY(-48), laneY(24), laneY(60)] },
                    { pool:['girl_gym','female_teacher'], count:2, oyPool:[laneY(-12), laneY(30)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'gym_teacher', ox:540, oy:0, bossDialogue:'boss_school_corridor' },
        }],
    },
    {
        id: 'stage02',
        name: '学校ホール',
        clearDialogue: 'school_hall_clear',
        sections: [{
            id: 'school_hall',
            name: '学校ホール',
            bgKey: BACKGROUND_DATA.school_hall.key,
            waves: [
                { enemies: [
                    { pool:['girl_uniform','boy_student','yankee_girl'], count:2, oyPool:[laneY(-60), laneY(24)] },
                    { pool:['girl_gym','female_teacher'], count:2, oyPool:[laneY(-6), laneY(42)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','boy_student','yankee_girl','yankee_boy'], count:3, oyPool:[laneY(54), laneY(-36), laneY(30)] },
                    { pool:['girl_gym','female_teacher'], count:2, oyPool:[laneY(-24), laneY(6)] },
                ] },
                { enemies: [
                    { pool:['yankee_girl','yankee_boy','girl_uniform'], count:3, oyPool:[laneY(-48), laneY(24), laneY(60)] },
                    { pool:['girl_gym','female_teacher'], count:2, oyPool:[laneY(-12), laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'banchou', ox:540, oy:0, bossDialogue:'boss_school_hall' },
        }],
    },
    {
        id: 'stage03',
        name: '学校校門前',
        clearDialogue: 'school_gate_clear',
        sections: [{
            id: 'school_gate',
            name: '学校校門前',
            bgKey: BACKGROUND_DATA.school_gate.key,
            waves: [
                { enemies: [
                    { pool:['girl_uniform','boy_student','yankee_girl','highschool_girl'], count:3, oyPool:[laneY(-42), laneY(42), laneY(-6)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','boy_student','yankee_boy','highschool_girl'], count:2, oyPool:[laneY(60), laneY(-30)] },
                    { pool:['girl_gym','female_teacher','security_guard'], count:2, oyPool:[laneY(12), laneY(-24)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','yankee_girl','yankee_boy','highschool_girl'], count:3, oyPool:[laneY(-48), laneY(24), laneY(54)] },
                    { pool:['girl_gym','female_teacher','security_guard'], count:2, oyPool:[laneY(-12), laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'vice_principal', ox:560, oy:0, bossDialogue:'boss_school_gate' },
        }],
    },
    {
        id: 'stage04',
        name: '住宅街',
        clearDialogue: null,
        sections: [{
            id: 'residential',
            name: '住宅街',
            bgKey: BACKGROUND_DATA.residential.key,
            waves: [
                { enemies: [
                    { pool:['girl_uniform','boy_student','highschool_girl','yankee_girl','courier'], count:3, oyPool:[laneY(-12), laneY(48), laneY(-48)] },
                ] },
                { enemies: [
                    { pool:['courier','yankee_boy','boy_student','highschool_girl'], count:2, oyPool:[laneY(48), laneY(-24)] },
                    { pool:['housewife','shopper','female_teacher'], count:1, oyPool:[laneY(18)] },
                    { pool:['mutant_girl'], count:1, oyPool:[laneY(-48)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','boy_student','highschool_girl','courier','yankee_girl'], count:3, oyPool:[laneY(-42), laneY(18), laneY(60)] },
                    { pool:['housewife','shopper','female_teacher'], count:1, oyPool:[laneY(-12)] },
                    { pool:['mutant_girl','acid_housewife'], count:1, oyPool:[laneY(36)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'mother', ox:540, oy:0, bossDialogue:'boss_residential' },
        }],
    },
    {
        id: 'stage05',
        name: '商店街',
        clearDialogue: 'shopping_clear',
        sections: [{
            id: 'shopping_street',
            name: '商店街',
            bgKey: BACKGROUND_DATA.shopping_street.key,
            waves: [
                { enemies: [
                    { pool:['housewife','office_lady','shopper','salaryman','highschool_girl'], count:3, oyPool:[laneY(-42), laneY(36), laneY(-6)] },
                ] },
                { enemies: [
                    { pool:['yankee_boy','office_lady','shopper','salaryman'], count:2, oyPool:[laneY(60), laneY(-30)] },
                    { pool:['clerk','college_girl','courier','passenger'], count:1, oyPool:[laneY(12)] },
                    { pool:['mutant_girl'], count:1, oyPool:[laneY(-54)] },
                ] },
                { enemies: [
                    { pool:['housewife','yankee_boy','office_lady','shopper','salaryman'], count:3, oyPool:[laneY(-36), laneY(24), laneY(54)] },
                    { pool:['clerk','college_girl','courier','passenger'], count:1, oyPool:[laneY(-12)] },
                    { pool:['mutant_girl','acid_housewife'], count:1, oyPool:[laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'store_manager', ox:560, oy:0, bossDialogue:'boss_shopping' },
        }],
    },
    {
        id: 'stage06',
        name: '駅前',
        clearDialogue: 'station_front_clear',
        sections: [{
            id: 'station_front',
            name: '駅前',
            bgKey: BACKGROUND_DATA.station_front.key,
            waves: [
                { enemies: [
                    { pool:['office_lady','salaryman','girl_uniform','passenger','courier'], count:3, oyPool:[laneY(-42), laneY(42), laneY(0)] },
                ] },
                { enemies: [
                    { pool:['model','office_lady','salaryman','passenger','courier'], count:2, oyPool:[laneY(54), laneY(-30)] },
                    { pool:['college_girl','station_staff','shopper','secretary'], count:1, oyPool:[laneY(24)] },
                    { pool:['toxic_office_lady'], count:1, oyPool:[laneY(-36)] },
                ] },
                { enemies: [
                    { pool:['office_lady','salaryman','girl_uniform','passenger','courier'], count:3, oyPool:[laneY(-48), laneY(18), laneY(54)] },
                    { pool:['college_girl','model','shopper','secretary'], count:1, oyPool:[laneY(-12)] },
                    { pool:['toxic_office_lady','mutant_girl'], count:1, oyPool:[laneY(6)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'police_officer', ox:560, oy:0, bossDialogue:'boss_station_front' },
        }],
    },
    {
        id: 'stage07',
        name: '駅構内',
        clearDialogue: null,
        sections: [{
            id: 'station_inside',
            name: '駅構内',
            bgKey: BACKGROUND_DATA.station_inside.key,
            waves: [
                { enemies: [
                    { pool:['office_lady','salaryman','passenger','girl_uniform','college_girl'], count:3, oyPool:[laneY(-30), laneY(36), laneY(-18)] },
                ] },
                { enemies: [
                    { pool:['office_lady','salaryman','passenger','girl_uniform','college_girl'], count:2, oyPool:[laneY(60), laneY(-30)] },
                    { pool:['station_staff','courier','model'], count:1, oyPool:[laneY(24)] },
                    { pool:['toxic_office_lady'], count:1, oyPool:[laneY(-48)] },
                ] },
                { enemies: [
                    { pool:['passenger','office_lady','salaryman','girl_uniform','college_girl'], count:3, oyPool:[laneY(-36), laneY(12), laneY(48)] },
                    { pool:['station_staff','courier','model'], count:1, oyPool:[laneY(-12)] },
                    { pool:['toxic_office_lady','mutant_girl'], count:1, oyPool:[laneY(30)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'conductor', ox:560, oy:0, bossDialogue:'boss_station_inside' },
        }],
    },
    {
        id: 'stage08',
        name: '駅ホーム',
        clearDialogue: null,
        sections: [{
            id: 'station_platform',
            name: '駅ホーム',
            bgKey: BACKGROUND_DATA.station_platform.key,
            waves: [
                { enemies: [
                    { pool:['girl_uniform','office_lady','passenger','salaryman','college_girl'], count:3, oyPool:[laneY(-42), laneY(30), laneY(-12)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','yankee_girl','office_lady','salaryman','college_girl'], count:2, oyPool:[laneY(54), laneY(-24)] },
                    { pool:['station_staff','courier','model'], count:1, oyPool:[laneY(18)] },
                    { pool:['toxic_office_lady'], count:1, oyPool:[laneY(-42)] },
                ] },
                { enemies: [
                    { pool:['girl_uniform','office_lady','passenger','salaryman','college_girl'], count:3, oyPool:[laneY(-48), laneY(18), laneY(60)] },
                    { pool:['station_staff','courier','model'], count:1, oyPool:[laneY(-6)] },
                    { pool:['toxic_office_lady','mutant_girl'], count:1, oyPool:[laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'runaway_station_staff', ox:560, oy:0, bossDialogue:'boss_station_platform' },
        }],
    },
    {
        id: 'stage09',
        name: '電車内',
        clearDialogue: 'train_inside_clear',
        sections: [{
            id: 'train_inside',
            name: '電車内',
            bgKey: BACKGROUND_DATA.train_inside.key,
            waves: [
                { enemies: [
                    { pool:['passenger','office_lady','salaryman','college_girl','girl_uniform'], count:3, oyPool:[laneY(-42), laneY(30), laneY(-12)] },
                ] },
                { enemies: [
                    { pool:['passenger','office_lady','salaryman','college_girl','girl_uniform'], count:2, oyPool:[laneY(48), laneY(-24)] },
                    { pool:['gal','model'], count:1, oyPool:[laneY(18)] },
                    { pool:['toxic_office_lady'], count:1, oyPool:[laneY(-36)] },
                ] },
                { enemies: [
                    { pool:['passenger','gal','salaryman','college_girl','office_lady'], count:3, oyPool:[laneY(-48), laneY(18), laneY(54)] },
                    { pool:['girl_uniform','model'], count:1, oyPool:[laneY(-12)] },
                    { pool:['toxic_office_lady','mutant_girl'], count:1, oyPool:[laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'announcer', ox:560, oy:0, bossDialogue:'boss_train_inside' },
        }],
    },
    {
        id: 'stage10',
        name: '都会駅前',
        clearDialogue: null,
        sections: [{
            id: 'city_station_front',
            name: '都会駅前',
            bgKey: BACKGROUND_DATA.city_station_front.key,
            waves: [
                { enemies: [
                    { pool:['college_girl','salaryman','gal','office_lady','passenger','courier'], count:3, oyPool:[laneY(-42), laneY(30), laneY(-6)] },
                ] },
                { enemies: [
                    { pool:['college_girl','yankee_girl','gal','office_lady','passenger','courier'], count:2, oyPool:[laneY(60), laneY(-24)] },
                    { pool:['model','influencer','secretary','hostess'], count:1, oyPool:[laneY(24)] },
                    { pool:['toxic_college_girl'], count:1, oyPool:[laneY(-42)] },
                ] },
                { enemies: [
                    { pool:['salaryman','gal','yankee_girl','office_lady','passenger','courier'], count:2, oyPool:[laneY(-36), laneY(24)] },
                    { pool:['model','influencer','secretary','hostess'], count:1, oyPool:[laneY(54)] },
                    { pool:['toxic_college_girl','acid_gal'], count:1, oyPool:[laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'security_captain', ox:560, oy:0, bossDialogue:'boss_city_station_front' },
        }],
    },
    {
        id: 'stage11',
        name: '都会オフィス街',
        clearDialogue: 'city_office_clear',
        sections: [{
            id: 'city_office_street',
            name: '都会オフィス街',
            bgKey: BACKGROUND_DATA.city_office_street.key,
            waves: [
                { enemies: [
                    { pool:['office_lady','salaryman','secretary','receptionist','college_girl'], count:3, oyPool:[laneY(-42), laneY(30), laneY(-6)] },
                ] },
                { enemies: [
                    { pool:['office_lady','salaryman','secretary','receptionist','college_girl'], count:2, oyPool:[laneY(60), laneY(-24)] },
                    { pool:['model','influencer','hostess'], count:1, oyPool:[laneY(18)] },
                    { pool:['toxic_office_lady'], count:1, oyPool:[laneY(-42)] },
                ] },
                { enemies: [
                    { pool:['office_lady','salaryman','secretary','receptionist','college_girl'], count:2, oyPool:[laneY(-48), laneY(18)] },
                    { pool:['model','influencer','hostess'], count:1, oyPool:[laneY(54)] },
                    { pool:['toxic_office_lady','toxic_college_girl'], count:1, oyPool:[laneY(12)] },
                ] },
            ],
            boss: { type:'midboss', bossId:'female_ceo', ox:560, oy:0, bossDialogue:'boss_city_office_street' },
        }],
    },
    {
        id: 'stage12',
        name: '都会繁華街',
        clearDialogue: null,
        sections: [{
            id: 'city_downtown',
            name: '都会繁華街',
            bgKey: BACKGROUND_DATA.city_downtown.key,
            waves: [
                { enemies: [
                    { pool:['gal','model','influencer','hostess','cabaret_girl','college_girl'], count:3, oyPool:[laneY(-36), laneY(42), laneY(-6)] },
                ] },
                { enemies: [
                    { pool:['gal','model','influencer','hostess','cabaret_girl','college_girl'], count:2, oyPool:[laneY(60), laneY(-30)] },
                    { pool:['office_lady','salaryman','passenger','secretary'], count:1, oyPool:[laneY(12)] },
                    { pool:['acid_gal'], count:1, oyPool:[laneY(-48)] },
                ] },
                { enemies: [
                    { pool:['gal','model','influencer','hostess','cabaret_girl','college_girl'], count:2, oyPool:[laneY(-42), laneY(24)] },
                    { pool:['office_lady','salaryman','passenger','secretary'], count:1, oyPool:[laneY(60)] },
                    { pool:['acid_gal','toxic_cabaret_girl','toxic_college_girl'], count:2, oyPool:[laneY(-12), laneY(12)] },
                ] },
            ],
            boss: { type:'boss', bossId:'zombie_queen', ox:580, oy:0, bossDialogue:'boss_city_downtown' },
        }],
    },
];
