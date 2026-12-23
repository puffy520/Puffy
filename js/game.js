function startGame(PROFILE) {
  const $ = (id) => document.getElementById(id);
  const scene = $('scene'), puffy = $('puffy'), flip = $('puffyFlip');
  const pSvg = PuffyArt.build(); flip.appendChild(pSvg);
  const faceSvg = (box = '168 2 144 184') => { const m = PuffyArt.build(); m.setAttribute('viewBox', box); m.removeAttribute('class'); return m; };
  const frameSvg = faceSvg(); { const f = document.querySelector('.room .frame'); f.textContent = ''; f.appendChild(frameSvg); }
  const chatSvg = faceSvg('180 30 120 120'); $('chatFace').appendChild(chatSvg);
  const avSvg = faceSvg('176 22 128 128'); $('avatar').appendChild(avSvg);

  // ---------- text ----------
  const T = {
    zh: {
      food: '飽足', fun: '開心', walk: '運動', clean: '清潔', energy: '精力',
      feed: '餵食', play: '玩耍', walkA: '散步', bath: '洗澡', sleep: '睡覺', wake: '叫醒',
      done: '完成', back: '回家',
      kibble: '狗糧', treat: '零食', water: '喝水',
      moodHappy: '超開心！', moodOk: '心情不錯', moodSad: '需要你照顧',
      full: 'Puffy 吃飽了～', tooTired: 'Puffy 好睏，先讓她睡一下吧', sleepyHint: '點「叫醒」讓她起床',
      throwHint: '把玩具往旁邊滑出去（或點一下）', walkHint: '點 Puffy 跳過障礙物，點路上的小東西收集 🪙', tripped: (n) => n ? `絆倒了！-${n} 金幣` : '絆倒了！小心看路～', jumpNice: '跳得好！',
      bathHint: '用手指在 Puffy 身上搓一搓 🧽', bathProg: '搓泡泡', bathDone: '洗好了！香噴噴 ✨', bathLeave: '先不洗了', bathLeaveQ: '還沒洗完喔！現在離開，洗澡任務不會完成，下次要重新洗。', bathStay: '繼續洗', walkDone: '散步完成！Puffy 好滿足',
      pet: '摸摸 Puffy 她會很開心喔',
      welcomeTitle: '歡迎來到 Puffy 的家',
      welcome: '照顧 Puffy 的日常：餵她吃飯、陪她玩球、帶她散步、幫她洗澡、讓她好好睡覺。<br>直接摸摸她也可以！<br>左上角可以跟 Puffy 聊天 💬、幫她換衣服 👗，聖誕樹下的禮物每天可以拆一次 🎁<br>照顧她、完成任務可以賺金幣 🪙，到商店 🛍️ 幫她買新衣服、玩具和狗屋！<br><br>不用急，Puffy 的需求會慢慢變化，有空來看看她就好 🐾',
      start: '開始', settings: '設定', reset: '重新開始', close: '關閉',
      resetQ: '確定要重新開始嗎？金幣和買過的東西都會歸零。', yes: '確定', no: '取消',
      missed: 'Puffy 好想你！', player: '玩家：', tasks: '任務', taskTitle: '今日任務', taskReset: '每天午夜 12 點換新任務', taskDoneT: '任務完成！', allDone: '全部完成獎勵', allDoneT: '今天的任務全部完成！',
      tk_bath: '幫 Puffy 洗澡', tk_outfit: '幫 Puffy 換衣服', tk_butt: '抓抓 Puffy 的屁股', tk_walk: '帶 Puffy 去散步', tk_feed: '餵 Puffy 吃東西',
      tkh_bath: '按「洗澡」，搓到進度條滿', tkh_outfit: '打開衣櫃換一件', tkh_butt: '在她屁股附近摸 5 下', tkh_walk: '按「散步」走完一趟', tkh_feed: '按「餵食」給她吃',
      buttSay: ['那裡！就是那裡！', '好舒服喔～', '再抓一下嘛！'], rename: '改名字', save: '儲存', newName: '新的名字', switchP: '換玩家', delAcct: '刪除帳號', delAcctQ: '帳號、遊戲進度和好友資料都會永久刪除，沒辦法復原。確定的話，請輸入密碼：', delAcctYes: '永久刪除', delAcctGo: '正在刪除…', delAcctDone: '帳號和資料都刪除了，謝謝你陪 Puffy 玩 🐾', privacy: '隱私說明', saveFail: '⚠️ 現在存不到雲端，進度先留在這台裝置，稍後會自動再試', saveBack: '☁️ 進度已經存到雲端了', cloudNote: '紀錄存在你的 Puffy 帳號，換裝置登入也看得到。', localNote: '紀錄存在這台裝置的瀏覽器裡。',
      chat: '聊天', ward: '衣櫃', wardTitle: 'Puffy 的衣櫃', wBody: '衣服', wHead: '頭飾', fromAlbum: '相簿裡的衣服',
      o_none: '不穿', o_fleece: '奶油色刷毛背心', o_fleececollar: '粉黃色小裙子', o_navy: '深藍色上衣', o_sweater: '聖誕毛衣', o_santa: '聖誕老人裝',
      h_none: '不戴', h_santahat: '聖誕帽', h_antlers: '麋鹿角', h_bow: '紅色蝴蝶結', h_pinkbow: '粉紅蝴蝶結',
      outfitNice: '好看嗎？汪！', giftGot: '收到聖誕禮物：', giftCoins: '🎁 聖誕禮物：🪙 {n} 金幣！', giftDecor: '🎁 聖誕禮物：{x}！', giftPlaced: '已經擺在家裡了 🏡', giftStored: '先收起來了，到商店的「擺設」就能擺出來 🛍️', giftDone: '今天的禮物拆過了，明天再來喔 🎁',
      gifts: ['麋鹿玩偶 🦌', '骨頭餅乾 🦴', '粉紅色玩具 🧸', '雪人娃娃 ⛄', '聖誕襪零食 🧦'],
      shop: '商店', shopTitle: 'Puffy 商店', sClothes: '衣服', sHats: '頭飾', sToys: '玩具', sHouses: '狗屋', sWalls: '壁紙',
      w_dots: '奶油點點', w_stripes: '薄荷條紋', w_candy: '拐杖糖條紋', w_hearts: '粉紅愛心', w_snow: '藍色雪花', w_plaid: '聖誕格紋', w_paws: '小腳印', w_stars: '紫色星星',
      buyQ: '確定購買？', bought: '買到了！', using: '使用中 ✓', wearIt: '穿上', useIt: '使用', need: '還差 🪙 {n}，再去照顧 Puffy 賺金幣吧！',
      testGot: '🪙 +5000 測試金幣到帳了！快去商店看看吧 🛍️', testUsed: '這個玩家已經領過測試金幣了喔！', decorTestGot: '📦 {n} 件測試擺設放進倉庫了！按 📦 倉庫 → 擺設 看看吧', decorTestUsed: '全部的擺設已經在倉庫裡了喔！',
      goShop: '🛍️ 去商店買更多', pickToy: '要玩哪個玩具？', converted: '你的 {h} 顆愛心換成了 🪙 {c} 枚金幣！',
      o_rain: '黃色雨衣', o_hoodie: '粉紅帽T', o_sailor: '水手服', o_dino: '恐龍裝',
      h_party: '派對帽', h_flower: '小花', h_beanie: '毛線帽', h_shades: '酷酷墨鏡', h_crown: '皇冠',
      t_ball: '網球', t_duck: '小黃鴨', t_dino: '恐龍玩偶', t_teddy: '熊熊玩偶', t_frisbee: '飛盤',
      d_cushion: '藍色軟墊', d_tent: '小帳篷', d_wood: '木頭狗屋', d_igloo: '冰雪小屋', d_castle: '粉紅城堡',
      store: '倉庫', storeTitle: '我的倉庫', sDecor: '擺設', storeCount: '這裡有 {n} 件', place: '擺放', putAway: '收起', takeOff: '脫下',
      wallArt: '壁畫（窗戶旁掛 1 幅）', furniture: '家具（地上放 1 件）', decorRule: '家裡最多擺 2 件：牆上 1 幅壁畫、地上 1 件家具。',
      decorNone: '還沒有擺設喔，每天拆聖誕禮物有機會拿到 🎁', storeNone: '這一類還沒有東西，去商店看看吧 🛍️', swapped: '{x} 先收起來了', goStore: '📦 我的倉庫',
      x_sunset: '夕陽畫', x_mount: '山景畫', x_park: '公園畫', x_city: '夜景畫', x_galaxy: '星空畫', x_rainbow: '彩虹畫',
      x_plant: '盆栽', x_sofa: '小沙發', x_chair: '小椅子', x_books: '一疊書', x_snowman: '雪人', x_radio: '收音機',
      chatSub: '跟 Puffy 說說話', chatPh: '跟 Puffy 說…', typing: 'Puffy 正在想…',
      chips: ['你在想什麼？', '今天開心嗎？', '聖誕節想要什麼禮物？', '我愛你 Puffy', '喜歡這件衣服嗎？'],
      chatHello: '汪！你來陪我聊天了！今天想跟我說什麼呢？🐾',
      musicOn: '背景音樂：開', musicOff: '背景音樂：關',
      th: {
        food: ['肚子咕嚕咕嚕叫…想吃飯！', '可以給我吃點東西嗎？'],
        fun: ['好無聊喔，陪我玩球好不好？', '我的球球在哪裡？'],
        walk: ['想出去散步聞聞味道！', '外面好像很好玩耶～'],
        clean: ['身上癢癢的，想洗香香', '我是不是有點臭臭？'],
        energy: ['好睏…想去床上睡一下', '眼睛快張不開了…'],
        happy: ['聖誕節快到了！我可以拆禮物嗎？', '我最喜歡你了！', '今天我穿得好看嗎？', '外面在下雪耶！', '摸摸我的頭～', '聖誕樹亮晶晶的好漂亮', '可以再陪我一下嗎？'],
      },
    },
    en: {
      food: 'Food', fun: 'Fun', walk: 'Exercise', clean: 'Clean', energy: 'Energy',
      feed: 'Feed', play: 'Play', walkA: 'Walk', bath: 'Bath', sleep: 'Sleep', wake: 'Wake',
      done: 'Done', back: 'Home',
      kibble: 'Kibble', treat: 'Treat', water: 'Water',
      moodHappy: 'Super happy!', moodOk: 'Feeling good', moodSad: 'Needs some care',
      full: 'Puffy is full~', tooTired: 'Puffy is sleepy. Let her nap first', sleepyHint: 'Tap "Wake" to wake her up',
      throwHint: 'Swipe the toy to throw it (or tap)', walkHint: 'Tap Puffy to jump obstacles, tap things on the path for 🪙', tripped: (n) => n ? `Oops, tripped! -${n} coins` : 'Oops, tripped! Watch the path~', jumpNice: 'Nice jump!',
      bathHint: 'Rub Puffy with your finger 🧽', bathProg: 'Scrubbing', bathDone: 'All clean! ✨', bathLeave: 'Stop bath', bathLeaveQ: "The bath isn't finished! If you leave now, the bath task won't count and you'll start over next time.", bathStay: 'Keep washing', walkDone: 'Great walk! Puffy is happy',
      pet: 'Pet Puffy, she loves it',
      welcomeTitle: "Welcome to Puffy's home",
      welcome: 'Take care of Puffy: feed her, play ball, go for walks, give her baths and let her sleep.<br>You can pet her too!<br>Use the buttons at the top left to chat with Puffy 💬 and dress her up 👗. Open a present under the tree once a day 🎁<br>Caring for her and finishing tasks earns coins 🪙. Spend them in the shop 🛍️ on new clothes, toys and dog houses!<br><br>No rush. Her needs change slowly, just visit when you like 🐾',
      start: 'Start', settings: 'Settings', reset: 'Start over', close: 'Close',
      resetQ: 'Start over? Coins and everything you bought will reset.', yes: 'Yes', no: 'Cancel',
      missed: 'Puffy missed you!', player: 'Player: ', tasks: 'Tasks', taskTitle: "Today's tasks", taskReset: 'New tasks every day at midnight', taskDoneT: 'Task done! ', allDone: 'All-done bonus', allDoneT: 'All tasks done today!',
      tk_bath: 'Give Puffy a bath', tk_outfit: 'Change her outfit', tk_butt: "Scratch Puffy's bottom", tk_walk: 'Take Puffy for a walk', tk_feed: 'Feed Puffy',
      tkh_bath: 'Tap Bath and rub until the bar is full', tkh_outfit: 'Open the closet and pick something', tkh_butt: 'Pet near her bottom 5 times', tkh_walk: 'Tap Walk and finish a walk', tkh_feed: 'Tap Feed and give her food',
      buttSay: ['Right there! Yes!', 'Ahh, so good~', 'Scratch some more!'], rename: 'Change name', save: 'Save', newName: 'New name', switchP: 'Switch player', delAcct: 'Delete account', delAcctQ: "Your account, progress and friends data will be deleted for good. This can't be undone. Enter your password to confirm:", delAcctYes: 'Delete forever', delAcctGo: 'Deleting…', delAcctDone: 'Your account and data are deleted. Thank you for playing with Puffy 🐾', privacy: 'Privacy', saveFail: "⚠️ Can't reach the cloud. Progress is kept on this device and will be sent later", saveBack: '☁️ Progress saved to the cloud', cloudNote: 'Saved to your Puffy account, so it follows you to other devices.', localNote: 'Saved in this browser on this device.',
      chat: 'Chat', ward: 'Closet', wardTitle: "Puffy's closet", wBody: 'Clothes', wHead: 'Hats', fromAlbum: 'From her album',
      o_none: 'None', o_fleece: 'Cream fleece vest', o_fleececollar: 'Pastel yellow skirt', o_navy: 'Navy top', o_sweater: 'Xmas sweater', o_santa: 'Santa suit',
      h_none: 'None', h_santahat: 'Santa hat', h_antlers: 'Antlers', h_bow: 'Red bow', h_pinkbow: 'Pink bow',
      outfitNice: 'Do I look cute? Woof!', giftGot: 'Christmas present: ', giftCoins: '🎁 Christmas present: 🪙 {n} coins!', giftDecor: '🎁 Christmas present: {x}!', giftPlaced: "It's in your home now 🏡", giftStored: 'Put away for now. Place it from Decor in the shop 🛍️', giftDone: "You've opened today's present. Come back tomorrow 🎁",
      gifts: ['Reindeer plush 🦌', 'Bone biscuit 🦴', 'Pink toy 🧸', 'Snowman doll ⛄', 'Stocking treats 🧦'],
      shop: 'Shop', shopTitle: "Puffy's shop", sClothes: 'Clothes', sHats: 'Hats', sToys: 'Toys', sHouses: 'Houses', sWalls: 'Wallpaper',
      w_dots: 'Cream dots', w_stripes: 'Mint stripes', w_candy: 'Candy cane', w_hearts: 'Pink hearts', w_snow: 'Blue snowflakes', w_plaid: 'Christmas plaid', w_paws: 'Paw prints', w_stars: 'Lilac stars',
      buyQ: 'Buy it?', bought: 'Bought it!', using: 'In use ✓', wearIt: 'Wear', useIt: 'Use', need: 'You need 🪙 {n} more. Look after Puffy to earn coins!',
      testGot: '🪙 +5000 test coins! Go check out the shop 🛍️', testUsed: 'This player already got the test coins!', decorTestGot: '📦 {n} test decorations are in storage! Tap 📦 Storage → Decor', decorTestUsed: 'All the decorations are already in storage!',
      goShop: '🛍️ Shop for more', pickToy: 'Which toy?', converted: 'Your {h} hearts became 🪙 {c} coins!',
      o_rain: 'Yellow raincoat', o_hoodie: 'Pink hoodie', o_sailor: 'Sailor top', o_dino: 'Dino suit',
      h_party: 'Party hat', h_flower: 'Flower', h_beanie: 'Beanie', h_shades: 'Cool shades', h_crown: 'Crown',
      t_ball: 'Tennis ball', t_duck: 'Rubber duck', t_dino: 'Dino plush', t_teddy: 'Teddy bear', t_frisbee: 'Frisbee',
      d_cushion: 'Blue cushion', d_tent: 'Little tent', d_wood: 'Wooden house', d_igloo: 'Snow igloo', d_castle: 'Pink castle',
      store: 'Storage', storeTitle: 'My storage', sDecor: 'Decor', storeCount: '{n} items here', place: 'Place', putAway: 'Put away', takeOff: 'Take off',
      wallArt: 'Wall art (1 by the window)', furniture: 'Furniture (1 on the floor)', decorRule: 'Your home fits 2 decorations: 1 picture on the wall and 1 piece of furniture on the floor.',
      decorNone: 'No decorations yet. Open the Christmas present each day for a chance to get one 🎁', storeNone: 'Nothing here yet. Take a look in the shop 🛍️', swapped: '{x} was put away', goStore: '📦 My storage',
      x_sunset: 'Sunset painting', x_mount: 'Mountain painting', x_park: 'Park painting', x_city: 'Night city painting', x_galaxy: 'Starry sky painting', x_rainbow: 'Rainbow painting',
      x_plant: 'Potted plant', x_sofa: 'Little sofa', x_chair: 'Little chair', x_books: 'Stack of books', x_snowman: 'Snowman', x_radio: 'Radio',
      chatSub: 'Talk with Puffy', chatPh: 'Say something to Puffy…', typing: 'Puffy is thinking…',
      chips: ['What are you thinking?', 'Are you happy today?', 'What do you want for Christmas?', 'I love you Puffy', 'Do you like your outfit?'],
      chatHello: "Woof! You came to chat with me! What do you want to talk about? 🐾",
      musicOn: 'Music on', musicOff: 'Music off',
      th: {
        food: ['My tummy is rumbling… food?', 'Can I have something to eat?'],
        fun: ["I'm bored… play ball with me?", "Where's my ball?"],
        walk: ['I want to go sniff things outside!', 'Outside looks so fun~'],
        clean: ['I feel itchy… bath time?', 'Am I a bit stinky?'],
        energy: ["So sleepy… nap time?", "Can't keep my eyes open…"],
        happy: ['Christmas is coming! Can I open a present?', 'I love you the most!', 'Do I look cute today?', "It's snowing outside!", 'Pat my head~', 'The tree is so sparkly', 'Stay with me a little longer?'],
      },
    },
  };

  // ---------- state ----------
  const STATS = [
    { k: 'food', ic: '🍖', rate: 7 }, { k: 'fun', ic: '🎾', rate: 6 }, { k: 'walk', ic: '🦮', rate: 5 },
    { k: 'clean', ic: '🛁', rate: 2.5 }, { k: 'energy', ic: '⚡', rate: 4 },
  ];
  const fresh = () => ({ s: { food: 70, fun: 70, walk: 60, clean: 80, energy: 80 }, coins: 100, own: [], house: 'cushion', wall: 'dots', toy: 'ball', decor: { wall: '', floor: '' }, last: Date.now(), sleeping: false, lang: 'zh', sound: true, seen: false, music: true, outfit: { body: 'sweater', head: 'santahat' }, giftDay: '', chat: [], kit2: true, kit3: true });
  let S;
  S = Object.assign(fresh(), PROFILE.data || {});
  // hearts -> coins (1 heart = 10 coins); older saves have no coins / shop fields yet
  const HEART_RATE = 10;
  let convertedHearts = 0;
  {
    const D = PROFILE.data || {};
    if ((typeof D.coins !== 'number' || !isFinite(D.coins)) && (D.last || D.s || D.hearts != null)) {
      convertedHearts = Math.max(0, Math.floor(Number(D.hearts) || 0));
      S.coins = convertedHearts * HEART_RATE;
    }
    S.coins = Math.max(0, Math.floor(Number(S.coins) || 0));
    delete S.hearts;
    if (!Array.isArray(S.own)) S.own = [];
    S.own = S.own.filter((x) => typeof x === 'string');
  }
  const pname = () => S.nick || PROFILE.name;
  const t = (k) => (T[S.lang] || T.zh)[k] || k;
  const save = () => { S.last = Date.now(); PROFILE.store(S); };
  const clamp = (v) => Math.max(0, Math.min(100, v));

  function applyTime(ms) {
    const h = Math.min(ms / 3600000, 24);
    for (const st of STATS) {
      let r = st.rate;
      if (S.sleeping) r = st.k === 'energy' ? -30 : r * 0.5;
      const floor = 8;
      const v = S.s[st.k] - r * h;
      S.s[st.k] = st.k === 'energy' && S.sleeping ? clamp(v) : Math.max(Math.min(S.s[st.k], floor), clamp(v));
    }
  }
  const awayMs = Date.now() - (S.last || Date.now());
  applyTime(awayMs);

  // ---------- sound ----------
  let ac;
  const getAC = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {}); return ac; };
  function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, slide = 0) {
    if (!S.sound) return;
    try {
      getAC();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, ac.currentTime + dur);
      g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    } catch (e) {}
  }
  // a small dog's "woof": a voiced tone that drops in pitch, shaped by mouth-like filters, plus a puff of breath
  function woof(delay = 0, pitch = 1) {
    // cute puppy "yip": soft triangle voice with a quick rise-and-fall, light breath, no harsh noise
    if (!S.sound) return;
    try {
      getAC(); const t0 = ac.currentTime + delay, dur = 0.16;
      const out = ac.createGain(); out.gain.setValueAtTime(0.0001, t0);
      out.gain.exponentialRampToValueAtTime(0.26, t0 + 0.012); out.gain.exponentialRampToValueAtTime(0.14, t0 + 0.07);
      out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); out.connect(ac.destination);
      const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 1.2;
      f1.frequency.setValueAtTime(1700 * pitch, t0); f1.frequency.exponentialRampToValueAtTime(1200 * pitch, t0 + dur);
      const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 4200; f1.connect(f2); f2.connect(out);
      const voice = (type, mul, g) => {
        const o = ac.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(620 * pitch * mul, t0); o.frequency.exponentialRampToValueAtTime(1080 * pitch * mul, t0 + 0.035);
        o.frequency.exponentialRampToValueAtTime(720 * pitch * mul, t0 + dur);
        const og = ac.createGain(); og.gain.value = g; o.connect(og); og.connect(f1); o.start(t0); o.stop(t0 + dur + 0.02);
      };
      voice('triangle', 1, 1); voice('sine', 2, 0.35);
      const nb = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.03), ac.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nd.length, 3);
      const n = ac.createBufferSource(), ng = ac.createGain(); n.buffer = nb; ng.gain.value = 0.08; n.connect(ng); ng.connect(f1); n.start(t0);
    } catch (e) {}
  }
  const sfx = {
    pop: () => tone(660, 0.08, 'sine', 0.12, 1.6),
    heart: () => { tone(880, 0.1, 'triangle', 0.1); setTimeout(() => tone(1175, 0.14, 'triangle', 0.1), 90); },
    coin: () => { tone(1318, 0.07, 'square', 0.04); setTimeout(() => tone(1760, 0.16, 'square', 0.04), 70); },
    squeak: () => { tone(1500, 0.08, 'sine', 0.1, 1.3); setTimeout(() => tone(1700, 0.08, 'sine', 0.1, 0.8), 110); },
    bark: () => { const p = 0.94 + Math.random() * 0.14; woof(0, p); woof(0.17, p * 1.08); },
    chomp: () => tone(180, 0.07, 'square', 0.05, 0.7),
    splash: () => tone(900, 0.25, 'sine', 0.05, 0.3),
    yay: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.09), i * 90)),
  };
  // soft, slow generative lullaby: warm sine pads, a quiet bass and a few gentle melody notes (all synthesized here)
  const Music = (() => {
    let master, lp, timer = null, nextT = 0, step = 0, mel = 3;
    const prog = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [52, 55, 60], [53, 57, 62], [55, 59, 64]];
    const pent = [55, 57, 60, 62, 64, 67, 69, 72];
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const E = 0.5; // half a beat (s), slow and calm
    function note(m, t, dur, vol, att = 0.05) {
      const c = ac, f = mtof(m), g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(master);
      for (const [mul, v] of [[1, 1], [2, 0.08]]) {
        const o = c.createOscillator(), gg = c.createGain(); o.type = 'sine'; o.frequency.value = f * mul; gg.gain.value = v;
        o.connect(gg); gg.connect(g); o.start(t); o.stop(t + dur + 0.05);
      }
    }
    function tick() {
      while (nextT < ac.currentTime + 0.6) {
        const bar = Math.floor(step / 8) % prog.length, beat = step % 8, ch = prog[bar];
        if (beat === 0) { note(ch[0] - 12, nextT, 3.6, 0.13, 0.08); for (const m of ch) note(m, nextT, 4.2, 0.035, 0.9); }
        if (beat === 2 || beat === 6) note(ch[beat === 2 ? 1 : 2] + 12, nextT, 2.2, 0.025, 0.08);
        if ((beat === 0 && Math.random() < 0.75) || (beat === 4 && Math.random() < 0.6) || (beat === 7 && Math.random() < 0.2)) {
          mel = Math.max(0, Math.min(pent.length - 1, mel + [-1, -1, 0, 1, 1, -2, 2][Math.floor(Math.random() * 7)]));
          note(pent[mel] + 12, nextT, 2.6, 0.06, 0.06);
        }
        nextT += E; step++;
      }
    }
    return {
      start() {
        if (timer || !S.music) return;
        try {
          getAC();
          if (!lp) { lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(ac.destination); }
          master = master || ac.createGain(); master.gain.value = 0.0001; master.connect(lp);
          master.gain.exponentialRampToValueAtTime(0.28, ac.currentTime + 3);
          nextT = ac.currentTime + 0.1; timer = setInterval(tick, 120); tick();
        } catch (e) {}
      },
      stop() {
        if (!timer) return; clearInterval(timer); timer = null;
        try { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(master.gain.value, ac.currentTime); master.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.6); const m = master; master = null; setTimeout(() => m.disconnect(), 800); } catch (e) {}
      },
      get on() { return !!timer; },
    };
  })();
  for (const ev of ['pointerdown', 'touchend']) window.addEventListener(ev, () => { if (S.music && !Music.on) Music.start(); }, true);
  const buzz = (ms = 15) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  // ---------- helpers ----------
  const sceneRect = () => scene.getBoundingClientRect();
  function fx(x, y, txt, cls = 'fx') {
    const d = document.createElement('div'); d.className = cls; d.textContent = txt;
    d.style.left = x + 'px'; d.style.top = y + 'px'; scene.appendChild(d);
    setTimeout(() => d.remove(), 1300);
  }
  function puffyBox() {
    const r = puffy.getBoundingClientRect(), s = sceneRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, cx: r.left - s.left + r.width / 2 };
  }
  function headPoint() {
    const b = puffyBox(); const left = puffy.classList.contains('left');
    return { x: b.x + b.w * (left ? 0.26 : 0.74), y: b.y + b.h * 0.12 };
  }
  let toastT;
  function toast(msg, ms = 2200) {
    const el = $('toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms);
  }
  function flash(cls, ms) { puffy.classList.add(cls); setTimeout(() => puffy.classList.remove(cls), ms); }
  function gain(k, v) { S.s[k] = clamp(S.s[k] + v); render(); }
  function addCoins(n, x, y) {
    S.coins += n;
    if (x != null) {
      const k = Math.min(4, Math.max(1, Math.round(n / 15)));
      for (let i = 0; i < k; i++) setTimeout(() => fx(x + (Math.random() * 40 - 20), y, '🪙'), i * 120);
      fx(x, y - 24, '+' + n, 'fx amt');
    }
    const p = $('coinPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
    sfx.coin(); render(); save();
  }

  let posPct = 50;
  function moveTo(pct, cb, run) {
    pct = Math.max(18, Math.min(82, pct));
    const dist = Math.abs(pct - posPct);
    if (dist < 1) { cb && cb(); return; }
    puffy.classList.toggle('left', pct < posPct);
    puffy.classList.add('walk'); if (run) puffy.classList.add('run');
    const dur = dist * (run ? 0.018 : 0.035);
    puffy.style.transition = `left ${dur}s ease-in-out, bottom .6s ease`;
    puffy.style.left = pct + '%'; posPct = pct;
    setTimeout(() => { puffy.classList.remove('walk', 'run'); cb && cb(); }, dur * 1000);
  }

  // ---------- UI build ----------
  const statsEl = $('stats');
  function buildStats() {
    if (statsEl) statsEl.innerHTML = '';
  }
  const ACTS = [
    { k: 'feed', e: '🍖', need: 'food' }, { k: 'play', e: '🎾', need: 'fun' }, { k: 'walkA', e: '🦮', need: 'walk' },
    { k: 'bath', e: '🛁', need: 'clean' }, { k: 'sleep', e: '💤', need: 'energy' },
  ];
  function buildActions() {
    $('actions').innerHTML = ACTS.map((a) => `<button class="act" id="a-${a.k}"><span class="ring"><span class="e">${a.e}</span></span><span class="t">${t(a.k)}</span><span class="bar" id="st-${a.need}" title="${t(a.need)}"><i></i></span></button>`).join('');
    ACTS.forEach((a) => $('a-' + a.k).addEventListener('click', () => { sfx.pop(); actions[a.k](); }));
  }

  let mode = 'home';
  let speechEl = null;
  function render() {
    for (const st of STATS) {
      const v = S.s[st.k], el = $('st-' + st.k); if (!el) continue;
      const bar = el.querySelector('i'); bar.style.width = v + '%';
      bar.style.background = v > 60 ? '#7cd492' : v > 30 ? '#ffc94d' : '#ff7f9a';
      const ab = el.closest('.act'); if (ab) { ab.classList.toggle('low', v < 30); ab.style.setProperty('--v', Math.round(v)); ab.style.setProperty('--c', bar.style.background); }
    }
    $('coins').textContent = S.coins;
    ACTS.forEach((a) => {
      const b = $('a-' + a.k); if (!b) return;
      b.classList.toggle('need', S.s[a.need] < 35);
      b.disabled = mode !== 'home' && !(mode === 'sleep' && a.k === 'sleep');
    });
    const sb = $('a-sleep'); if (sb) sb.querySelector('.t').textContent = mode === 'sleep' ? t('wake') : t('sleep');
    const vals = Object.values(S.s), min = Math.min(...vals), avg = vals.reduce((a, b) => a + b) / vals.length;
    const mood = min < 25 ? 'sad' : avg > 70 ? 'happy' : 'ok';
    puffy.classList.toggle('sad', mood === 'sad' && mode !== 'sleep');
    puffy.classList.toggle('happy', mood === 'happy' && mode !== 'sleep');
    $('moodText').textContent = pname() + ' · ' + (mode === 'sleep' ? 'Zzz…' : t(mood === 'sad' ? 'moodSad' : mood === 'happy' ? 'moodHappy' : 'moodOk'));
    $('langBtn').textContent = S.lang === 'zh' ? 'EN' : '中';
    $('soundBtn').textContent = S.sound ? '🔊' : '🔈';
    $('musicBtn').style.opacity = S.music ? 1 : 0.4;
    $('chatLb').textContent = t('chat'); $('wardLb').textContent = t('ward'); $('shopLb').textContent = t('shop'); if (window.PuffyFriends) window.PuffyFriends.relabel();
    updateSpeech();
  }
  let happyThought = null, happyT = null;
  function updateSpeech() {
    if (speechEl) { speechEl.remove(); speechEl = null; }
    if (mode !== 'home' || $('chat').classList.contains('on')) return;
    let low = null;
    for (const st of STATS) if (S.s[st.k] < 35 && (!low || S.s[st.k] < S.s[low.k])) low = st;
    let txt, em;
    if (low) { const arr = t('th')[low.k]; txt = arr[Math.floor(Date.now() / 20000) % arr.length]; em = low.ic; }
    else if (happyThought) { txt = happyThought; em = '💭'; }
    else return;
    speechEl = document.createElement('div'); speechEl.className = 'speech';
    const e = document.createElement('span'); e.className = 'em'; e.textContent = em; speechEl.appendChild(e);
    speechEl.appendChild(document.createTextNode(txt));
    speechEl.addEventListener('click', () => openChat());
    scene.appendChild(speechEl); placeSpeech();
  }
  function showHappyThought() {
    const arr = t('th').happy; happyThought = arr[Math.floor(Math.random() * arr.length)];
    updateSpeech(); clearTimeout(happyT); happyT = setTimeout(() => { happyThought = null; updateSpeech(); }, 5500);
  }
  function placeSpeech() {
    if (!speechEl) return; const h = headPoint();
    const r = sceneRect(), w = speechEl.offsetWidth, hh = speechEl.offsetHeight;
    speechEl.style.left = Math.max(w / 2 + 6, Math.min(r.width - w / 2 - 6, h.x)) + 'px'; speechEl.style.top = Math.max(4, h.y - hh - 26) + 'px';
  }

  // ---------- tray / done ----------
  function tray(items) {
    const el = $('tray');
    if (!items) { el.classList.remove('on'); el.innerHTML = ''; return; }
    el.innerHTML = items.map((it, i) => `<button data-i="${i}">${it.e}<span>${it.label}</span></button>`).join('');
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => items[+b.dataset.i].go()));
    el.classList.add('on');
  }
  let doneHandler = null;
  function doneBtn(label, fn) {
    const b = $('doneBtn'); doneHandler = fn;
    if (!fn) { b.classList.remove('on'); return; }
    b.textContent = label; b.classList.add('on');
  }
  $('doneBtn').addEventListener('click', () => { sfx.pop(); doneHandler && doneHandler(); });

  function setMode(m) { mode = m; render(); }
  function goHome() {
    tray(null); doneBtn(null); setMode('home');
    puffy.style.bottom = '6%'; moveTo(homePos());
  }

  // ---------- petting ----------
  let lastPet = 0, rubDist = 0, lastPt = null, petting = false;
  puffy.addEventListener('pointerdown', (e) => {
    if (mode === 'sleep') { toast(t('sleepyHint')); return; }
    if (mode !== 'home' && mode !== 'walk') return;
    if (mode === 'walk' && walkJump) { walkJump(); return; }
    petting = true; lastPt = { x: e.clientX, y: e.clientY }; petOnce(e, true);
  });
  window.addEventListener('pointermove', (e) => {
    if (!petting || !lastPt) return;
    rubDist += Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y); lastPt = { x: e.clientX, y: e.clientY };
    if (rubDist > 120) { rubDist = 0; petOnce(e); }
  });
  window.addEventListener('pointerup', () => { petting = false; lastPt = null; });
  let lastBark = 0;
  function petOnce(e, tap) {
    const s = sceneRect(); const now = Date.now();
    fx(e.clientX - s.left, e.clientY - s.top - 20, ['💗', '💕', '✨'][Math.floor(Math.random() * 3)]);
    flash('joy', 900); buzz(10);
    if (tap && now - lastBark > 650) { sfx.bark(); lastBark = now; } else if (!tap) sfx.pop();
    if (now - lastPet > 700) { gain('fun', 2); lastPet = now; if (Math.random() < 0.25) addCoins(2); }
    // scratching her bottom (the back third of her body)
    const b = puffyBox(), fxp = (e.clientX - s.left - b.x) / b.w, fyp = (e.clientY - s.top - b.y) / b.h;
    const rear = puffy.classList.contains('left') ? fxp > 0.6 : fxp < 0.4;
    if (mode === 'home' && rear && fyp > 0.25 && fyp < 0.8) buttScratch();
    if (Math.random() < 0.3) flash('tilt', 800);
  }

  // ---------- actions ----------
  const actions = {};

  actions.feed = () => {
    setMode('feed');
    const eat = (food, fun, emoji) => {
      if (S.s.food >= 98) { toast(t('full')); flash('tilt', 900); return; }
      tray(null);
      moveTo(homePos(), () => {
        puffy.classList.add('left', 'eat');
        const sc = $('scene'), h = headPoint();
        const dish = document.createElement('div'); dish.className = 'dish'; dish.style.left = h.x + 'px';
        dish.style.setProperty('--food', 1); sc.appendChild(dish);
        requestAnimationFrame(() => dish.classList.add('on'));
        fx(h.x, sc.clientHeight * 0.86, emoji);
        let n = 0; const iv = setInterval(() => { sfx.chomp(); if (++n > 8) clearInterval(iv); }, 260);
        setTimeout(() => {
          puffy.classList.remove('eat'); dish.style.setProperty('--food', 0);
          setTimeout(() => { dish.classList.remove('on'); setTimeout(() => dish.remove(), 300); }, 500);
          gain('food', food); if (fun) gain('fun', fun); taskDone('feed');
          flash('joy', 1200); const h = headPoint(); addCoins(5, h.x, h.y); save();
          setTimeout(() => { if (mode === 'feed') tray(items); }, 700);
        }, 2400);
      });
    };
    const items = [
      { e: '🥣', label: t('kibble'), go: () => eat(35, 0, '🥣') },
      { e: '🦴', label: t('treat'), go: () => eat(10, 12, '🦴') },
      { e: '💧', label: t('water'), go: () => eat(12, 0, '💧') },
    ];
    tray(items); doneBtn(t('done'), goHome);
  };

  // play: throw the ball, Puffy fetches it
  actions.play = () => {
    if (S.s.energy < 12) { toast(t('tooTired')); return; }
    const mine = TOYS.filter((x) => owns('toy', x.id));
    if (mine.length < 2) return playWith(mine[0] || TOYS[0]);
    setMode('play'); toast(t('pickToy'), 2200);
    const cur = mine.find((x) => x.id === S.toy) || mine[0];
    tray([cur].concat(mine.filter((x) => x !== cur)).slice(0, 5).map((x) => ({ e: x.e, label: t('t_' + x.id), go: () => { tray(null); S.toy = x.id; save(); playWith(x); } })));
    doneBtn(t('done'), goHome);
  };
  function playWith(toy) {
    setMode('play'); toast(t('throwHint'), 2600);
    const ball = document.createElement('div'); ball.className = 'ball';
    if (toy.id !== 'ball') { ball.classList.add('toy'); ball.textContent = toy.e; }
    scene.appendChild(ball);
    let busy = false, start = null;
    const s = () => sceneRect();
    const restBall = () => {
      const r = s(); ball.style.transition = 'none';
      ball.style.left = (r.width * 0.5 - 19) + 'px'; ball.style.top = (r.height * 0.86 - 19) + 'px';
    };
    restBall();
    ball.addEventListener('pointerdown', (e) => { if (busy) return; start = { x: e.clientX, y: e.clientY, t: Date.now() }; ball.setPointerCapture(e.pointerId); });
    ball.addEventListener('pointerup', (e) => {
      if (busy || !start) return;
      const dx = e.clientX - start.x; start = null;
      const r = s(); let dir = Math.abs(dx) < 15 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dx);
      const power = Math.min(1, Math.max(toy.far ? 0.75 : 0.45, Math.abs(dx) / 160));
      const targetPct = 50 + dir * 34 * power;
      throwTo(targetPct, r);
    });
    function throwTo(pct, r) {
      busy = true; (toy.squeak ? sfx.squeak : sfx.pop)(); buzz(12);
      const x = r.width * pct / 100 - 19, y = r.height * 0.84 - 19;
      ball.style.transition = 'left .7s cubic-bezier(.2,.7,.4,1), top .7s cubic-bezier(.3,-0.6,.7,1)';
      ball.style.left = x + 'px'; ball.style.top = y + 'px';
      flash('tilt', 400);
      setTimeout(() => {
        sfx.bark();
        moveTo(pct + (pct > 50 ? -8 : 8), () => {
          // carry ball back
          ball.style.transition = 'opacity .2s'; ball.style.opacity = '0';
          flash('jump', 500);
          moveTo(50, () => {
            restBall(); ball.style.opacity = '1';
            gain('fun', toy.fun); gain('energy', -4); gain('walk', 3); if (toy.squeak) sfx.squeak();
            flash('joy', 1200); const h = headPoint(); addCoins(5, h.x, h.y);
            busy = false;
            if (S.s.energy < 12) { toast(t('tooTired')); end(); }
          }, true);
        }, true);
      }, 450);
    }
    const end = () => { ball.remove(); goHome(); };
    doneBtn(t('done'), end);
  }

  // walk: scroll the park, tap things on the path
  let walkJump = null;
  actions.walkA = () => {
    if (S.s.energy < 15) { toast(t('tooTired')); return; }
    setMode('walk'); document.body.classList.add('walking');
    $('walkHint').textContent = t('walkHint');
    puffy.style.transition = 'left .6s'; puffy.style.left = '38%'; posPct = 38;
    puffy.classList.remove('left'); puffy.classList.add('walk');
    let prog = 0, off = 0, last = performance.now(), spawnT = 0, running = true;
    const pickups = [];
    const EMO = ['🌼', '🦋', '🍃', '⭐', '🌷', '🍂'];
    // obstacles: tap Puffy to jump over them; tripping costs a few coins (never below 0)
    const OBST = [
      '<svg viewBox="0 0 46 36"><path d="M4 34 Q2 18 14 12 Q22 4 32 10 Q44 14 43 34 Z" fill="#a7a3a0"/><path d="M12 18 Q18 11 25 12" stroke="#d7d3cf" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 34 H43" stroke="#8a8580" stroke-width="2"/></svg>',
      '<svg viewBox="0 0 46 36"><rect x="2" y="14" width="40" height="20" rx="10" fill="#a8703f"/><path d="M8 18 Q20 16 34 19 M8 29 Q22 31 34 28" stroke="#8a5a30" stroke-width="2" fill="none"/><ellipse cx="38" cy="24" rx="7" ry="10" fill="#e8c08a"/><ellipse cx="38" cy="24" rx="3.5" ry="5" fill="none" stroke="#b98450" stroke-width="1.5"/></svg>',
      '<svg viewBox="0 0 46 36"><rect x="9" y="31" width="28" height="5" rx="2" fill="#e96b2f"/><path d="M15 31 L21 3 H25 L31 31 Z" fill="#ff8a3d"/><path d="M18.5 17 H27.5 L28.8 23 H17.2 Z" fill="#fff"/></svg>',
      '<svg viewBox="0 0 46 36"><g fill="#fffaf0" stroke="#d9c3a0" stroke-width="1.5"><path d="M5 34 V10 L9 5 L13 10 V34 Z"/><path d="M19 34 V8 L23 3 L27 8 V34 Z"/><path d="M33 34 V10 L37 5 L41 10 V34 Z"/><rect x="2" y="15" width="42" height="5" rx="2"/><rect x="2" y="26" width="42" height="5" rx="2"/></g></svg>',
    ];
    const obsts = []; let obstT = 3, jumpAt = -9;
    const airborne = () => { const k = performance.now() - jumpAt; return k > 40 && k < 1340; };
    walkJump = () => {
      if (performance.now() - jumpAt < 1420) return;
      jumpAt = performance.now(); puffy.classList.remove('hop'); void puffy.offsetWidth; puffy.classList.add('hop');
      tone(520, 0.16, 'sine', 0.09, 1.6); setTimeout(() => puffy.classList.remove('hop'), 1420);
    };
    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      off += dt * 70; prog += dt * (100 / 35);
      $('lPath').style.transform = `translateX(${-(off % 120)}px)`;
      $('lTrees').style.transform = `translateX(${-(off * 0.6 % 170)}px)`;
      $('lHills').style.transform = `translateX(${-(off * 0.25 % 130)}px)`;
      $('walkBar').style.width = Math.min(100, prog) + '%';
      spawnT -= dt;
      const r = sceneRect();
      const nearSpawn = (list, gap) => list.some((x) => x.dataset.done !== 'gone' && !x.classList.contains('got') && +x.dataset.x > r.width - gap);
      if (spawnT <= 0 && prog < 92 && nearSpawn(obsts, 90)) spawnT = 0.4;
      if (spawnT <= 0 && prog < 92) {
        spawnT = 1.6 + Math.random() * 1.4;
        const p = document.createElement('div'); p.className = 'pickup'; p.textContent = EMO[Math.floor(Math.random() * EMO.length)];
        p.dataset.x = r.width + 20; p.style.top = (r.height * (0.55 + Math.random() * 0.28)) + 'px';
        p.addEventListener('pointerdown', (e) => {
          e.stopPropagation(); if (p.classList.contains('got')) return;
          p.classList.add('got'); addCoins(3, +p.dataset.x + 10, parseFloat(p.style.top)); gain('fun', 2); buzz(10);
          setTimeout(() => p.remove(), 500);
        });
        scene.appendChild(p); pickups.push(p);
      }
      obstT -= dt;
      if (r.width && obstT <= 0 && prog < 86 && nearSpawn(pickups, 90)) obstT = 0.4;
      if (r.width && obstT <= 0 && prog < 86) {
        obstT = 3.2 + Math.random() * 2;
        const o = document.createElement('div'); o.className = 'obst'; o.innerHTML = OBST[Math.floor(Math.random() * OBST.length)];
        o.dataset.x = r.width + 10; scene.appendChild(o); obsts.push(o);
      }
      if (obsts.length) {
        const pr = puffy.getBoundingClientRect(), frontX = pr.left - r.left + pr.width * (210 / 320), feetY = pr.bottom - r.top - pr.height * (22 / 270);
        for (const o of obsts) {
          if (o.dataset.done === 'gone') continue;
          o.dataset.x = +o.dataset.x - dt * 70; o.style.left = o.dataset.x + 'px'; o.style.top = (feetY - 36) + 'px';
          if (!o.dataset.done && +o.dataset.x + 23 <= frontX) {
            if (airborne()) { o.dataset.done = 'ok'; fx(frontX, feetY - 70, '✨'); gain('fun', 1); }
            else {
              o.dataset.done = 'hit'; o.classList.add('knock'); flash('trip', 520); buzz(30);
              tone(300, 0.2, 'triangle', 0.12, 0.55);
              const lose = Math.min(5, S.coins);
              if (lose) { S.coins -= lose; fx(frontX - 20, feetY - 90, '-' + lose, 'fx amt lose'); render(); save(); }
              toast(t('tripped')(lose), 1400);
            }
          }
          if (+o.dataset.x < -60) { o.dataset.done = 'gone'; o.remove(); }
        }
      }
      for (const p of pickups) {
        if (p.classList.contains('got')) continue;
        p.dataset.x = +p.dataset.x - dt * 70; p.style.left = p.dataset.x + 'px';
        if (+p.dataset.x < -50) p.remove();
      }
      if (prog >= 100) return finish();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame((n) => { last = n; frame(n); });
    function finish() {
      running = false; pickups.forEach((p) => p.remove()); obsts.forEach((o) => o.remove()); walkJump = null;
      puffy.classList.remove('walk');
      S.s.walk = 100; gain('fun', 15); gain('energy', -10); gain('food', -5);
      sfx.yay(); flash('joy', 1500); toast(t('walkDone'));
      const h = headPoint(); addCoins(20, h.x, h.y); taskDone('walk');
      setTimeout(() => { if (mode === 'walk') doneBtn(t('back'), leave); }, 400);
    }
    function leave() {
      running = false; pickups.forEach((p) => p.remove()); obsts.forEach((o) => o.remove()); walkJump = null;
      document.body.classList.remove('walking'); puffy.classList.remove('walk');
      $('walkBar').style.width = '0%'; posPct = 38; goHome();
    }
    doneBtn(t('back'), () => { if (prog > 30) gain('walk', prog * 0.6); leave(); });
  };

  // bath: rub Puffy to make bubbles. Progress counts time spent rubbing (not pointer events, whose rate differs
  // between phones), and the clean stat, the progress bar and the daily task all finish together at 100%
  const BATH_MS = 5000;
  actions.bath = () => {
    setMode('bath'); document.body.classList.add('bathing');
    moveTo(50, () => { puffy.style.bottom = '9%'; });
    const sponge = $('sponge'), startClean = S.s.clean;
    let rubbed = 0, pct = 0, last = null, down = false, lastB = 0, finished = false;
    const showProgress = () => {
      $('bathBar').style.width = pct + '%';
      $('bathHint').textContent = finished ? t('bathDone') : pct ? t('bathProg') + ' ' + pct + '%' : t('bathHint');
    };
    const onDown = (e) => { down = true; last = null; move(e); };
    const onUp = () => { down = false; sponge.style.display = 'none'; };
    function move(e) {
      if (!down || finished) return;
      const r = sceneRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      sponge.style.display = 'block'; sponge.style.left = x + 'px'; sponge.style.top = y + 'px';
      const b = puffyBox();
      if (!(x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)) { last = null; return; }
      const now = Date.now();
      if (now - lastB > 60) {
        lastB = now; const bb = document.createElement('div'); bb.className = 'bubble';
        const sz = 14 + Math.random() * 22; bb.style.width = bb.style.height = sz + 'px';
        bb.style.left = (x - sz / 2 + Math.random() * 30 - 15) + 'px'; bb.style.top = (y - sz / 2 + Math.random() * 20 - 10) + 'px';
        scene.appendChild(bb); setTimeout(() => bb.remove(), 1800);
        if (Math.random() < 0.25) sfx.pop();
      }
      if (!last) { last = { x, y, at: now }; return; }
      if (Math.hypot(x - last.x, y - last.y) < 2) return;
      rubbed += Math.max(0, Math.min(now - last.at, 100)); last = { x, y, at: now }; // a pause counts for 0.1s at most
      const p = Math.min(100, Math.floor(rubbed / BATH_MS * 100));
      if (p === pct) return;
      if (Math.floor(p / 10) > Math.floor(pct / 10)) flash('joy', 600);
      pct = p; S.s.clean = clamp(startClean + (100 - startClean) * pct / 100); render();
      if (pct >= 100) rinse(); else showProgress();
    }
    function rinse() {
      finished = true; onUp(); doneBtn(null); showProgress();
      gain('fun', 5); taskDone('bath');
      const b = puffyBox();
      for (let i = 0; i < 14; i++) setTimeout(() => { fx(b.x + Math.random() * b.w, b.y + Math.random() * b.h * 0.5, '💧'); sfx.splash(); }, i * 80);
      setTimeout(() => {
        flash('jump', 600); flash('joy', 1500); sfx.yay();
        const h = headPoint(); addCoins(20, h.x, h.y); fx(h.x, h.y - 10, '✨');
      }, 1200);
      setTimeout(leave, 3000);
    }
    function leave() {
      scene.removeEventListener('pointerdown', onDown); window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp);
      onUp(); document.body.classList.remove('bathing'); goHome();
    }
    scene.addEventListener('pointerdown', onDown); window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
    showProgress();
    doneBtn(t('bathLeave'), () => {
      if (tasksToday().done.bath) { leave(); return; }
      modal(`<p>${t('bathLeaveQ')}</p>`, [{ label: t('bathLeave'), go: leave }, { label: t('bathStay'), primary: true }]);
    });
  };

  // sleep
  let zzzT = null, sleepIv = null;
  // with a dog house Puffy sleeps inside it: the real Puffy hides and a sleeping head peeks out of the doorway
  const DOORS = { tent: [70, 98, 46], wood: [70, 98, 48], igloo: [70, 98, 42], castle: [70, 98, 48] };
  function houseFit() {
    const el = $('house'), r = el.getBoundingClientRect(), sr = sceneRect();
    const k = Math.min(r.width / 148, r.height / 112);
    return { x0: r.left - sr.left + (r.width - 148 * k) / 2, y0: r.top - sr.top + (r.height - 112 * k), k, sw: sr.width };
  }
  function doorPct() {
    const f = houseFit(), d = DOORS[S.house] || DOORS.wood;
    return f.sw ? ((f.x0 + (d[0] + 4) * f.k) / f.sw) * 100 : 42;
  }
  function showNapHead() {
    hideNapHead();
    const host = $('house').querySelector('svg'), d = DOORS[S.house]; if (!host || !d) return;
    const sv = PuffyArt.build(); PuffyArt.setOutfit(sv, { body: 'none', head: S.outfit.head });
    const root = sv.querySelector('.p-root'); [...root.children].forEach((c) => { if (!c.classList.contains('p-head')) c.remove(); });
    sv.querySelectorAll('.p-eyes, .p-tongue, .p-sad').forEach((x) => x.remove());
    const shut = sv.querySelector('.p-eyes-shut'); if (shut) shut.style.display = 'block';
    sv.removeAttribute('class'); sv.setAttribute('class', 'naphead');
    const sz = d[2];
    sv.setAttribute('viewBox', '168 -8 156 166'); sv.setAttribute('x', d[0] - sz / 2); sv.setAttribute('y', d[1] - sz * 1.06 + 4);
    sv.setAttribute('width', sz); sv.setAttribute('height', sz * 1.06);
    host.appendChild(sv);
  }
  function hideNapHead() { document.querySelectorAll('.naphead').forEach((x) => x.remove()); }
  function napPoint() {
    const d = DOORS[S.house]; if (!puffy.classList.contains('inhouse') || !d) return null;
    const f = houseFit(); return { x: f.x0 + (d[0] + 4) * f.k, y: f.y0 + (d[1] - d[2] + 2) * f.k - 20 };
  }
  actions.sleep = () => {
    if (mode === 'sleep') return wake();
    setMode('sleep');
    const inHouse = hasHouse();
    moveTo(inHouse ? doorPct() : 50, () => {
      puffy.style.bottom = '6%'; document.body.classList.add('night');
      if (inHouse) { puffy.classList.add('inhouse'); showNapHead(); } else puffy.classList.add('sleep');
      S.sleeping = true; save(); render();
      zzzT = setInterval(() => { const h = napPoint() || headPoint(); const z = document.createElement('div'); z.className = 'zzz'; z.textContent = 'z'; z.style.left = h.x + 'px'; z.style.top = (h.y + 10) + 'px'; scene.appendChild(z); setTimeout(() => z.remove(), 2400); }, 900);
      sleepIv = setInterval(() => { gain('energy', 1.5); if (S.s.energy >= 100) wake(); }, 1000);
    });
  };
  function wake() {
    clearInterval(zzzT); clearInterval(sleepIv);
    S.sleeping = false; puffy.classList.remove('sleep', 'inhouse'); hideNapHead(); document.body.classList.remove('night');
    flash('jump', 600); sfx.bark(); save(); goHome();
  }

  // ---------- modal / settings ----------
  function modal(html, buttons) {
    $('card').className = 'card';
    $('card').innerHTML = html + '<div class="row">' + buttons.map((b, i) => `<button data-i="${i}" class="${b.primary ? 'primary' : ''}">${b.label}</button>`).join('') + '</div>';
    $('card').querySelectorAll('button').forEach((el) => el.addEventListener('click', () => { $('modal').classList.remove('on'); buttons[+el.dataset.i].go && buttons[+el.dataset.i].go(); }));
    $('modal').classList.add('on');
  }
  function openRename() {
    modal(`<h2>${t('rename')}</h2><input id="renameIn" class="renamein" maxlength="12" autocomplete="off">`, [
      { label: t('no') },
      { label: t('save'), primary: true, go: () => {
        const v = ($('renameIn') && $('renameIn').value || '').trim();
        if (!v) return;
        S.nick = v; if (PROFILE.rename) PROFILE.rename(v); save(); render(); toast('🐾 ' + v);
      } },
    ]);
    const inp = $('renameIn'); inp.value = pname(); inp.placeholder = t('newName');
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('card').querySelector('button.primary').click(); });
    setTimeout(() => { inp.focus(); inp.select(); }, 50);
  }
  $('langBtn').addEventListener('click', () => { S.lang = S.lang === 'zh' ? 'en' : 'zh'; document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant' : 'en'; buildStats(); buildActions(); render(); save(); if (mode === 'home') goHome(); if ($('chat').classList.contains('on')) renderChat(); updateTaskBadge(); updateClock(); });
  $('soundBtn').addEventListener('click', () => { S.sound = !S.sound; render(); save(); });
  function openDeleteAccount(error) {
    modal(`<h2>${t('delAcct')}</h2><p>${t('delAcctQ')}</p><input id="delPw" class="renamein" type="password" maxlength="60" autocomplete="current-password"><p class="loginmsg" id="delMsg"></p>`, [
      { label: t('no'), primary: true },
      { label: t('delAcctYes'), go: () => {
        const pw = $('delPw').value; if (!pw) return openDeleteAccount();
        modal(`<p>${t('delAcctGo')}</p>`, []);
        PROFILE.deleteAccount(pw, (S.visitLog && S.visitLog.ids) || []).then(
          () => modal(`<p>${t('delAcctDone')}</p>`, [{ label: t('close'), primary: true, go: () => location.reload() }]),
          (e) => openDeleteAccount(e.message));
      } },
    ]);
    $('delMsg').textContent = error || '';
  }
  // GM accounts (Puffy account uid, not an email) get a test-coins button in settings
  const GM_UIDS = ['eGeQqYPdBSZdySElxOpRw2Egsam1'];
  const isGM = () => !!(PROFILE.account && window.PuffyCloud && PuffyCloud.account && GM_UIDS.includes(PuffyCloud.account.uid));
  let longT;
  document.querySelector('.name').addEventListener('click', () => {
    const who = document.createElement('p'); who.textContent = t('player') + pname() + (PROFILE.cloud ? ' ☁️' : '');
    modal(`<h2>${t('settings')}</h2>` + who.outerHTML + (PROFILE.cloud ? `<p style="font-size:13px;color:#9c7d89">${t(PROFILE.unsaved ? 'saveFail' : 'cloudNote')}</p>` : `<p style="font-size:13px;color:#9c7d89">${t('localNote')}</p>`) + `<p class="pnote"><a class="plink" href="privacy.html?lang=${S.lang === 'en' ? 'en' : 'zh'}" target="_blank" rel="noopener">${t('privacy')}</a></p>`, [
      { label: t('switchP'), primary: true, go: () => { save(); PROFILE.flush().finally(() => PROFILE.logout()); } },
      { label: t('reset'), go: () => modal(`<p>${t('resetQ')}</p>`, [{ label: t('no') }, { label: t('yes'), primary: true, go: () => { S = fresh(); S.seen = true; S.lang = PROFILE.lang || S.lang; save(); PROFILE.flush().finally(() => location.reload()); } }]) },
      ...(PROFILE.deleteAccount ? [{ label: t('delAcct'), go: () => openDeleteAccount() }] : []),
      ...(isGM() ? [{ label: '🛠️ GM：+50000 🪙', go: () => { S.coins += 50000; save(); render(); toast('🛠️ GM +50000 🪙'); } }] : []),
      { label: t('close') }]);
  });

  // ---------- outfits / wardrobe ----------
  const BODY = ['none', 'fleece', 'fleececollar', 'navy', 'sweater', 'santa'];
  const HEAD = ['none', 'santahat', 'antlers', 'bow', 'pinkbow'];
  const ALBUM = ['fleece', 'fleececollar', 'navy'];
  // ---------- shop catalogue ----------
  // starter kit: new players get only the Christmas sweater + Santa hat; the other outfits are sold in the shop
  const SHOP_BODY = [{ id: 'fleece', price: 150 }, { id: 'navy', price: 180 }, { id: 'fleececollar', price: 200 }, { id: 'santa', price: 250 }, { id: 'rain', price: 300 }, { id: 'hoodie', price: 300 }, { id: 'sailor', price: 400 }, { id: 'dino', price: 600 }];
  const SHOP_HEAD = [{ id: 'bow', price: 80 }, { id: 'pinkbow', price: 80 }, { id: 'antlers', price: 120 }, { id: 'party', price: 150 }, { id: 'flower', price: 150 }, { id: 'beanie', price: 200 }, { id: 'shades', price: 250 }, { id: 'crown', price: 800 }];
  const TOYS = [
    { id: 'ball', e: '🎾', price: 0, fun: 12 }, { id: 'duck', e: '🦆', price: 120, fun: 14, squeak: true },
    { id: 'dino', e: '🦖', price: 180, fun: 15 }, { id: 'teddy', e: '🧸', price: 250, fun: 16 }, { id: 'frisbee', e: '🥏', price: 300, fun: 18, far: true },
  ];
  const HOUSES = [{ id: 'cushion', price: 0 }, { id: 'tent', price: 600 }, { id: 'wood', price: 1000 }, { id: 'igloo', price: 1200 }, { id: 'castle', price: 2000 }];
  // decorations only come from the daily Christmas present; the home shows 1 wall picture + 1 floor piece
  const DECOR = [
    { id: 'sunset', slot: 'wall', e: '🌅' }, { id: 'mount', slot: 'wall', e: '🌄' }, { id: 'park', slot: 'wall', e: '🏞️' },
    { id: 'city', slot: 'wall', e: '🌃' }, { id: 'galaxy', slot: 'wall', e: '🌌' }, { id: 'rainbow', slot: 'wall', e: '🌈' },
    { id: 'plant', slot: 'floor', e: '🪴' }, { id: 'sofa', slot: 'floor', e: '🛋️' }, { id: 'chair', slot: 'floor', e: '🪑' },
    { id: 'books', slot: 'floor', e: '📚' }, { id: 'snowman', slot: 'floor', e: '⛄' }, { id: 'radio', slot: 'floor', e: '📻' },
  ];
  // wallpapers for the room's wall (the cream dots are free)
  const WALLS = [{ id: 'dots', price: 0 }, { id: 'stripes', price: 120 }, { id: 'candy', price: 150 }, { id: 'hearts', price: 200 }, { id: 'snow', price: 250 }, { id: 'plaid', price: 300 }, { id: 'paws', price: 350 }, { id: 'stars', price: 400 }];
  const FREE = { body: ['none', 'sweater'], head: ['none', 'santahat'], toy: ['ball'], house: ['cushion'], decor: [], wall: ['dots'] };
  const owns = (cat, id) => FREE[cat].includes(id) || S.own.includes(cat + ':' + id);
  // players who started before the starter-kit change keep every outfit that used to be free
  {
    const D = PROFILE.data || {};
    if (!D.kit2 && (D.last || D.s)) {
      for (const id of BODY) if (!FREE.body.includes(id) && !S.own.includes('body:' + id)) S.own.push('body:' + id);
      for (const id of HEAD) if (!FREE.head.includes(id) && !S.own.includes('head:' + id)) S.own.push('head:' + id);
    }
    // players who started with the Santa suit (Dec 18 starter kit) keep it now that it is sold in the shop
    if (!D.kit3 && (D.last || D.s) && !S.own.includes('body:santa')) S.own.push('body:santa');
    S.kit2 = true; S.kit3 = true;
  }
  if (!S.outfit || typeof S.outfit !== 'object') S.outfit = { body: 'none', head: 'santahat' };
  if (!owns('body', S.outfit.body)) S.outfit.body = 'none';
  if (!owns('head', S.outfit.head)) S.outfit.head = 'none';
  if (!HOUSES.some((x) => x.id === S.house) || !owns('house', S.house)) S.house = 'cushion';
  if (!TOYS.some((x) => x.id === S.toy) || !owns('toy', S.toy)) S.toy = 'ball';
  if (!WALLS.some((x) => x.id === S.wall) || !owns('wall', S.wall)) S.wall = 'dots';
  function applyWall() { document.querySelector('.room .wallpaper').className = 'wallpaper wp-' + S.wall; }
  if (!S.decor || typeof S.decor !== 'object') S.decor = { wall: '', floor: '' };
  for (const sl of ['wall', 'floor']) { const d = DECOR.find((x) => x.id === S.decor[sl]); if (!d || d.slot !== sl || !owns('decor', d.id)) S.decor[sl] = ''; }
  for (const k of Object.keys(S.decor)) if (k !== 'wall' && k !== 'floor') delete S.decor[k];
  function applyOutfit() { for (const sv of [pSvg, frameSvg, chatSvg, avSvg]) PuffyArt.setOutfit(sv, S.outfit); }
  function openWardrobe() {
    const card = $('card'); card.className = 'card ward'; card.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = t('wardTitle'); card.appendChild(h);
    const section = (title, list, slot, prefix) => {
      const h3 = document.createElement('h3'); h3.textContent = title; card.appendChild(h3);
      const grid = document.createElement('div'); grid.className = 'wgrid'; card.appendChild(grid);
      for (const id of list) {
        const b = document.createElement('button'); b.className = 'witem' + (S.outfit[slot] === id ? ' on' : '');
        const sv = PuffyArt.build(); sv.removeAttribute('class');
        if (slot === 'head') sv.setAttribute('viewBox', '172 0 150 150'); else sv.setAttribute('viewBox', '40 20 280 250');
        PuffyArt.setOutfit(sv, slot === 'body' ? { body: id, head: 'none' } : { body: 'none', head: id });
        b.appendChild(sv);
        const sp = document.createElement('span'); sp.textContent = t((slot === 'body' ? 'o_' : 'h_') + id); b.appendChild(sp);
        if (ALBUM.includes(id)) { const sm = document.createElement('small'); sm.textContent = '📷 ' + t('fromAlbum'); b.appendChild(sm); }
        b.addEventListener('click', () => {
          if (S.outfit[slot] !== id) taskDone('outfit');
          S.outfit[slot] = id; applyOutfit(); save(); sfx.pop();
          grid.querySelectorAll('.witem').forEach((x) => x.classList.remove('on')); b.classList.add('on');
          flash('joy', 900); flash('jump', 500);
        });
        grid.appendChild(b);
      }
    };
    section(t('wBody'), FREE.body.concat(SHOP_BODY.filter((x) => owns('body', x.id)).map((x) => x.id)), 'body');
    section(t('wHead'), FREE.head.concat(SHOP_HEAD.filter((x) => owns('head', x.id)).map((x) => x.id)), 'head');
    const gs = document.createElement('button'); gs.className = 'wshop'; gs.textContent = t('goShop');
    gs.addEventListener('click', () => { sfx.pop(); openShop(0); }); card.appendChild(gs);
    const row = document.createElement('div'); row.className = 'row';
    const done = document.createElement('button'); done.className = 'primary'; done.textContent = t('done');
    done.addEventListener('click', () => {
      $('modal').classList.remove('on'); card.className = 'card'; sfx.bark();
      if (S.outfit.body !== 'none' || S.outfit.head !== 'none') { happyThought = t('outfitNice'); updateSpeech(); clearTimeout(happyT); happyT = setTimeout(() => { happyThought = null; updateSpeech(); }, 4000); }
    });
    row.appendChild(done); card.appendChild(row);
    $('modal').classList.add('on');
  }
  $('wardBtn').addEventListener('click', () => { if (mode !== 'home') return; sfx.pop(); openWardrobe(); });

  // ---------- dog houses ----------
  function houseSvg(id) {
    // the PUFFY name plate every house wears: x/y = top-left, c = text colour, b = border colour
    const plate = (x, y, c, b) => `<rect x="${x}" y="${y}" width="38" height="13" rx="3" fill="#fff"${b ? ` stroke="${b}" stroke-width="1.5"` : ''}/><text x="${x + 19}" y="${y + 10}" text-anchor="middle" font-size="9" font-weight="900" fill="${c}" font-family="sans-serif">PUFFY</text>`;
    const H = {
      tent: '<path d="M8 98 L70 6 L132 98 Z" fill="#fff3dc" stroke="#e9cfa0" stroke-width="3" stroke-linejoin="round"/>'
        + '<path d="M36 98 L70 6 M104 98 L70 6" stroke="#f2b6c4" stroke-width="7"/>'
        + '<path d="M50 98 L70 46 L90 98 Z" fill="#7a5244"/><path d="M58 98 Q70 84 82 98 Z" fill="#8fc6ff"/>'
        + '<path d="M62 14 L54 0 M78 14 L86 0" stroke="#a8754d" stroke-width="4" stroke-linecap="round"/>'
        + '<path d="M26 70 L114 70" stroke="#e0607e" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>'
        + plate(51, 52, '#e0607e', '#f2b6c4'),
      wood: '<rect x="20" y="44" width="100" height="54" fill="#c98a55"/>'
        + '<path d="M20 62 H120 M20 80 H120" stroke="#a8703f" stroke-width="2"/>'
        + '<path d="M6 52 L70 6 L134 52 Z" fill="#d94a4a" stroke="#a83535" stroke-width="4" stroke-linejoin="round"/>'
        + '<path d="M50 98 V72 Q70 50 90 72 V98 Z" fill="#4e3326"/><path d="M54 98 Q70 86 86 98 Z" fill="#8fc6ff"/>'
        + plate(51, 26, '#d94a4a'),
      igloo: '<path d="M6 98 Q6 16 70 14 Q134 16 134 98 Z" fill="#f4f9ff" stroke="#cfe3f5" stroke-width="3"/>'
        + '<path d="M10 74 H130 M16 52 H124 M32 32 H108 M44 52 V74 M96 52 V74 M70 32 V52 M60 14 V32 M84 74 V98 M28 74 V98 M112 74 V98" stroke="#d6e7f6" stroke-width="2.5" fill="none"/>'
        + '<path d="M44 98 V76 Q70 50 96 76 V98 Z" fill="#e6f1fb" stroke="#cfe3f5" stroke-width="3"/>'
        + '<path d="M54 98 V82 Q70 66 86 82 V98 Z" fill="#4f6d93"/><path d="M58 98 Q70 88 82 98 Z" fill="#e45b5b"/>'
        + plate(51, 36, '#4f6d93', '#cfe3f5'),
      castle: '<rect x="24" y="40" width="92" height="58" fill="#ffc4d8"/>'
        + '<rect x="6" y="30" width="28" height="68" fill="#ffb0c8"/><rect x="106" y="30" width="28" height="68" fill="#ffb0c8"/>'
        + '<path d="M24 40 V32 H34 V40 H46 V32 H58 V40 H70 V32 H82 V40 H94 V32 H106 V40" fill="#ffc4d8"/>'
        + '<path d="M2 32 L20 2 L38 32 Z M102 32 L120 2 L138 32 Z" fill="#e0607e"/>'
        + '<path d="M20 2 V-8 L30 -4 L20 0 M120 2 V-8 L130 -4 L120 0" stroke="#e0607e" stroke-width="2" fill="#ffd34d"/>'
        + '<path d="M52 98 V70 Q70 50 88 70 V98 Z" fill="#8a4a62"/><path d="M56 98 Q70 86 84 98 Z" fill="#8fc6ff"/>'
        + '<path d="M70 58 C62 50 56 56 62 62 L70 68 L78 62 C84 56 78 50 70 58 Z" fill="#ffd34d" transform="translate(70 77) scale(.7) translate(-70 -59)"/>'
        + plate(51, 42, '#e0607e', '#e0607e') + ''
        + '<circle cx="20" cy="56" r="5" fill="#fff"/><circle cx="120" cy="56" r="5" fill="#fff"/>',
      cushion: '<ellipse cx="70" cy="80" rx="62" ry="18" fill="#6aaeee"/><ellipse cx="70" cy="74" rx="56" ry="14" fill="#8fc6ff"/>'
        + plate(51, 79, '#3f7fc4', '#6aaeee'),
    };
    return '<svg viewBox="-4 -10 148 112" preserveAspectRatio="xMidYMax meet">' + (H[id] || '') + '</svg>';
  }
  // with a dog house (left side of the room) Puffy hangs out a bit further right so the house stays visible
  function hasHouse() { return !!S.house && S.house !== 'cushion'; }
  function homePos() { return hasHouse() ? 64 : 50; }
  function applyHouse() {
    const room = document.querySelector('.room'), on = hasHouse();
    room.classList.toggle('hashouse', on);
    $('house').innerHTML = on ? houseSvg(S.house) : '';
    if (mode === 'home') moveTo(homePos());
  }
  $('house').addEventListener('click', () => { if (mode === 'home') { sfx.pop(); actions.sleep(); } else if (mode === 'sleep') toast(t('sleepyHint')); });

  // ---------- items (shared by shop + storage) ----------
  function itemUsing(cat, id) {
    if (cat === 'body' || cat === 'head') return S.outfit[cat] === id;
    if (cat === 'toy') return S.toy === id;
    if (cat === 'decor') return S.decor.wall === id || S.decor.floor === id;
    if (cat === 'wall') return S.wall === id;
    return S.house === id;
  }
  function itemName(cat, id) { return t((cat === 'body' ? 'o_' : cat === 'head' ? 'h_' : cat === 'toy' ? 't_' : cat === 'decor' ? 'x_' : cat === 'wall' ? 'w_' : 'd_') + id); }
  function itemPreview(cat, it) {
    if (cat === 'toy' || cat === 'decor') { const d = document.createElement('div'); d.className = 'temo'; d.textContent = it.e; return d; }
    if (cat === 'house') { const d = document.createElement('div'); d.innerHTML = houseSvg(it.id); return d.firstChild; }
    if (cat === 'wall') { const d = document.createElement('div'); d.className = 'wprev wp-' + it.id; return d; }
    const sv = PuffyArt.build(); sv.removeAttribute('class');
    if (cat === 'head') sv.setAttribute('viewBox', '172 -6 150 150'); else sv.setAttribute('viewBox', '40 20 280 250');
    PuffyArt.setOutfit(sv, cat === 'body' ? { body: it.id, head: 'none' } : { body: 'none', head: it.id });
    return sv;
  }
  function useItem(cat, id) {
    if (cat === 'body' || cat === 'head') { if (S.outfit[cat] !== id) taskDone('outfit'); S.outfit[cat] = id; applyOutfit(); }
    else if (cat === 'toy') S.toy = id;
    else if (cat === 'decor') { const d = DECOR.find((x) => x.id === id); S.decor[d.slot] = id; applyDecor(); }
    else if (cat === 'wall') { S.wall = id; applyWall(); }
    else { S.house = id; applyHouse(); }
    flash('joy', 900); flash('jump', 500); save();
  }

  // ---------- decorations ----------
  const emojiSvg = (e) => '<svg viewBox="0 0 100 100"><text x="50" y="54" font-size="84" text-anchor="middle" dominant-baseline="central">' + e + '</text></svg>';
  function applyDecor() {
    const w = DECOR.find((x) => x.id === S.decor.wall), fl = DECOR.find((x) => x.id === S.decor.floor);
    $('wallArt').innerHTML = w ? emojiSvg(w.e) : ''; $('wallArt').classList.toggle('on', !!w);
    $('decorFloor').innerHTML = fl ? emojiSvg(fl.e) : ''; $('decorFloor').classList.toggle('on', !!fl);
  }
  $('wallArt').addEventListener('click', () => { if (mode === 'home') { sfx.pop(); openShop(5); } });
  $('decorFloor').addEventListener('click', () => { if (mode === 'home') { sfx.pop(); openShop(5); } });

  // ---------- storage (everything the player owns) ----------
  let storeTab = 0;
  function openStorage(tab) {
    if (tab != null) storeTab = tab;
    if (storeTab > 2) storeTab = 0;
    const card = $('card'); card.className = 'card shop store'; card.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = '📦 ' + t('storeTitle'); card.appendChild(h);
    const tabs = document.createElement('div'); tabs.className = 'stabs'; card.appendChild(tabs);
    const info = document.createElement('p'); info.className = 'storeinfo'; card.appendChild(info);
    const grid = document.createElement('div'); grid.className = 'wgrid'; card.appendChild(grid);
    const msg = document.createElement('p'); msg.className = 'shopmsg'; card.appendChild(msg);
    const CATS = [
      { k: 'house', lb: 'sHouses', list: () => HOUSES.filter((x) => owns('house', x.id)) },
      { k: 'decor', lb: 'sDecor', list: () => DECOR.filter((x) => owns('decor', x.id)) },
      { k: 'wall', lb: 'sWalls', list: () => WALLS.filter((x) => owns('wall', x.id)) },
    ];
    function itemBox(cat, it) {
      const on = itemUsing(cat, it.id);
      const box = document.createElement('div'); box.className = 'sitem' + (on ? ' on' : '');
      box.appendChild(itemPreview(cat, it));
      const sp = document.createElement('span'); sp.textContent = itemName(cat, it.id); box.appendChild(sp);
      const b = document.createElement('button'); b.type = 'button';
      if (on && (cat === 'body' || cat === 'head')) {
        b.className = 'off'; b.textContent = t('takeOff');
        b.addEventListener('click', () => { sfx.pop(); S.outfit[cat] = 'none'; applyOutfit(); save(); msg.textContent = ''; draw(); });
      } else if (on && cat === 'decor') {
        b.className = 'off'; b.textContent = t('putAway');
        b.addEventListener('click', () => { sfx.pop(); S.decor[it.slot] = ''; applyDecor(); save(); msg.textContent = ''; draw(); });
      } else if (on) { b.className = 'using'; b.textContent = t('using'); }
      else {
        b.textContent = cat === 'body' || cat === 'head' ? t('wearIt') : cat === 'decor' ? t('place') : t('useIt');
        b.addEventListener('click', () => {
          sfx.pop();
          const old = cat === 'decor' ? S.decor[it.slot] : '';
          useItem(cat, it.id);
          msg.textContent = old ? t('swapped').replace('{x}', itemName('decor', old)) : '';
          draw();
        });
      }
      box.appendChild(b); return box;
    }
    function draw() {
      const C = CATS[storeTab], list = C.list();
      tabs.innerHTML = '';
      CATS.forEach((c, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t(c.lb); if (i === storeTab) b.className = 'on';
        b.addEventListener('click', () => { storeTab = i; msg.textContent = ''; sfx.pop(); draw(); });
        tabs.appendChild(b);
      });
      info.textContent = C.k === 'decor' ? t('decorRule') : t('storeCount').replace('{n}', list.length);
      grid.innerHTML = '';
      if (!list.length) { const e = document.createElement('p'); e.className = 'storeempty'; e.textContent = t(C.k === 'decor' ? 'decorNone' : 'storeNone'); grid.appendChild(e); return; }
      if (C.k === 'decor') {
        for (const sl of ['wall', 'floor']) {
          const sub = list.filter((x) => x.slot === sl); if (!sub.length) continue;
          const h3 = document.createElement('h3'); h3.className = 'gsub'; h3.textContent = t(sl === 'wall' ? 'wallArt' : 'furniture'); grid.appendChild(h3);
          for (const it of sub) grid.appendChild(itemBox('decor', it));
        }
      } else for (const it of list) grid.appendChild(itemBox(C.k, it));
    }
    draw();
    const gs = document.createElement('button'); gs.className = 'wshop'; gs.textContent = t('goShop');
    gs.addEventListener('click', () => { sfx.pop(); openShop(3); }); card.appendChild(gs);
    const row = document.createElement('div'); row.className = 'row';
    const done = document.createElement('button'); done.className = 'primary'; done.textContent = t('close');
    done.addEventListener('click', () => { $('modal').classList.remove('on'); card.className = 'card'; render(); });
    row.appendChild(done); card.appendChild(row);
    $('modal').classList.add('on');
  }

  // ---------- shop ----------
  let shopTab = 0;
  function openShop(tab) {
    if (tab != null) shopTab = tab;
    const card = $('card'); card.className = 'card shop'; card.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = '🛍️ ' + t('shopTitle'); card.appendChild(h);
    const bal = document.createElement('p'); bal.className = 'shopbal'; card.appendChild(bal);
    const tabs = document.createElement('div'); tabs.className = 'stabs'; card.appendChild(tabs);
    const grid = document.createElement('div'); grid.className = 'wgrid'; card.appendChild(grid);
    const msg = document.createElement('p'); msg.className = 'shopmsg'; card.appendChild(msg);
    const CATS = [
      { k: 'body', lb: 'sClothes', list: SHOP_BODY }, { k: 'head', lb: 'sHats', list: SHOP_HEAD },
      { k: 'toy', lb: 'sToys', list: TOYS }, { k: 'house', lb: 'sHouses', list: HOUSES.filter((x) => x.id !== 'cushion') }, { k: 'wall', lb: 'sWalls', list: WALLS },
      { k: 'decor', lb: 'sDecor', list: DECOR.filter((x) => owns('decor', x.id)) },
    ];
    let confirmId = null;
    const using = itemUsing, nameOf = itemName, preview = itemPreview, use = useItem;
    function draw() {
      const C = CATS[shopTab];
      bal.textContent = '🪙 ' + S.coins;
      tabs.innerHTML = '';
      CATS.forEach((c, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t(c.lb); if (i === shopTab) b.className = 'on';
        b.addEventListener('click', () => { shopTab = i; confirmId = null; msg.textContent = ''; sfx.pop(); draw(); });
        tabs.appendChild(b);
      });
      grid.innerHTML = '';
      if (C.k === 'decor') {
        const ip = document.createElement('p'); ip.className = 'storeinfo'; ip.style.gridColumn = '1 / -1'; ip.textContent = t(C.list.length ? 'decorRule' : 'decorNone'); grid.appendChild(ip);
      }
      for (const it of C.list) {
        const have = owns(C.k, it.id), on = have && using(C.k, it.id);
        const box = document.createElement('div'); box.className = 'sitem' + (on ? ' on' : '');
        box.appendChild(preview(C.k, it));
        const sp = document.createElement('span'); sp.textContent = nameOf(C.k, it.id); box.appendChild(sp);
        const b = document.createElement('button'); b.type = 'button';
        if (on && C.k === 'decor') { b.className = 'off'; b.textContent = t('putAway'); b.addEventListener('click', () => { sfx.pop(); S.decor[it.slot] = ''; applyDecor(); save(); msg.textContent = ''; draw(); }); }
        else if (on) { b.className = 'using'; b.textContent = t('using'); }
        else if (have) {
          b.textContent = C.k === 'body' || C.k === 'head' ? t('wearIt') : C.k === 'decor' ? t('place') : t('useIt');
          b.addEventListener('click', () => {
            sfx.pop(); const old = C.k === 'decor' ? S.decor[it.slot] : '';
            use(C.k, it.id); msg.textContent = old ? t('swapped').replace('{x}', nameOf('decor', old)) : ''; draw();
          });
        }
        else if (confirmId === it.id) {
          b.className = 'confirm'; b.textContent = t('buyQ');
          b.addEventListener('click', () => {
            if (S.coins < it.price) { msg.textContent = t('need').replace('{n}', it.price - S.coins); confirmId = null; draw(); return; }
            S.coins -= it.price; S.own.push(C.k + ':' + it.id); confirmId = null;
            sfx.yay(); buzz(20); use(C.k, it.id); render();
            msg.textContent = '🎉 ' + t('bought') + ' ' + nameOf(C.k, it.id); draw();
          });
        } else {
          b.className = 'buy' + (S.coins < it.price ? ' poor' : ''); b.textContent = '🪙 ' + it.price;
          b.addEventListener('click', () => {
            sfx.pop();
            if (S.coins < it.price) { msg.textContent = t('need').replace('{n}', it.price - S.coins); confirmId = null; draw(); return; }
            confirmId = it.id; msg.textContent = ''; draw();
          });
        }
        box.appendChild(b); grid.appendChild(box);
      }
    }
    draw();
    const row = document.createElement('div'); row.className = 'row';
    const done = document.createElement('button'); done.className = 'primary'; done.textContent = t('close');
    done.addEventListener('click', () => { $('modal').classList.remove('on'); card.className = 'card'; render(); });
    row.appendChild(done); card.appendChild(row);
    $('modal').classList.add('on');
  }
  $('shopBtn').addEventListener('click', () => { if (mode !== 'home') return; sfx.pop(); openShop(); });
  $('coinPill').addEventListener('click', () => { if (mode !== 'home') return; sfx.pop(); openShop(); });

  // ---------- talk with Puffy ----------
  let sampleP = null;
  const getSample = () => {
    if (!sampleP) {
      sampleP = (window.claude && window.claude.use)
        ? Promise.race([window.claude.use('sample').catch(() => null), new Promise((r) => setTimeout(() => r(null), 6000))])
        : Promise.resolve(null);
    }
    return sampleP;
  };
  setTimeout(getSample, 50);
  let aiOff = false, chatBusy = false;
  const OUTFIT_DESC = () => {
    const b = S.outfit.body, h = S.outfit.head; const parts = [];
    if (b !== 'none') parts.push(t('o_' + b)); if (h !== 'none') parts.push(t('h_' + h));
    return parts.length ? parts.join(' + ') : (S.lang === 'zh' ? '沒穿衣服' : 'nothing special');
  };
  function feelings() {
    const zh = S.lang === 'zh', f = [];
    const d = { food: zh ? ['很餓', '有點餓', '吃得飽飽'] : ['very hungry', 'a bit hungry', 'full'],
      fun: zh ? ['很無聊、想玩', '想玩一下', '很開心'] : ['bored, wants to play', 'could play', 'very happy'],
      walk: zh ? ['超想出門散步', '想散步', '剛運動完很滿足'] : ['desperate for a walk', 'would like a walk', 'well exercised'],
      clean: zh ? ['身體癢癢髒髒的', '有點想洗澡', '香噴噴'] : ['itchy and dirty', 'could use a bath', 'fresh and clean'],
      energy: zh ? ['好睏', '有點累', '精神很好'] : ['very sleepy', 'a little tired', 'full of energy'] };
    for (const st of STATS) { const v = S.s[st.k]; f.push(d[st.k][v < 30 ? 0 : v < 60 ? 1 : 2]); }
    return f.join(zh ? '、' : ', ');
  }
  let lastScripted = '';
  function scripted(q) {
    let low = null; for (const st of STATS) if (S.s[st.k] < 40 && (!low || S.s[st.k] < S.s[low.k])) low = st;
    const h = new Date().getHours();
    const T = tasksToday();
    const ctx = {
      lang: S.lang, name: pname(), s: S.s, coins: S.coins, lowKey: low && low.k, prev: lastScripted,
      outfit: (S.outfit.body !== 'none' || S.outfit.head !== 'none') ? OUTFIT_DESC() : '',
      tasksLeft: TASKS.filter((x) => !T.done[x.k]).map((x) => x.k),
      tod: h < 6 ? '深夜' : h < 11 ? '早上' : h < 14 ? '中午' : h < 18 ? '下午' : '晚上',
      todEn: h < 6 ? 'late night' : h < 11 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : 'evening',
    };
    const r = PuffyTalk.reply(q, ctx); lastScripted = r.text;
    if (r.act === 'jump' || r.act === 'sit') setTimeout(() => flash('jump', 600), 300);
    if (r.act === 'tilt') setTimeout(() => flash('tilt', 1200), 300);
    if (r.act === 'bark') setTimeout(() => { sfx.bark(); setTimeout(sfx.bark, 400); }, 300);
    return r.text;
  }
  function addMsg(who, text) {
    const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; $('msgs').appendChild(d);
    $('msgs').scrollTop = $('msgs').scrollHeight; return d;
  }
  function renderChat() {
    $('msgs').innerHTML = ''; addMsg('pf', t('chatHello'));
    for (const m of S.chat) addMsg(m.r === 'u' ? 'me' : 'pf', m.t);
    $('chips').innerHTML = '';
    for (const c of t('chips')) { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => sendChat(c)); $('chips').appendChild(b); }
    $('chatInput').placeholder = t('chatPh'); $('chatSub').textContent = t('chatSub');
  }
  function openChat() { if (mode !== 'home') return; renderChat(); $('chat').classList.add('on'); updateSpeech(); sfx.pop(); }
  function closeChat() { $('chat').classList.remove('on'); $('chatInput').blur(); updateSpeech(); }
  // owner's test code: grants 5000 coins once per player. Only its SHA-256 is stored here.
  const TEST_HASH = '46c7ff2b0be48959cf4c4aeaff840e5f73233112e02b89d2f5bbb975bb015039';
  const DECOR_HASH = '087595e64c084bc5eac356c0cb0a8f32f1774170ed8954948defca3fa7afaada';
  async function isTestCode(text, hash = TEST_HASH) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim().toLowerCase()));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('') === hash;
    } catch (e) { return false; }
  }
  async function sendChat(text) {
    text = (text || '').trim(); if (!text || chatBusy) return;
    chatBusy = true; $('chatInput').value = '';
    if (text.length >= 12 && text.length <= 40 && /^puffy-test-/i.test(text) && await isTestCode(text)) {
      if (S.testGift) addMsg('pf', t('testUsed'));
      else { S.testGift = true; addMsg('pf', t('testGot')); const h = headPoint(); addCoins(5000, h.x, h.y); flash('jump', 600); sfx.yay(); }
      save(); chatBusy = false; return;
    }
    if (text.length >= 12 && text.length <= 40 && /^puffy-decor-/i.test(text) && await isTestCode(text, DECOR_HASH)) {
      const missing = DECOR.filter((d) => !owns('decor', d.id));
      if (!missing.length) addMsg('pf', t('decorTestUsed'));
      else { for (const d of missing) S.own.push('decor:' + d.id); addMsg('pf', t('decorTestGot').replace('{n}', missing.length)); flash('jump', 600); sfx.yay(); }
      save(); chatBusy = false; return;
    }
    addMsg('me', text); S.chat.push({ r: 'u', t: text });
    const bubble = addMsg('pf typing', t('typing'));
    let reply = null;
    const sample = aiOff ? null : await getSample();
    if (sample) {
      const zh = S.lang === 'zh', h = new Date().getHours();
      const tod = zh ? (h < 6 ? '深夜' : h < 11 ? '早上' : h < 14 ? '中午' : h < 18 ? '下午' : '晚上') : (h < 6 ? 'late night' : h < 11 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : 'evening');
      const hist = S.chat.slice(-12).map((m) => (m.r === 'u' ? (zh ? '主人：' : 'Owner: ') : 'Puffy: ') + m.t).join('\n');
      const prompt = zh
        ? `你是 Puffy，一隻灰色、泰迪熊造型的玩具貴賓犬（女生），在一個療癒的養狗小遊戲裡和主人聊天。\n說話方式：第一人稱、像狗狗一樣可愛、真誠又黏人；一次 1 到 3 句、60 字以內；可以偶爾加「汪！」或一個 emoji；用繁體中文（台灣用語）。\n請依照你現在的真實狀態回答，讓主人知道你在想什麼、需要什麼：${feelings()}。\n現在是${tod}，聖誕節快到了，家裡有亮晶晶的聖誕樹、禮物和襪子，窗外在下雪。你身上穿著：${OUTFIT_DESC()}。你的狗窩是${t('d_' + S.house)}，現在最愛的玩具是${t('t_' + S.toy)}。主人有 ${S.coins} 枚遊戲金幣，可以在商店幫你買衣服、玩具和狗屋。你喜歡粉紅色玩具、散步聞花、被摸頭。\n一直扮演 Puffy。如果主人問到真實的健康或醫療問題，溫柔地說要請獸醫看看。只輸出 Puffy 要說的話，不要加名字或引號。\n\n對話紀錄：\n${hist}\nPuffy:`
        : `You are Puffy, a grey teddy-bear-cut toy poodle (a girl), chatting with her owner in a cozy pet-care game.\nVoice: first person, cute, sincere and affectionate like a dog; 1-3 short sentences (under 40 words); sometimes add "Woof!" or one emoji; reply in English.\nAnswer from how you really feel right now, so your owner knows what you're thinking and what you need: ${feelings()}.\nIt's ${tod}, Christmas is coming, the home has a sparkly tree, presents and a stocking, and it's snowing outside. You're wearing: ${OUTFIT_DESC()}. Your bed is the ${t('d_' + S.house)} and your current favourite toy is the ${t('t_' + S.toy)}. Your owner has ${S.coins} game coins to spend in the shop on clothes, toys and dog houses for you. You love your pink toy, sniffing flowers on walks and head pats.\nStay in character as Puffy. If asked about a real health or medical issue, gently say a vet should check. Output only Puffy's words, no name label or quotes.\n\nConversation:\n${hist}\nPuffy:`;
      try {
        const res = await sample(prompt, { modelTier: 'quick', cache: false, onText: ({ text }) => { if (text && text !== 'Thinking...') { bubble.classList.remove('typing'); bubble.textContent = text; $('msgs').scrollTop = $('msgs').scrollHeight; } } });
        reply = (res && res.text || '').trim().replace(/^Puffy[:：]\s*/, '');
      } catch (e) { if (e && e.code === 'not_granted') aiOff = true; reply = null; }
    }
    if (!reply) reply = scripted(text);
    bubble.classList.remove('typing'); bubble.textContent = reply;
    S.chat.push({ r: 'p', t: reply }); S.chat = S.chat.slice(-30); save();
    flash('joy', 1000); if (Math.random() < 0.5) sfx.bark(); gain('fun', 1);
    $('msgs').scrollTop = $('msgs').scrollHeight; chatBusy = false;
  }
  $('chatBtn').addEventListener('click', openChat);
  $('chatClose').addEventListener('click', closeChat);
  $('chatForm').addEventListener('submit', (e) => { e.preventDefault(); sendChat($('chatInput').value); });

  // ---------- Christmas decorations ----------
  (function decorate() {
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
    const cols = ['#ff5a5a', '#ffd34d', '#5ad17a', '#5aa9ff', '#ff8fd0'];
    // garland
    const gs = mk('svg', { viewBox: '0 0 360 42', preserveAspectRatio: 'xMidYMin slice' }); $('garland').appendChild(gs);
    mk('path', { d: 'M-10 6 Q45 34 100 8 Q155 34 210 8 Q265 34 320 8 Q345 22 370 10', stroke: '#2f8a4f', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, gs);
    mk('path', { d: 'M-10 6 Q45 34 100 8 Q155 34 210 8 Q265 34 320 8 Q345 22 370 10', stroke: '#3fa862', 'stroke-width': 3, 'stroke-dasharray': '3 6', fill: 'none' }, gs);
    for (let i = 0; i < 12; i++) {
      const x = 10 + i * 30, y = 10 + 13 * Math.sin(((x + 10) / 110) * Math.PI) ** 2 + 6;
      const c = mk('circle', { cx: x, cy: y, r: 4.5, fill: cols[i % cols.length], class: 'bulb' }, gs); c.style.animationDelay = (i % 3) * 0.5 + 's';
    }
    // tree
    const ts = mk('svg', { viewBox: '0 0 100 128' }); $('tree').appendChild(ts);
    mk('rect', { x: 43, y: 104, width: 14, height: 18, rx: 2, fill: '#8a5a3b' }, ts);
    for (const [y, w] of [[104, 46], [78, 38], [52, 28]]) mk('path', { d: `M${50 - w} ${y} Q50 ${y - 6} ${50 + w} ${y} L50 ${y - 44} Z`, fill: '#2f8a4f', stroke: '#256f3f', 'stroke-width': 2, 'stroke-linejoin': 'round' }, ts);
    mk('path', { d: 'M22 92 Q50 100 80 86 M28 66 Q50 74 74 60 M36 42 Q50 46 64 38', stroke: '#ffd34d', 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '1 4', 'stroke-linecap': 'round' }, ts);
    [[30, 96], [52, 92], [72, 98], [38, 72], [62, 70], [46, 50], [58, 30], [24, 100], [80, 100], [44, 84], [68, 80]].forEach(([x, y], i) => {
      const c = mk('circle', { cx: x, cy: y, r: 3.6, fill: cols[i % cols.length], class: 'bulb' }, ts); c.style.animationDelay = (i % 4) * 0.4 + 's';
    });
    mk('path', { d: 'M50 0 L54 9 L64 10 L56 16 L59 26 L50 20 L41 26 L44 16 L36 10 L46 9 Z', fill: '#ffd34d', stroke: '#e6b400', 'stroke-width': 1.5, class: 'bulb' }, ts);
    // snow + sill
    const sn = $('snow');
    for (let i = 0; i < 18; i++) {
      const f = document.createElement('i'); const sz = 3 + Math.random() * 4;
      f.style.left = Math.random() * 100 + '%'; f.style.width = f.style.height = sz + 'px';
      f.style.animationDuration = 4 + Math.random() * 4 + 's'; f.style.animationDelay = -Math.random() * 8 + 's'; sn.appendChild(f);
    }
    const sill = document.createElement('div'); sill.className = 'sill'; document.querySelector('.room .window').appendChild(sill);
    // cozy garden touches: view outside the window, a flower box, flower bushes
    const flower = (g, x, y, r, col, mid = '#ffd65a') => { for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; mk('circle', { cx: x + Math.cos(a) * r * 0.62, cy: y + Math.sin(a) * r * 0.62, r: r * 0.5, fill: col }, g); } mk('circle', { cx: x, cy: y, r: r * 0.34, fill: mid }, g); };
    const leaf = (g, x, y, rx, ry, rot, col = '#6cbf6a') => mk('ellipse', { cx: x, cy: y, rx, ry, fill: col, transform: `rotate(${rot} ${x} ${y})` }, g);
    const win = document.querySelector('.room .window');
    const view = document.createElement('div'); view.className = 'view'; win.insertBefore(view, win.firstChild);
    const vs = mk('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'xMidYMid slice' }); view.appendChild(vs);
    const dg = mk('defs', {}, vs), lg = mk('linearGradient', { id: 'skyG', x1: 0, y1: 0, x2: 0, y2: 1 }, dg);
    mk('stop', { offset: 0, 'stop-color': '#8ec9f2' }, lg); mk('stop', { offset: 1, 'stop-color': '#e3f4ff' }, lg);
    mk('rect', { width: 100, height: 100, fill: 'url(#skyG)' }, vs);
    mk('circle', { cx: 78, cy: 22, r: 9, fill: '#fff6c9', opacity: .9 }, vs);
    mk('path', { d: 'M8 30 q6 -6 12 0 q5 -5 10 0 z M52 18 q5 -5 10 0 q4 -4 8 0 z', fill: '#fff', opacity: .9 }, vs);
    mk('path', { d: 'M-5 70 L18 40 L32 58 L48 34 L68 60 L84 44 L105 68 V100 H-5 Z', fill: '#c9dff2' }, vs);
    mk('path', { d: 'M18 40 L13 47 L18 45 L23 47 Z M48 34 L42 42 L48 40 L54 42 Z M84 44 L79 50 L84 48 L89 50 Z', fill: '#fff' }, vs);
    mk('path', { d: 'M-5 78 Q25 62 55 76 T105 72 V100 H-5 Z', fill: '#f4faff' }, vs);
    for (const [x, y, h] of [[22, 74, 16], [30, 77, 11], [76, 72, 14]]) { mk('path', { d: `M${x} ${y - h} L${x - h * 0.42} ${y} H${x + h * 0.42} Z`, fill: '#5aa56a' }, vs); mk('path', { d: `M${x} ${y - h} L${x - h * 0.2} ${y - h * 0.55} H${x + h * 0.2} Z`, fill: '#fff' }, vs); }
    const pl = document.createElement('div'); pl.className = 'planter'; win.appendChild(pl);
    const ps = mk('svg', { viewBox: '0 0 120 40', preserveAspectRatio: 'none' }); pl.appendChild(ps);
    [[10, 20, 9, 22, -30], [26, 16, 10, 22, 20], [44, 18, 9, 22, -10], [62, 15, 10, 22, 25], [80, 18, 9, 22, -20], [98, 16, 10, 22, 30], [112, 20, 8, 22, -15]].forEach(([x, y, rx, ry, r]) => leaf(ps, x, y + 6, rx * 0.6, ry * 0.35, r));
    [[14, 14, '#ff8fb1'], [32, 10, '#fff'], [50, 13, '#ffb3c8'], [68, 9, '#f58aa8'], [86, 13, '#fff'], [104, 11, '#ff9fbe']].forEach(([x, y, c]) => flower(ps, x, y, 9, c));
    mk('rect', { x: 2, y: 22, width: 116, height: 16, rx: 5, fill: '#c98a5e' }, ps); mk('rect', { x: 2, y: 22, width: 116, height: 5, rx: 2.5, fill: '#e0a77a' }, ps);
    for (const [id, flipX] of [['bushL', false], ['bushR', true]]) {
      const bs = mk('svg', { viewBox: '0 0 100 60', preserveAspectRatio: 'xMidYMax meet' }); $(id).appendChild(bs);
      const g = mk('g', flipX ? { transform: 'translate(100 0) scale(-1 1)' } : {}, bs);
      [[10, 46, 26], [38, 40, 24], [64, 48, 20], [24, 30, 16]].forEach(([x, y, r], i) => mk('circle', { cx: x, cy: y, r, fill: i % 2 ? '#7cc96f' : '#64b35e' }, g));
      [[14, 30, '#ff8fb1'], [36, 22, '#fff'], [52, 36, '#ffb3c8'], [26, 44, '#fff'], [66, 40, '#f58aa8'], [6, 40, '#ffd1df']].forEach(([x, y, c]) => flower(g, x, y, 9, c));
    }
  })();
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  // ---------- daily tasks ----------
  const TASKS = [
    { k: 'bath', e: '🛁', r: 50 }, { k: 'outfit', e: '👗', r: 30 }, { k: 'butt', e: '🍑', r: 30, n: 5 },
    { k: 'walk', e: '🦮', r: 50 }, { k: 'feed', e: '🍖', r: 20 },
  ];
  const BONUS = 100;
  function tasksToday() {
    if (!S.tasks || S.tasks.day !== today()) S.tasks = { day: today(), done: {}, butt: 0, bonus: false };
    return S.tasks;
  }
  function taskDone(k) {
    const T = tasksToday(); if (T.done[k]) return;
    const task = TASKS.find((x) => x.k === k); if (!task) return;
    T.done[k] = true;
    setTimeout(() => {
      toast('✅ ' + t('taskDoneT') + t('tk_' + k) + ' +' + task.r + '🪙', 2600);
      const h = headPoint(); addCoins(task.r, h.x, h.y - 10);
      if (!T.bonus && TASKS.every((x) => T.done[x.k])) {
        T.bonus = true;
        setTimeout(() => { sfx.yay(); toast('🎉 ' + t('allDoneT') + ' +' + BONUS + '🪙', 3000); const hp = headPoint(); addCoins(BONUS, hp.x, hp.y); flash('jump', 600); }, 2800);
      }
      updateTaskBadge(); save();
    }, 900);
    updateTaskBadge(); save();
  }
  let buttT = 0;
  function buttScratch() {
    const T = tasksToday(), now = Date.now();
    if (now - buttT < 350) return; buttT = now;
    flash('jump', 400);
    const say = t('buttSay'); happyThought = say[Math.floor(Math.random() * say.length)]; updateSpeech();
    clearTimeout(happyT); happyT = setTimeout(() => { happyThought = null; updateSpeech(); }, 1800);
    if (T.done.butt) return;
    T.butt = (T.butt || 0) + 1;
    if (T.butt >= 5) taskDone('butt'); else { save(); updateTaskBadge(); }
  }
  function updateTaskBadge() {
    const T = tasksToday(), n = TASKS.filter((x) => T.done[x.k]).length;
    $('taskLb').textContent = t('tasks') + ' ' + n + '/' + TASKS.length;
    $('taskBtn').classList.toggle('alldone', n === TASKS.length);
  }
  function openTasks() {
    const T = tasksToday(), card = $('card'); card.className = 'card tasks'; card.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = '📋 ' + t('taskTitle'); card.appendChild(h);
    const sub = document.createElement('p'); sub.className = 'tsub'; sub.textContent = t('taskReset'); card.appendChild(sub);
    for (const task of TASKS) {
      const done = !!T.done[task.k], row = document.createElement('div'); row.className = 'trow' + (done ? ' done' : '');
      const e = document.createElement('span'); e.className = 'te'; e.textContent = done ? '✅' : task.e; row.appendChild(e);
      const tx = document.createElement('div'); tx.className = 'tt';
      const b = document.createElement('b'); b.textContent = t('tk_' + task.k); tx.appendChild(b);
      const sm = document.createElement('small'); sm.textContent = task.n && !done ? t('tkh_' + task.k) + ' (' + Math.min(T.butt || 0, task.n) + '/' + task.n + ')' : t('tkh_' + task.k); tx.appendChild(sm);
      row.appendChild(tx);
      const r = document.createElement('span'); r.className = 'tr'; r.textContent = '+' + task.r + '🪙'; row.appendChild(r);
      card.appendChild(row);
    }
    const all = TASKS.every((x) => T.done[x.k]);
    const bonus = document.createElement('div'); bonus.className = 'trow bonus' + (T.bonus ? ' done' : '');
    const be = document.createElement('span'); be.className = 'te'; be.textContent = T.bonus ? '✅' : '🎁'; bonus.appendChild(be);
    const bt = document.createElement('div'); bt.className = 'tt'; const bb = document.createElement('b'); bb.textContent = t('allDone'); bt.appendChild(bb); bonus.appendChild(bt);
    const br = document.createElement('span'); br.className = 'tr'; br.textContent = '+' + BONUS + '🪙'; bonus.appendChild(br);
    card.appendChild(bonus);
    const row = document.createElement('div'); row.className = 'row';
    const ok = document.createElement('button'); ok.className = 'primary'; ok.textContent = t('close');
    ok.addEventListener('click', () => { $('modal').classList.remove('on'); card.className = 'card'; });
    row.appendChild(ok); card.appendChild(row);
    $('modal').classList.add('on');
  }
  $('taskBtn').addEventListener('click', () => { if (mode !== 'home') return; sfx.pop(); openTasks(); });

  // ---------- clock & sky ----------
  function updateClock() {
    const d = new Date(), h = d.getHours();
    drawClock(d);
    function drawClock(d) {
      const ck = $('clock'), NS = 'http://www.w3.org/2000/svg';
      if (!ck.querySelector('svg')) {
        ck.textContent = '';
        const mk = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
        const sv = mk('svg', { viewBox: '0 0 100 100' }, ck);
        mk('circle', { cx: 50, cy: 50, r: 47, fill: '#c98b55', stroke: '#a46f45', 'stroke-width': 3 }, sv);
        mk('circle', { cx: 50, cy: 50, r: 39, fill: '#fffaf0', stroke: '#e9c896', 'stroke-width': 2 }, sv);
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6, big = i % 3 === 0, r1 = big ? 29 : 32;
          mk('line', { x1: 50 + Math.sin(a) * r1, y1: 50 - Math.cos(a) * r1, x2: 50 + Math.sin(a) * 35, y2: 50 - Math.cos(a) * 35, stroke: big ? '#7a5440' : '#c9a27c', 'stroke-width': big ? 3.5 : 2, 'stroke-linecap': 'round' }, sv);
        }
        mk('line', { class: 'hh', x1: 50, y1: 53, x2: 50, y2: 30, stroke: '#6b4a3a', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, sv);
        mk('line', { class: 'mh', x1: 50, y1: 55, x2: 50, y2: 20, stroke: '#e0607e', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, sv);
        mk('circle', { cx: 50, cy: 50, r: 4.5, fill: '#6b4a3a' }, sv);
        mk('path', { d: 'M50 5 Q38 -4 30 4 Q40 6 50 5 Z', fill: '#3f9a5f' }, sv);
        mk('path', { d: 'M50 5 Q62 -4 70 4 Q60 6 50 5 Z', fill: '#3f9a5f' }, sv);
        for (const [x, y] of [[46, 3], [54, 3], [50, -1]]) mk('circle', { cx: x, cy: y, r: 3.2, fill: '#e04848' }, sv);
        const dg = document.createElement('div'); dg.className = 'dig'; ck.appendChild(dg);
      }
      const h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
      ck.querySelector('.hh').setAttribute('transform', `rotate(${(h % 12) * 30 + m * 0.5} 50 50)`);
      ck.querySelector('.mh').setAttribute('transform', `rotate(${m * 6 + s * 0.1} 50 50)`);
      const txt = d.toLocaleTimeString(S.lang === 'zh' ? 'zh-TW' : 'en-US', { hour: 'numeric', minute: '2-digit' });
      ck.querySelector('.dig').textContent = txt; ck.setAttribute('aria-label', txt);
    }
    const sky = h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
    document.body.dataset.sky = sky;
    if (S.tasks && S.tasks.day !== today()) { tasksToday(); updateTaskBadge(); }
  }
  updateClock(); setInterval(updateClock, 15000);
  // wall clock sits level with the middle of the window; a wall picture (if any) hangs beside Puffy's portrait,
  // same size and top edge, just to its left
  function placeClock() {
    const ck = $('clock'), win = document.querySelector('.room .window'), art = $('wallArt'), fr = document.querySelector('#scene .room .frame');
    if (!win || !win.offsetHeight || !ck.offsetHeight) return;
    const top = Math.round(win.offsetTop + win.offsetHeight / 2 - ck.offsetHeight / 2);
    ck.style.top = top + 'px';
    if (art && fr && fr.offsetWidth) {
      art.style.width = fr.offsetWidth + 'px'; art.style.height = fr.offsetHeight + 'px';
      art.style.top = fr.offsetTop + 'px';
      art.style.left = Math.round(fr.offsetLeft - fr.offsetWidth - fr.offsetWidth * 0.18) + 'px';
    }
  }
  placeClock(); requestAnimationFrame(placeClock); setTimeout(placeClock, 400);
  window.addEventListener('resize', placeClock);
  if (window.ResizeObserver) new ResizeObserver(placeClock).observe($('scene'));

  const GIFT_DECOR_CHANCE = 0.5; // 50% coins, 50% a decoration (coins only once every decoration is owned)
  function updateGifts() { const ready = S.giftDay !== today(); $('gifts').classList.toggle('ready', ready); $('gifts').classList.toggle('opened', !ready); }
  $('gifts').addEventListener('click', () => {
    if (mode !== 'home') return;
    if (S.giftDay === today()) { toast(t('giftDone')); return; }
    S.giftDay = today(); updateGifts();
    const r = $('gifts').getBoundingClientRect(), sr = sceneRect();
    for (let i = 0; i < 8; i++) setTimeout(() => fx(r.left - sr.left + Math.random() * r.width, r.top - sr.top, ['✨', '🎉', '⭐'][i % 3]), i * 90);
    sfx.yay(); gain('fun', 15); gain('food', 5);
    const left = DECOR.filter((d) => !owns('decor', d.id));
    if (left.length && Math.random() < GIFT_DECOR_CHANCE) {
      const d = left[Math.floor(Math.random() * left.length)];
      S.own.push('decor:' + d.id);
      const placed = !S.decor[d.slot]; if (placed) { S.decor[d.slot] = d.id; applyDecor(); }
      save();
      toast(t('giftDecor').replace('{x}', d.e + ' ' + itemName('decor', d.id)) + ' ' + t(placed ? 'giftPlaced' : 'giftStored'), 3800);
      moveTo(62, () => { flash('joy', 1500); flash('jump', 600); sfx.bark(); });
    } else {
      const n = 10 * (1 + Math.floor(Math.random() * 10)); // 10, 20 ... 100
      save(); toast(t('giftCoins').replace('{n}', n), 3000);
      moveTo(62, () => { flash('joy', 1500); flash('jump', 600); sfx.bark(); const h = headPoint(); addCoins(n, h.x, h.y); });
    }
  });
  $('musicBtn').addEventListener('click', () => {
    S.music = !S.music; save(); render();
    if (S.music) Music.start(); else Music.stop();
    toast(t(S.music ? 'musicOn' : 'musicOff'), 1200);
  });

  // ---------- loop ----------
  setInterval(() => { const now = Date.now(); applyTime(now - S.last); save(); render(); }, 10000);
  document.addEventListener('visibilitychange', () => { try { if (ac) document.hidden ? ac.suspend() : ac.resume(); } catch (e) {} if (document.hidden) { save(); PROFILE.flush(); } else { applyTime(Date.now() - S.last); save(); render(); } });
  window.addEventListener('resize', placeSpeech);
  // idle life: little random behaviours at home
  setInterval(() => {
    if (mode !== 'home' || petting) return;
    const r = Math.random();
    if (r < 0.35) moveTo(hasHouse() ? 56 + Math.random() * 18 : 24 + Math.random() * 52, placeSpeech);
    else if (r < 0.55) flash('tilt', 1200);
    else if (r < 0.65) { flash('jump', 500); }
    else if (r < 0.85) showHappyThought();
  }, 6000);

  if (!S.outfit) S.outfit = { body: 'none', head: 'santahat' };
  if (!Array.isArray(S.chat)) S.chat = [];
  applyOutfit(); applyHouse(); applyWall(); applyDecor(); updateGifts(); tasksToday(); updateTaskBadge();
  buildStats(); buildActions();
  document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant' : 'en';
  if (S.sleeping) { S.sleeping = false; actions.sleep(); }
  render();
  if (!S.seen) {
    modal(`<div style="font-size:44px">🐩</div><h2>${t('welcomeTitle')}</h2><p>${t('welcome')}</p>`, [{ label: t('start'), primary: true, go: () => { S.seen = true; save(); sfx.bark(); } }]);
  } else if (awayMs > 3 * 3600000) {
    setTimeout(() => { toast(t('missed')); flash('jump', 600); sfx.bark(); }, 600);
  }
  if (convertedHearts > 0) setTimeout(() => toast('🪙 ' + t('converted').replace('{h}', convertedHearts).replace('{c}', S.coins), 4200), S.seen ? 3200 : 400);
  save();
  PROFILE.onSaveStatus = (ok) => toast(t(ok ? 'saveBack' : 'saveFail'), ok ? 2200 : 5000);
  // friends (js/friends.js): give it what it needs from the game
  if (window.PuffyFriends) window.PuffyFriends.init({
    get S() { return S; }, PROFILE, pname, toast, sfx, save, render, houseSvg, emojiSvg, DECOR,
    isHome: () => mode === 'home',
  });
}
