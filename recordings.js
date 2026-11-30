/*
 * recordings.js: every ambient sound in Dhyan (rain on a window, a cafe, a temple, brown noise, ...).
 * All of them are recordings. Dhyan only: Naad does not use this file, and sounds.js does not depend on it.
 *
 * The audio is the sound library of Moodist (https://github.com/remvze/moodist), copied
 * unchanged into sounds/<group>/. See sounds/CREDITS.md for the licences.
 *
 * Nothing is downloaded until a sound is first played. The service worker (sw.js) then keeps
 * the file in its own cache, so a sound that has been played once also works offline.
 *
 * Public API (window.DhyanRec):
 *   GROUPS                    [{id, name, sounds: [{id, name, src, trim}]}]  in display order
 *   ALL                       every sound in one flat list
 *   has(id)                   true if id is a recording
 *   create(ctx, dest, tell)   a mixer with the same shape as NaadSound.create:
 *                             {set(id, level 0..1), level(id), active(), state(id), stopAll()}
 *                             tell(id, 'loading' | 'playing' | 'error') reports progress to the page
 *
 * Sound ids look like "rec:rain/rain-on-window". Until 4.2.0 the saved mix also held synthesised
 * scenes from sounds.js with plain ids ("rain"), and the "rec:" prefix kept the two apart. The
 * page now drops any saved id without the prefix.
 *
 * To add a recording: put the file in sounds/<group>/, add [file name, label, trim] to its group
 * below, and credit it in sounds/CREDITS.md. A name with no extension means .mp3. For any other
 * format write the extension ('brown-noise.wav'). No cache bump is needed for audio.
 *
 * Trim is a loudness correction, set by measurement (ffmpeg volumedetect) so that every
 * recording sits near -27 dB mean level at the same slider position:
 *   trim = 10 ^ ((-27 - mean_dB) / 20), capped so peaks stay within 3 dB of full scale,
 *   then held between 0.15 and 4. The limiter in sounds.js catches whatever is left.
 */
(function (root) {
  'use strict';

  var GROUPS = [
    { id: 'nature', name: 'Nature', sounds: [
      ['river', 'River', 1.97], ['waves', 'Waves', 2.79], ['campfire', 'Campfire', 1.41], ['wind', 'Wind', 1.3],
      ['howling-wind', 'Howling wind', 0.78], ['wind-in-trees', 'Wind in trees', 0.58],
      ['waterfall', 'Waterfall', 0.92], ['walk-in-snow', 'Walk in snow', 1.04],
      ['walk-on-leaves', 'Walk on leaves', 1.53], ['walk-on-gravel', 'Walk on gravel', 1.57],
      ['droplets', 'Droplets', 3.8], ['jungle', 'Jungle', 0.94]
    ] },
    { id: 'rain', name: 'Rain', sounds: [
      ['light-rain', 'Light rain', 1.48], ['heavy-rain', 'Heavy rain', 0.7], ['thunder', 'Thunder', 1.05],
      ['rain-on-window', 'Rain on window', 0.45], ['rain-on-car-roof', 'Rain on car roof', 1.14],
      ['rain-on-umbrella', 'Rain on umbrella', 2.14], ['rain-on-tent', 'Rain on tent', 1.62],
      ['rain-on-leaves', 'Rain on leaves', 3.59]
    ] },
    { id: 'animals', name: 'Animals', sounds: [
      ['birds', 'Birds', 0.95], ['seagulls', 'Seagulls', 1.74], ['crickets', 'Crickets', 4], ['wolf', 'Wolf', 1.17],
      ['owl', 'Owl', 3.27], ['frog', 'Frog', 1.53], ['dog-barking', 'Dog barking', 0.42],
      ['horse-gallop', 'Horse gallop', 0.65], ['cat-purring', 'Cat purring', 4], ['crows', 'Crows', 2.82],
      ['whale', 'Whale', 0.58], ['beehive', 'Beehive', 0.41], ['woodpecker', 'Woodpecker', 1.33],
      ['chickens', 'Chickens', 0.64], ['cows', 'Cows', 2.32], ['sheep', 'Sheep', 1.14]
    ] },
    { id: 'places', name: 'Places', sounds: [
      ['cafe', 'Cafe', 0.77], ['airport', 'Airport', 1.41], ['church', 'Church', 2.04], ['temple', 'Temple', 0.27],
      ['construction-site', 'Construction site', 0.66], ['underwater', 'Underwater', 0.62],
      ['crowded-bar', 'Crowded bar', 2.07], ['night-village', 'Night village', 2.4],
      ['subway-station', 'Subway station', 2.54], ['office', 'Office', 2.37], ['supermarket', 'Supermarket', 0.66],
      ['carousel', 'Carousel', 0.42], ['laboratory', 'Laboratory', 0.83], ['laundry-room', 'Laundry room', 1.07],
      ['restaurant', 'Restaurant', 2.4], ['library', 'Library', 4]
    ] },
    { id: 'urban', name: 'Urban', sounds: [
      ['highway', 'Highway', 0.79], ['road', 'Road', 0.66], ['ambulance-siren', 'Ambulance siren', 0.9],
      ['busy-street', 'Busy street', 1.35], ['crowd', 'Crowd', 3.05], ['traffic', 'Traffic', 1.86],
      ['fireworks', 'Fireworks', 0.52]
    ] },
    { id: 'transport', name: 'Transport', sounds: [
      ['train', 'Train', 0.47], ['inside-a-train', 'Inside a train', 0.86], ['airplane', 'Airplane', 1.66],
      ['submarine', 'Submarine', 0.62], ['sailboat', 'Sailboat', 1.62], ['rowing-boat', 'Rowing boat', 1.12]
    ] },
    { id: 'things', name: 'Things', sounds: [
      ['keyboard', 'Keyboard', 1.41], ['typewriter', 'Typewriter', 2.11], ['paper', 'Paper', 2.4],
      ['clock', 'Clock', 4], ['wind-chimes', 'Wind chimes', 1.53], ['singing-bowl', 'Singing bowl', 0.38],
      ['ceiling-fan', 'Ceiling fan', 4], ['dryer', 'Dryer', 0.4], ['slide-projector', 'Slide projector', 2.51],
      ['boiling-water', 'Boiling water', 2.04], ['bubbles', 'Bubbles', 1.4], ['tuning-radio', 'Tuning radio', 0.81],
      ['morse-code', 'Morse code', 0.35], ['washing-machine', 'Washing machine', 0.47],
      ['vinyl-effect', 'Vinyl effect', 3.72], ['windshield-wipers', 'Windshield wipers', 1.82]
    ] },
    { id: 'noise', name: 'Noise', sounds: [
      ['brown-noise.wav', 'Brown noise', 0.19], ['pink-noise.wav', 'Pink noise', 0.32],
      ['white-noise.wav', 'White noise', 0.74]
    ] }
  ];

  var ALL = [], BY = {};
  GROUPS.forEach(function (g) {
    g.sounds = g.sounds.map(function (s) {
      var file = s[0].indexOf('.') < 0 ? s[0] + '.mp3' : s[0];
      var o = { id: 'rec:' + g.id + '/' + file.replace(/\.[^.]+$/, ''), name: s[1], src: 'sounds/' + g.id + '/' + file, trim: s[2] };
      ALL.push(o); BY[o.id] = o; return o;
    });
  });

  /* fetch and decode one file. The callback form of decodeAudioData is used because old Safari has no promise form */
  function load(ctx, src) {
    return fetch(src).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    }).then(function (data) {
      return new Promise(function (ok, fail) { ctx.decodeAudioData(data, ok, fail); });
    });
  }

  function create(ctx, dest, tell) {
    var live = {};                      // id -> {gain, node, level, state}
    tell = tell || function () {};

    function start(id) {
      var s = BY[id], L = { gain: ctx.createGain(), node: null, level: 0, state: 'loading' };
      L.gain.gain.value = 0; L.gain.connect(dest); live[id] = L;
      load(ctx, s.src).then(function (buffer) {
        if (live[id] !== L) return;                 // switched off while it was loading
        L.node = ctx.createBufferSource(); L.node.buffer = buffer; L.node.loop = true;
        L.node.connect(L.gain); L.node.start();
        L.state = 'playing'; tell(id, 'playing');
      }).catch(function () {
        if (live[id] !== L) return;
        delete live[id]; try { L.gain.disconnect(); } catch (e) {}
        tell(id, 'error');
      });
      tell(id, 'loading');
      return L;
    }
    /* fade out, then stop the node so its decoded audio (tens of megabytes for a long file) can be freed */
    function drop(id) {
      var L = live[id]; if (!L) return; delete live[id];
      L.gain.gain.cancelScheduledValues(ctx.currentTime); L.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      setTimeout(function () { try { if (L.node) L.node.stop(); } catch (e) {} try { L.gain.disconnect(); } catch (e) {} }, 1000);
    }
    return {
      /* level 0 switches a sound off, anything above fades it to that level */
      set: function (id, level) {
        if (!BY[id]) return; level = Math.max(0, Math.min(1, level));
        if (level <= 0) { drop(id); return; }
        var L = live[id] || start(id); L.level = level;
        L.gain.gain.setTargetAtTime(level * level * BY[id].trim, ctx.currentTime, 0.25);
      },
      level: function (id) { return live[id] ? live[id].level : 0; },
      state: function (id) { return live[id] ? live[id].state : 'off'; },
      active: function () { return Object.keys(live); },
      stopAll: function () { Object.keys(live).forEach(drop); }
    };
  }

  root.DhyanRec = { GROUPS: GROUPS, ALL: ALL, has: function (id) { return !!BY[id]; }, create: create };
})(window);
