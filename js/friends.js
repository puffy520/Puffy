// ============================================================================
// Friends: add other players by name or ID, see who is online, visit their home
// and play with their Puffy.
//
// Server: Firebase (Anonymous Authentication + Cloud Firestore), used through
// its REST API so no Firebase SDK has to be loaded.
//   - Settings: js/firebase-config.js
//   - Security rules: firestore.rules (paste them into the Firebase console).
//     If you change what is stored here, change the rules too, or saves fail.
//
// Data in Firestore:
//   players/{ID}              one document per player; ID is 6 letters/digits
//     owner      the anonymous user id of the device that created it
//     name, nameLower, em     player name (max 12 chars) and emoji
//     look       { body, head, house, wall, wallArt, floor } what visitors see
//     friends    [ID, ...]  players this player added (max 100)
//     pets       how many times visitors petted this player's Puffy
//     lastSeen   server time of the last sync (for "online" / "5 min ago")
//   players/{ID}/visits/{visitorID}   { name, em, at, pets } last visit by that player
//
// The game calls PuffyFriends.init(api) once it has started (see game.js).
// ============================================================================
window.PuffyFriends = (() => {
  const CFG = window.PUFFY_FIREBASE || null;
  const enabled = !!(CFG && CFG.apiKey && CFG.projectId);
  const EMU = (CFG && CFG.emulator) || {};
  const AUTH = (EMU.auth ? EMU.auth + '/' : 'https://') + 'identitytoolkit.googleapis.com/v1';
  const TOKEN = (EMU.auth ? EMU.auth + '/' : 'https://') + 'securetoken.googleapis.com/v1';
  const DOCS_NAME = enabled ? 'projects/' + CFG.projectId + '/databases/(default)/documents' : '';
  const FS = (EMU.firestore || 'https://firestore.googleapis.com') + '/v1/' + DOCS_NAME;
  const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0, 1
  const ID_RE = /^[A-HJ-NP-Z2-9]{6}$/;
  const ONLINE_MS = 3 * 60 * 1000, SYNC_MS = 60 * 1000, MAX_FRIENDS = 100, MAX_PETS_PER_VISIT = 20;

  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  const T = {
    zh: {
      friends: '好友', title: '👫 好友', myId: '我的 ID', copy: '複製', copied: '已複製 ✓',
      searchPh: '輸入玩家名字或 ID', search: '搜尋', add: '加好友', added: '已加入 ✓', remove: '移除', removeQ: '確定移除？',
      tFriends: '我的好友', tFans: '加我的人', tVisits: '來訪紀錄',
      noFriends: '還沒有好友，輸入朋友的名字或 ID 加他吧！', noFans: '還沒有人加你，把你的 ID 傳給朋友吧！', noVisits: '還沒有人來過，邀請朋友來玩吧！',
      notFound: '找不到這位玩家，名字要完全一樣，或改用 ID 搜尋', self: '這是你自己喔 😄', full: '好友最多 100 位',
      online: '線上', minAgo: '{n} 分鐘前', hrAgo: '{n} 小時前', dayAgo: '{n} 天前', justNow: '剛剛',
      visit: '拜訪', back: '← 回家', home: '{n} 的家', petsN: '被摸 {n} 下',
      pet: '摸摸', treat: '給零食', ball: '丟球',
      say: ['汪！謝謝你來看我 🐾', '你好香喔，汪！', '我們一起玩吧！', '再摸一下下嘛～', '我好喜歡有朋友來！'],
      treatSay: ['好好吃！謝謝 🦴', '嗷嗚～還要還要！'], ballSay: ['我接到了！🎾', '再丟一次！'],
      visitCoins: '第一次來 {n} 家，獲得 🪙 {c}！', visitedYou: '{n} 來看過 Puffy，摸了 {p} 下 💗',
      visitorRow: '摸了 {p} 下', offline: '連不上好友伺服器，請稍後再試', notReady: '好友功能還沒開通喔',
      loading: '讀取中…', you: '（你）',
    },
    en: {
      friends: 'Friends', title: '👫 Friends', myId: 'My ID', copy: 'Copy', copied: 'Copied ✓',
      searchPh: 'Player name or ID', search: 'Search', add: 'Add', added: 'Added ✓', remove: 'Remove', removeQ: 'Remove?',
      tFriends: 'My friends', tFans: 'Added me', tVisits: 'Visitors',
      noFriends: 'No friends yet. Type a friend\'s name or ID to add them!', noFans: 'Nobody has added you yet. Send your ID to a friend!', noVisits: 'No visitors yet. Invite a friend over!',
      notFound: 'No player found. The name must match exactly, or search by ID', self: "That's you 😄", full: 'You can have up to 100 friends',
      online: 'Online', minAgo: '{n} min ago', hrAgo: '{n} h ago', dayAgo: '{n} d ago', justNow: 'just now',
      visit: 'Visit', back: '← Home', home: "{n}'s home", petsN: 'Petted {n} times',
      pet: 'Pet', treat: 'Treat', ball: 'Ball',
      say: ['Woof! Thanks for visiting 🐾', 'You smell nice, woof!', "Let's play!", 'One more pat please!', 'I love having friends over!'],
      treatSay: ['Yummy! Thank you 🦴', 'Awoo, more please!'], ballSay: ['Got it! 🎾', 'Throw it again!'],
      visitCoins: 'First visit to {n} today: 🪙 {c}!', visitedYou: '{n} visited Puffy and petted her {p} times 💗',
      visitorRow: 'petted {p} times', offline: "Can't reach the friends server. Try again later", notReady: 'Friends are not switched on yet',
      loading: 'Loading…', you: ' (you)',
    },
  };

  let G = null; // game api
  const t = (k) => { const d = T[(G && G.S.lang) || 'zh'] || T.zh; return d[k] != null ? d[k] : k; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------------------------------------------------------------- auth ----
  const AUTH_KEY = 'puffy-fb-auth';
  let auth = ls.get(AUTH_KEY);
  async function post(url, body, token, form) {
    const r = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: form ? body : JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return j;
  }
  let tokenP = null;
  function token() {
    if (auth && auth.idToken && auth.exp - 60000 > Date.now()) return Promise.resolve(auth.idToken);
    if (!tokenP) {
      tokenP = (async () => {
        if (auth && auth.refreshToken) {
          try {
            const j = await post(TOKEN + '/token?key=' + CFG.apiKey, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(auth.refreshToken), null, true);
            auth = { uid: j.user_id, idToken: j.id_token, refreshToken: j.refresh_token, exp: Date.now() + Number(j.expires_in) * 1000 };
            ls.set(AUTH_KEY, auth); return auth.idToken;
          } catch (e) { if (!e.status || e.status >= 500) throw e; } // a refused refresh token: sign up again below
        }
        const j = await post(AUTH + '/accounts:signUp?key=' + CFG.apiKey, { returnSecureToken: true });
        auth = { uid: j.localId, idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + Number(j.expiresIn) * 1000 };
        ls.set(AUTH_KEY, auth); return auth.idToken;
      })().finally(() => { tokenP = null; });
    }
    return tokenP;
  }

  // ------------------------------------------------------- firestore REST ----
  function enc(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
    switch (typeof v) {
      case 'string': return { stringValue: v };
      case 'boolean': return { booleanValue: v };
      case 'number': return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
      default: { const f = {}; for (const k of Object.keys(v)) f[k] = enc(v[k]); return { mapValue: { fields: f } }; }
    }
  }
  function dec(x) {
    if (!x) return null;
    if ('stringValue' in x) return x.stringValue;
    if ('integerValue' in x) return Number(x.integerValue);
    if ('doubleValue' in x) return x.doubleValue;
    if ('booleanValue' in x) return x.booleanValue;
    if ('timestampValue' in x) return Date.parse(x.timestampValue);
    if ('arrayValue' in x) return (x.arrayValue.values || []).map(dec);
    if ('mapValue' in x) return decFields(x.mapValue.fields);
    return null;
  }
  function decFields(f) { const o = {}; for (const k of Object.keys(f || {})) o[k] = dec(f[k]); return o; }
  const docOut = (d) => Object.assign(decFields(d.fields), { id: d.name.split('/').pop() });
  const full = (path) => DOCS_NAME + '/' + path;

  async function api(method, path, body) {
    const tk = await token();
    const r = await fetch(FS + path, {
      method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 404 && method === 'GET') return null;
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return j;
  }
  const getDoc = async (path) => { const d = await api('GET', '/' + path); return d ? docOut(d) : null; };
  const commit = (writes) => api('POST', ':commit', { writes });
  async function query(parent, sq) { const rows = await api('POST', (parent ? '/' + parent : '') + ':runQuery', { structuredQuery: sq }); return rows.filter((r) => r.document).map((r) => docOut(r.document)); }
  async function getMany(ids) {
    if (!ids.length) return [];
    const rows = await api('POST', ':batchGet', { documents: ids.map((id) => full('players/' + id)) });
    const map = {}; for (const r of rows) if (r.found) { const d = docOut(r.found); map[d.id] = d; }
    return ids.map((id) => map[id]).filter(Boolean);
  }
  const eq = (field, value) => ({ fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: enc(value) } });

  // ------------------------------------------------------------ my player ----
  let me = null;          // my player document (as last synced)
  let meKey = '';         // localStorage key of my player ID for this profile
  let readyP = null;
  const newId = () => { let s = ''; const a = new Uint32Array(6); crypto.getRandomValues(a); for (const n of a) s += ID_CHARS[n % ID_CHARS.length]; return s; };
  function myFields() {
    const S = G.S, name = String(G.pname() || 'Puffy').slice(0, 12);
    return {
      owner: auth.uid, name, nameLower: name.toLowerCase(), em: G.PROFILE.em || '🐾',
      look: { body: S.outfit.body || 'none', head: S.outfit.head || 'none', house: S.house || 'cushion', wall: S.wall || 'dots', wallArt: (S.decor && S.decor.wall) || '', floor: (S.decor && S.decor.floor) || '' },
      friends: (me && me.friends) || [],
    };
  }
  const SYNC_KEYS = ['owner', 'name', 'nameLower', 'em', 'look', 'friends'];
  const stamp = (path, field) => [{ fieldPath: field, setToServerValue: 'REQUEST_TIME' }];
  async function createMe() {
    for (let i = 0; i < 6; i++) {
      const id = newId(), f = myFields(); f.pets = 0;
      try {
        await commit([{ update: { name: full('players/' + id), fields: enc(f).mapValue.fields }, currentDocument: { exists: false }, updateTransforms: stamp('players/' + id, 'lastSeen') }]);
        ls.set(meKey, { id, uid: auth.uid });
        me = Object.assign(f, { id, lastSeen: Date.now() }); return me;
      } catch (e) { if (e.status !== 409 && e.status !== 400 && e.status !== 403) throw e; } // ID taken: try another
    }
    throw new Error('no free id');
  }
  function ready() {
    if (!enabled) return Promise.reject(new Error('disabled'));
    if (!readyP) {
      readyP = (async () => {
        await token();
        const saved = ls.get(meKey);
        if (saved && saved.uid === auth.uid && ID_RE.test(saved.id)) {
          const d = await getDoc('players/' + saved.id);
          if (d && d.owner === auth.uid) { me = d; await sync(); return me; }
        }
        return createMe();
      })().catch((e) => { readyP = null; throw e; });
    }
    return readyP;
  }
  let lastSyncJson = '';
  async function sync(force) {
    if (!me) return;
    const f = myFields(), json = JSON.stringify(f);
    if (!force && json === lastSyncJson && Date.now() - (me.syncedAt || 0) < SYNC_MS - 5000) return;
    await commit([{
      update: { name: full('players/' + me.id), fields: enc(f).mapValue.fields }, updateMask: { fieldPaths: SYNC_KEYS },
      currentDocument: { exists: true }, updateTransforms: stamp('players/' + me.id, 'lastSeen'),
    }]);
    Object.assign(me, f, { lastSeen: Date.now(), syncedAt: Date.now() }); lastSyncJson = json;
  }

  // -------------------------------------------------------------- helpers ----
  function ago(ms) {
    if (!ms) return '';
    const d = Date.now() - ms;
    if (d < ONLINE_MS) return t('online');
    const m = Math.floor(d / 60000); if (m < 60) return t('minAgo').replace('{n}', m);
    const h = Math.floor(m / 60); if (h < 24) return t('hrAgo').replace('{n}', h);
    return t('dayAgo').replace('{n}', Math.floor(h / 24));
  }
  const isOnline = (p) => p.lastSeen && Date.now() - p.lastSeen < ONLINE_MS;
  function face(look) {
    const sv = PuffyArt.build(); sv.removeAttribute('class'); sv.setAttribute('viewBox', '168 2 144 184');
    PuffyArt.setOutfit(sv, { body: (look && look.body) || 'none', head: (look && look.head) || 'none' });
    return sv;
  }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  // ----------------------------------------------------------- friends UI ----
  let tab = 0;
  function closeCard() { $('modal').classList.remove('on'); $('card').className = 'card'; G.render(); }
  function open() {
    const card = $('card'); card.className = 'card shop friends'; card.innerHTML = '';
    card.appendChild(el('h2', null, t('title')));
    if (!enabled) {
      card.appendChild(el('p', 'fmsg', t('notReady')));
      const row = el('div', 'row'); const b = el('button', 'primary', '👌'); b.addEventListener('click', closeCard); row.appendChild(b); card.appendChild(row);
      $('modal').classList.add('on'); return;
    }
    const idRow = el('div', 'fmyid'); card.appendChild(idRow);
    const form = el('form', 'fsearch');
    const inp = el('input'); inp.placeholder = t('searchPh'); inp.maxLength = 12; inp.autocomplete = 'off'; inp.setAttribute('enterkeyhint', 'search');
    const go = el('button', null, '🔍'); go.type = 'submit'; go.setAttribute('aria-label', t('search'));
    form.appendChild(inp); form.appendChild(go); card.appendChild(form);
    const results = el('div', 'flist fresults'); card.appendChild(results);
    const tabs = el('div', 'stabs'); card.appendChild(tabs);
    const list = el('div', 'flist'); card.appendChild(list);
    const msg = el('p', 'shopmsg'); card.appendChild(msg);
    const row = el('div', 'row'); const done = el('button', 'primary', t('friends') === 'Friends' ? 'Close' : '關閉');
    done.addEventListener('click', closeCard); row.appendChild(done); card.appendChild(row);
    $('modal').classList.add('on');

    const fail = () => { msg.textContent = t('offline'); };
    list.appendChild(el('p', 'fempty', t('loading')));
    ready().then(() => { drawId(); drawTabs(); }).catch(fail);

    function drawId() {
      idRow.innerHTML = '';
      idRow.appendChild(el('span', null, t('myId') + '：'));
      idRow.appendChild(el('b', 'fid', me.id));
      const c = el('button', 'fcopy', t('copy')); c.type = 'button';
      c.addEventListener('click', () => {
        const ok = () => { c.textContent = t('copied'); setTimeout(() => { c.textContent = t('copy'); }, 1500); };
        if (navigator.clipboard) navigator.clipboard.writeText(me.id).then(ok, ok); else ok();
      });
      idRow.appendChild(c);
    }
    function drawTabs() {
      tabs.innerHTML = '';
      [t('tFriends'), t('tFans'), t('tVisits')].forEach((lb, i) => {
        const b = el('button', i === tab ? 'on' : null, lb); b.type = 'button';
        b.addEventListener('click', () => { tab = i; G.sfx.pop(); msg.textContent = ''; drawTabs(); });
        tabs.appendChild(b);
      });
      drawList();
    }
    async function drawList() {
      const want = tab; list.innerHTML = ''; list.appendChild(el('p', 'fempty', t('loading')));
      try {
        let rows;
        if (want === 0) {
          await sync(true).catch(() => {});
          rows = await getMany(me.friends || []);
          rows.sort((a, b) => (isOnline(b) - isOnline(a)) || ((b.lastSeen || 0) - (a.lastSeen || 0)));
        } else if (want === 1) {
          rows = await query('', { from: [{ collectionId: 'players' }], where: { fieldFilter: { field: { fieldPath: 'friends' }, op: 'ARRAY_CONTAINS', value: enc(me.id) } }, limit: 50 });
        } else {
          rows = await query('players/' + me.id, { from: [{ collectionId: 'visits' }], orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }], limit: 20 });
        }
        if (tab !== want) return;
        list.innerHTML = '';
        if (!rows.length) { list.appendChild(el('p', 'fempty', t(['noFriends', 'noFans', 'noVisits'][want]))); return; }
        if (want === 2) for (const v of rows) list.appendChild(visitorRow(v));
        else for (const p of rows) list.appendChild(playerRow(p, want === 0));
      } catch (e) { if (tab === want) { list.innerHTML = ''; fail(); } }
    }
    function playerRow(p, inList) {
      const r = el('div', 'frow');
      const av = el('div', 'fav' + (isOnline(p) ? ' on' : '')); av.appendChild(face(p.look)); r.appendChild(av);
      const info = el('div', 'finfo');
      const nm = el('b', null, (p.em || '🐾') + ' ' + (p.name || '?')); info.appendChild(nm);
      info.appendChild(el('small', 'fsub', 'ID ' + p.id + ' · 💗 ' + (p.pets || 0)));
      info.appendChild(el('span', 'fst' + (isOnline(p) ? ' on' : ''), (isOnline(p) ? '● ' : '') + ago(p.lastSeen)));
      r.appendChild(info);
      const btns = el('div', 'fbtns');
      const isFriend = (me.friends || []).includes(p.id);
      if (p.id === me.id) btns.appendChild(el('span', 'fself', t('self')));
      else {
        const v = el('button', 'fvisit', t('visit')); v.type = 'button';
        v.addEventListener('click', () => { G.sfx.pop(); visit(p); });
        btns.appendChild(v);
        if (!isFriend) {
          const a = el('button', 'fadd', t('add')); a.type = 'button';
          a.addEventListener('click', () => addFriend(p.id, a));
          btns.appendChild(a);
        } else if (inList) {
          const x = el('button', 'frm', '✕'); x.type = 'button'; x.setAttribute('aria-label', t('remove'));
          let sure = false;
          x.addEventListener('click', () => {
            if (!sure) { sure = true; x.textContent = t('removeQ'); x.classList.add('sure'); return; }
            me.friends = (me.friends || []).filter((id) => id !== p.id);
            sync(true).then(() => r.remove()).catch(fail);
          });
          btns.appendChild(x);
        }
      }
      r.appendChild(btns);
      return r;
    }
    function visitorRow(v) {
      const r = el('div', 'frow');
      r.appendChild(el('div', 'fav fem', v.em || '🐾'));
      const info = el('div', 'finfo');
      info.appendChild(el('b', null, v.name || '?'));
      info.appendChild(el('small', 'fsub', 'ID ' + v.id + ' · ' + t('visitorRow').replace('{p}', v.pets || 0)));
      info.appendChild(el('span', 'fst', ago(v.at).replace(t('online'), t('justNow'))));
      r.appendChild(info);
      const btns = el('div', 'fbtns');
      if (!(me.friends || []).includes(v.id)) { const a = el('button', 'fadd', t('add')); a.type = 'button'; a.addEventListener('click', () => addFriend(v.id, a)); btns.appendChild(a); }
      r.appendChild(btns);
      return r;
    }
    function addFriend(id, btn) {
      if ((me.friends || []).length >= MAX_FRIENDS) { msg.textContent = t('full'); return; }
      if ((me.friends || []).includes(id)) return;
      me.friends = (me.friends || []).concat(id);
      btn.disabled = true; btn.textContent = t('added');
      G.sfx.yay && G.sfx.yay();
      sync(true).then(() => { if (tab === 0) drawList(); }).catch(() => { me.friends = me.friends.filter((x) => x !== id); fail(); });
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = inp.value.trim(); if (!q) return;
      results.innerHTML = ''; msg.textContent = t('loading');
      try {
        await ready();
        const found = {};
        const asId = q.toUpperCase();
        if (ID_RE.test(asId)) { const d = await getDoc('players/' + asId); if (d) found[d.id] = d; }
        for (const d of await query('', { from: [{ collectionId: 'players' }], where: eq('nameLower', q.toLowerCase()), limit: 10 })) found[d.id] = d;
        const rows = Object.values(found);
        msg.textContent = rows.length ? '' : t('notFound');
        for (const p of rows) results.appendChild(playerRow(p, false));
      } catch (err) { fail(); }
    });
  }

  // ---------------------------------------------------------------- visit ----
  let visitEl = null;
  function visit(p) {
    $('modal').classList.remove('on'); $('card').className = 'card';
    if (visitEl) visitEl.remove();
    const look = p.look || {};
    const v = el('div', 'visit'); visitEl = v;
    const top = el('div', 'vtop');
    const back = el('button', 'vback', t('back')); back.type = 'button';
    const title = el('div', 'vtitle'); title.appendChild(el('b', null, (p.em || '🐾') + ' ' + t('home').replace('{n}', p.name || '?')));
    const petsEl = el('small', 'vpets', '💗 ' + (p.pets || 0)); title.appendChild(petsEl);
    top.appendChild(back); top.appendChild(title); v.appendChild(top);

    // the friend's room: a copy of ours, redecorated with their things
    const scene = el('div', 'scene vscene');
    const room = document.querySelector('#scene .room').cloneNode(true);
    room.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    room.classList.remove('hashouse');
    room.querySelector('.wallpaper').className = 'wallpaper wp-' + (/^[a-z]+$/.test(look.wall || '') ? look.wall : 'dots');
    const hs = room.querySelector('.house');
    const hasHouse = look.house && look.house !== 'cushion' && /^[a-z]+$/.test(look.house);
    hs.innerHTML = hasHouse ? G.houseSvg(look.house) : ''; room.classList.toggle('hashouse', !!hasHouse);
    const wa = G.DECOR.find((d) => d.id === look.wallArt && d.slot === 'wall'), fl = G.DECOR.find((d) => d.id === look.floor && d.slot === 'floor');
    const waEl = room.querySelector('.wallart'), flEl = room.querySelector('.decor');
    if (waEl) { waEl.innerHTML = wa ? G.emojiSvg(wa.e) : ''; waEl.classList.toggle('on', !!wa); }
    if (flEl) { flEl.innerHTML = fl ? G.emojiSvg(fl.e) : ''; flEl.classList.toggle('on', !!fl); }
    const fr = room.querySelector('.frame'); if (fr) { fr.innerHTML = ''; fr.appendChild(face(look)); }
    const gifts = room.querySelector('.gifts'); if (gifts) gifts.classList.remove('ready');
    scene.appendChild(room);
    const dog = el('div', 'puffy vpuffy'); const flip = el('div', 'flip'); dog.appendChild(flip);
    const sv = PuffyArt.build(); flip.appendChild(sv);
    PuffyArt.setOutfit(sv, { body: look.body || 'none', head: look.head || 'none' });
    let pos = hasHouse ? 62 : 50; dog.style.left = pos + '%';
    scene.appendChild(dog);
    const say = el('div', 'vsay'); scene.appendChild(say);
    v.appendChild(scene);

    const acts = el('div', 'vacts');
    const mk = (e, k) => { const b = el('button', 'vact'); b.type = 'button'; b.appendChild(el('span', null, e)); b.appendChild(el('b', null, t(k))); acts.appendChild(b); return b; };
    const bPet = mk('💗', 'pet'), bTreat = mk('🦴', 'treat'), bBall = mk('🎾', 'ball');
    v.appendChild(acts);
    document.body.appendChild(v);

    const flash = (cls, ms) => { dog.classList.add(cls); setTimeout(() => dog.classList.remove(cls), ms); };
    let sayT;
    const speak = (s) => { say.textContent = s; say.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 2200); };
    const fx = (txt, dx = 0, dy = 0) => {
      const r = dog.getBoundingClientRect(), sr = scene.getBoundingClientRect();
      const left = dog.classList.contains('left');
      const d = el('div', 'fx', txt);
      d.style.left = (r.left - sr.left + r.width * (left ? 0.3 : 0.7) + dx) + 'px'; d.style.top = (r.top - sr.top + r.height * 0.1 + dy) + 'px';
      scene.appendChild(d); setTimeout(() => d.remove(), 1300);
    };
    const moveTo = (pct, cb) => {
      pct = Math.max(20, Math.min(80, pct));
      dog.classList.toggle('left', pct < pos); dog.classList.add('walk');
      const dur = Math.abs(pct - pos) * 0.02; dog.style.transition = `left ${dur}s ease-in-out`; dog.style.left = pct + '%'; pos = pct;
      setTimeout(() => { dog.classList.remove('walk'); cb && cb(); }, dur * 1000);
    };
    setTimeout(() => { speak(pick(t('say'))); flash('jump', 500); G.sfx.bark && G.sfx.bark(); }, 400);

    // record the visit (and reward the first visit to each friend per day)
    let pets = 0, petsSent = 0, lastPet = 0;
    const visitPath = () => 'players/' + p.id + '/visits/' + me.id;
    const writeVisit = () => ready().then(() => commit([{
      update: { name: full(visitPath()), fields: enc({ name: me.name, em: me.em, pets }).mapValue.fields },
      updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }],
    }])).catch(() => {});
    writeVisit();
    const S = G.S;
    if (!S.visitLog || S.visitLog.day !== today()) S.visitLog = { day: today(), ids: [] };
    if (!S.visitLog.ids.includes(p.id)) {
      S.visitLog.ids.push(p.id);
      const c = 10; S.coins += c; G.save(); G.render();
      setTimeout(() => speak(t('visitCoins').replace('{n}', p.name || '?').replace('{c}', c)), 2700);
    }

    bPet.addEventListener('click', () => {
      flash('joy', 900); fx('💗'); fx('💕', -20, 10); G.sfx.pop();
      if (Math.random() < 0.3) speak(pick(t('say')));
      pets++;
      const now = Date.now();
      if (petsSent < MAX_PETS_PER_VISIT && now - lastPet > 1200) {
        lastPet = now; petsSent++;
        p.pets = (p.pets || 0) + 1; petsEl.textContent = '💗 ' + p.pets;
        commit([{ transform: { document: full('players/' + p.id), fieldTransforms: [{ fieldPath: 'pets', increment: { integerValue: '1' } }] } }]).catch(() => {});
      }
    });
    bTreat.addEventListener('click', () => { G.sfx.pop(); fx('🦴'); setTimeout(() => { flash('jump', 500); speak(pick(t('treatSay'))); }, 300); });
    bBall.addEventListener('click', () => {
      G.sfx.pop(); const to = pos > 50 ? 28 + Math.random() * 12 : 60 + Math.random() * 12;
      fx('🎾', 0, -20); moveTo(to, () => { flash('jump', 500); fx('🎾'); speak(pick(t('ballSay'))); });
    });
    back.addEventListener('click', () => {
      G.sfx.pop(); if (pets) writeVisit(); v.remove(); visitEl = null; open();
    });
  }

  // ---------------------------------------------------------------- start ----
  let syncTimer = null;
  function init(game) {
    G = game;
    meKey = 'puffy-online:' + (G.PROFILE.id || 'p');
    const btn = $('friendBtn');
    if (btn) btn.addEventListener('click', () => { if (!G.isHome()) return; G.sfx.pop(); open(); });
    const lb = $('friendLb'); if (lb) lb.textContent = t('friends');
    if (!enabled) return;
    ready().then(async () => {
      // tell the player who visited since last time
      const seen = Number(G.S.visitSeen) || 0;
      const rows = await query('players/' + me.id, { from: [{ collectionId: 'visits' }], orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }], limit: 5 });
      const fresh = rows.filter((r) => r.at > seen);
      if (rows.length) { G.S.visitSeen = rows[0].at; G.save(); }
      if (seen && fresh.length) setTimeout(() => G.toast(t('visitedYou').replace('{n}', fresh[0].name || '?').replace('{p}', fresh[0].pets || 0), 4000), 5000);
    }).catch(() => {});
    syncTimer = setInterval(() => { if (!document.hidden && me) sync().catch(() => {}); }, SYNC_MS);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && me) sync(true).catch(() => {}); });
  }
  function relabel() { const lb = $('friendLb'); if (lb) lb.textContent = t('friends'); }
  return { init, open, relabel, enabled };
})();
