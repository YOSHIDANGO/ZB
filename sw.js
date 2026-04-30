const CACHE_NAME = 'zombie-game-v5-1-2';
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./README.md",
  "./assets/bg/city_downtown.png",
  "./assets/bg/city_office_street.png",
  "./assets/bg/city_station_front.png",
  "./assets/bg/corridor.png",
  "./assets/bg/entrance.png",
  "./assets/bg/gate.png",
  "./assets/bg/residential.png",
  "./assets/bg/school_corridor.png",
  "./assets/bg/shopping_street.png",
  "./assets/bg/station_front.png",
  "./assets/bg/station_inside.png",
  "./assets/bg/station_platform.png",
  "./assets/bg/train_inside.png",
  "./assets/effects/hit.png",
  "./assets/enemies/boss/announcer_boss.png",
  "./assets/enemies/boss/banchou_boss.png",
  "./assets/enemies/boss/conductor_boss.png",
  "./assets/enemies/boss/female_ceo_boss.png",
  "./assets/enemies/boss/gym_teacher_boss.png",
  "./assets/enemies/boss/mother_boss.png",
  "./assets/enemies/boss/police_officer_boss.png",
  "./assets/enemies/boss/runaway_station_staff_boss.png",
  "./assets/enemies/boss/security_captain_boss.png",
  "./assets/enemies/boss/store_manager_boss.png",
  "./assets/enemies/boss/vice_principal_boss.png",
  "./assets/enemies/boss/zombie_queen_boss.png",
  "./assets/enemies/boy_student.png",
  "./assets/enemies/cabaret_girl.png",
  "./assets/enemies/clerk.png",
  "./assets/enemies/college_girl.png",
  "./assets/enemies/courier.png",
  "./assets/enemies/female_teacher.png",
  "./assets/enemies/gal.png",
  "./assets/enemies/girl_gym.png",
  "./assets/enemies/girl_uniform.png",
  "./assets/enemies/highschool_girl.png",
  "./assets/enemies/hostess.png",
  "./assets/enemies/housewife.png",
  "./assets/enemies/influencer.png",
  "./assets/enemies/model.png",
  "./assets/enemies/office_lady.png",
  "./assets/enemies/passenger.png",
  "./assets/enemies/receptionist.png",
  "./assets/enemies/salaryman.png",
  "./assets/enemies/secretary.png",
  "./assets/enemies/security_guard.png",
  "./assets/enemies/shopper.png",
  "./assets/enemies/station_staff.png",
  "./assets/enemies/yankee_boy.png",
  "./assets/enemies/yankee_girl.png",
  "./assets/enemies/zombie_default.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/player/costume_rush_1.png",
  "./assets/player/costume_rush_2.png",
  "./assets/player/costume_rush_3.png",
  "./assets/player/player_sheet.png",
  "./assets/sfx/bat_hit.mp3",
  "./assets/sfx/blackout_footstep_run.mp3",
  "./assets/sfx/blackout_footstep_walk.mp3",
  "./assets/sfx/blackout_moan_1.mp3",
  "./assets/sfx/blackout_moan_2.mp3",
  "./assets/sfx/boss_roar.mp3",
  "./assets/sfx/crit.mp3",
  "./assets/sfx/gunshot.mp3",
  "./assets/sfx/hurt.mp3",
  "./assets/sfx/item.mp3",
  "./assets/sfx/rain_loop.mp3",
  "./assets/sfx/select.mp3",
  "./assets/sfx/zombie_die.mp3",
  "./assets/title_visual.png",
  "./manifest.json",
  "./src/Audio.js",
  "./src/GameData.js",
  "./src/entities/Boss.js",
  "./src/entities/Enemy.js",
  "./src/entities/Player.js",
  "./src/entities/RushReward.js",
  "./src/input/TouchController.js",
  "./src/main.js",
  "./src/scenes/BootScene.js",
  "./src/scenes/DialogueScene.js",
  "./src/scenes/GameScene.js",
  "./src/scenes/TitleScene.js",
  "./src/systems/FxController.js",
  "./src/systems/HudController.js",
  "./src/systems/RandomEventController.js",
  "./src/systems/WaveController.js"
];
const CDN_URLS = ['https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS);
    await Promise.all(CDN_URLS.map(async url => {
      try {
        await cache.add(new Request(url, { mode: 'no-cors' }));
      } catch (e) {}
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const response = await fetch(request);
      const isHttp = request.url.startsWith('http');
      if (isHttp && (new URL(request.url).origin === self.location.origin || CDN_URLS.includes(request.url))) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (e) {
      const fallback = await caches.match('./index.html');
      if (request.mode === 'navigate' && fallback) return fallback;
      throw e;
    }
  })());
});
