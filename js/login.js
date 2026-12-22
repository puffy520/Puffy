// Player login: each player has their own Puffy, settings and records.
// Local players are saved in this browser; "Claude account" players are saved to their account (synced across devices).
(() => {
  const $ = (id) => document.getElementById(id);
  const PKEY = 'puffy-profiles-v1', SAVE = 'puffy-save-v1';
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  let lang = (ls.get('puffy-lang') || 'zh');
  const L = {
    zh: { title: '誰要陪 Puffy 玩？', sub: '每位玩家都有自己的 Puffy、設定和紀錄', add: '＋ 新增玩家', name: '你的名字', ok: '開始玩', cancel: '取消',
      cloud: '用我的 Claude 帳號', cloudSub: '紀錄存在帳號裡，換裝置也能接著玩', cloudLoading: '正在讀取雲端紀錄…', cloudFail: '雲端紀錄讀取失敗，請稍後再試，或先用本機玩家', local: '這台裝置的玩家',
      moveOut: '📤 匯出進度', moveIn: '📥 匯入進度', moveOutTip: '把下面整段代碼複製起來，到新網址按「匯入進度」貼上：', moveInTip: '把匯出的代碼貼在這裡：', copy: '複製', copied: '已複製 ✓', importOk: '匯入了 {n} 位玩家 🎉', importBad: '代碼不對，請確認整段都有複製到', moveNone: '這台裝置還沒有玩家可以匯出', close: '關閉',
      noAcct: '不註冊，直接玩 ▸', acctTitle: 'Puffy 帳號', acctSub: '進度自動存到雲端，換手機也能接著玩', login: '🔑 登入', signup: '✨ 註冊帳號', logoutA: '登出',
      loginId: '帳號名稱或 Email', password: '密碼（至少 6 個字）', signupGo: '註冊並開始玩', loginGo: '登入',
      carry: '把哪位玩家的進度帶進帳號？', carryNone: '不帶，從新開始', acctLoading: '正在讀取帳號進度…', acctFail: '讀不到帳號進度，請確認網路後再試',
      eExists: '這個帳號名稱已經有人用了', eWrong: '帳號或密碼不對', eWeak: '密碼至少要 6 個字', eBadName: '帳號名稱請用 3～20 個英文字母或數字', eOff: '帳號功能還沒開通', eMany: '試太多次了，請稍後再試', eNet: '連不上伺服器，請確認網路',
      forgot: '忘記密碼？', forgotSent: '重設密碼的信寄到 {e} 了', forgotName: '用帳號名稱註冊的帳號沒辦法自己重設密碼，請找管理員幫忙', acctSyncNote: '同一個帳號同時在兩台裝置玩，以最後存的為準',
      delQ: '要刪除玩家「{n}」和他的所有紀錄嗎？', delFail: '現在連不上伺服器，資料還沒刪完，請稍後再試一次', privacy: '隱私說明', privacyOk: '註冊就代表你看過並同意', privacyKid: '未滿 13 歲請先問過爸媽', edit: '改名字和圖示', save: '儲存', del: '刪除', empty: '還沒有玩家，先新增一位吧！', me: '我' },
    en: { title: "Who's playing with Puffy?", sub: 'Each player has their own Puffy, settings and records', add: '+ New player', name: 'Your name', ok: 'Play', cancel: 'Cancel',
      cloud: 'Use my Claude account', cloudSub: 'Saved to your account, continue on any device', cloudLoading: 'Loading your saved game…', cloudFail: "Couldn't load your cloud save. Try again later, or play as a local player", local: 'Players on this device',
      moveOut: '📤 Export progress', moveIn: '📥 Import progress', moveOutTip: 'Copy this whole code, then on the new site tap "Import progress" and paste it:', moveInTip: 'Paste the exported code here:', copy: 'Copy', copied: 'Copied ✓', importOk: 'Imported {n} players 🎉', importBad: "That code doesn't work. Make sure you copied all of it", moveNone: 'No players on this device to export', close: 'Close',
      noAcct: 'Play without an account ▸', acctTitle: 'Puffy account', acctSub: 'Progress saves to the cloud, so you can carry on from any phone', login: '🔑 Log in', signup: '✨ Sign up', logoutA: 'Log out',
      loginId: 'Account name or email', password: 'Password (6+ characters)', signupGo: 'Sign up and play', loginGo: 'Log in',
      carry: "Bring which player's progress into the account?", carryNone: 'None, start fresh', acctLoading: 'Loading your account…', acctFail: "Couldn't load your account. Check your connection and try again",
      eExists: 'That account name is taken', eWrong: 'Wrong account name or password', eWeak: 'Password needs at least 6 characters', eBadName: 'Use 3-20 letters or numbers for the account name', eOff: 'Accounts are not switched on yet', eMany: 'Too many tries. Please wait a bit', eNet: "Can't reach the server. Check your connection",
      forgot: 'Forgot password?', forgotSent: 'A reset email was sent to {e}', forgotName: 'Accounts made with a name (no email) cannot reset the password themselves. Ask the admin for help', acctSyncNote: 'Playing one account on two devices at once: the last save wins',
      delQ: 'Delete player "{n}" and all their records?', delFail: "Can't reach the server, so not everything was deleted. Please try again later", privacy: 'Privacy', privacyOk: 'By signing up you agree to our', privacyKid: 'Under 13? Ask a parent first', edit: 'Change name and icon', save: 'Save', del: 'Delete', empty: 'No players yet. Add one first!', me: 'Me' },
  };
  const t = (k) => L[lang][k];
  const EMO = ['🐾', '🐶', '🦴', '🎀', '⭐', '🌸', '🎄', '🧸'];

  // ----- local profiles (with migration of the single save from earlier versions) -----
  let prof = ls.get(PKEY) || { list: [] };
  const old = ls.get(SAVE);
  if (old && !prof.list.length) { prof.list.push({ id: 'p1', name: t('me'), em: '🐾' }); ls.set(SAVE + ':p1', old); ls.set(PKEY, prof); }

  function localProfile(p) {
    return {
      id: p.id, name: p.name, em: p.em, cloud: false, data: ls.get(SAVE + ':' + p.id),
      store(S) { ls.set(SAVE + ':' + p.id, S); ls.set('puffy-lang', S.lang); },
      flush() { return Promise.resolve(); },
      rename(n) { const x = prof.list.find((y) => y.id === p.id); if (x) { x.name = n; ls.set(PKEY, prof); } },
      logout,
    };
  }

  // ----- Claude account (cloud) -----
  let cloudP = null;
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  function getCloud() {
    if (!cloudP) {
      cloudP = (async () => {
        if (!window.claude || !window.claude.use) return null;
        try {
          const [db, user] = await withTimeout(Promise.all([window.claude.use('db'), window.claude.use('user')]), 9000);
          if (!db || !user) return null;
          const uid = await user.id(); if (!uid) return null;
          let name = ''; try { const me = await user.me(); name = (me && me.name) || ''; } catch (e) {}
          return { db, uid, name };
        } catch (e) { return null; }
      })();
    }
    return cloudP;
  }
  async function cloudProfile(c) {
    const ref = c.db.doc('data/users/' + c.uid + '/game');
    const snap = await withTimeout(ref.get(), 10000);
    let data = null;
    if (snap.exists) { const d = snap.data(); data = d && d.state ? JSON.parse(JSON.stringify(d.state)) : null; }
    else if (snap.metadata && snap.metadata.fromCache) throw new Error('cache-only');
    let lastJson = data ? JSON.stringify(data) : '', pending = null, writing = null, timer = null;
    const flush = () => {
      if (writing) return writing.then(flush);
      if (!pending) return Promise.resolve();
      const json = pending; pending = null;
      if (json === lastJson) return Promise.resolve();
      writing = ref.set({ state: JSON.parse(json), at: Date.now() })
        .then(() => { lastJson = json; })
        .catch(() => { if (!pending) pending = json; })
        .finally(() => { writing = null; });
      return writing;
    };
    return {
      id: 'cloud', name: c.name || t('me'), cloud: true, data,
      rename(n) { ls.set('puffy-cloudnick:' + c.uid, n); },
      store(S) {
        pending = JSON.stringify(S); ls.set(SAVE + ':cloudcache', S); ls.set('puffy-lang', S.lang);
        clearTimeout(timer); timer = setTimeout(flush, 6000);
      },
      flush, logout,
    };
  }

  function logout() { ss.del('puffy-cur'); location.reload(); }

  // ----- Puffy account (js/cloud.js): progress saved in the cloud, synced across devices -----
  const C = window.PuffyCloud;
  const acctOn = !!(C && C.enabled);
  async function accountProfile() {
    C.useAccount(true);
    const acc = C.account; if (!acc) throw new Error('SIGNED_OUT');
    const cloud = await withTimeout(C.loadSave(), 12000);
    let data = cloud && cloud.state ? cloud.state : null, lastAt = cloud ? cloud.at : 0;
    // Every change is kept on this device at once and sent to the cloud less often, because the database has a
    // daily write limit shared by all players: changes that matter (coins, purchases, chat...) within 30 seconds,
    // Puffy's slowly moving stats every 3 minutes, and anything unsaved when the page is hidden or closed.
    const SOON = 30000, LATER = 180000, RETRY = 60000, WARN = 300000;
    const BACKUP = 'puffy-acct-unsaved:' + acc.uid;
    const sigOf = (S) => JSON.stringify(Object.assign({}, S, { s: 0, last: 0 }));
    let lastSig = data ? sigOf(data) : '';
    // progress that never reached the cloud (offline, limit reached): use it unless the cloud has something newer
    const bk = ls.get(BACKUP), restored = !!(bk && bk.state && lastAt <= bk.base);
    if (restored) data = bk.state; else if (bk) ls.del(BACKUP);
    let pending = restored ? data : null, writing = null, timer = null, stopped = false;
    let lastTry = restored ? 0 : Date.now(), failing = false, warnedAt = 0;
    const plan = () => {
      clearTimeout(timer); if (!pending || stopped) return;
      const gap = failing ? RETRY : sigOf(pending) !== lastSig ? SOON : LATER;
      timer = setTimeout(flush, Math.max(4000, lastTry + gap - Date.now()));
    };
    const flush = () => {
      if (stopped) return Promise.resolve();
      if (writing) return writing.then(flush);
      if (!pending) return Promise.resolve();
      const state = pending; pending = null; lastTry = Date.now(); clearTimeout(timer);
      writing = C.writeSave(state)
        .then((at) => {
          lastSig = sigOf(state); lastAt = at;
          if (pending) ls.set(BACKUP, { state: pending, base: lastAt }); else ls.del(BACKUP);
          if (failing) { failing = false; if (P.onSaveStatus) P.onSaveStatus(true); }
        })
        .catch(() => {
          if (!pending) pending = state;
          failing = true;
          if (Date.now() - warnedAt > WARN) { warnedAt = Date.now(); if (P.onSaveStatus) P.onSaveStatus(false); }
        })
        .finally(() => { writing = null; plan(); });
      return writing;
    };
    const P = {
      id: 'acct', account: true, cloud: true, name: (data && data.nick) || acc.login, em: '☁️', data,
      get unsaved() { return failing; }, onSaveStatus: null, // game.js sets it to tell the player
      rename() {},
      store(S) {
        if (stopped) return;
        const c = JSON.parse(JSON.stringify(S)); if (Array.isArray(c.chat)) c.chat = c.chat.slice(-40);
        pending = c; ls.set(BACKUP, { state: c, base: lastAt }); ls.set('puffy-lang', S.lang);
        plan();
      },
      flush, logout,
      // deletes the account and its online data for good; rejects with a message to show the player
      async deleteAccount(password, known) {
        try { await C.checkPassword(password); } catch (e) { throw new Error(authError(e)); }
        stopped = true; clearTimeout(timer);
        try { if (writing) await writing; await C.deleteAccount(known); } catch (e) { stopped = false; throw new Error(t('delFail')); }
        ls.del(BACKUP); ss.del('puffy-cur');
      },
    };
    // another device saved after us: reload to pick up its progress (game.js saves when the page is hidden, so
    // the only thing left unsaved here is Puffy's stats, unless saving failed)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || stopped) return;
      C.loadSave().then((c) => {
        if (!c || c.at <= lastAt + 1500 || writing || failing || (pending && sigOf(pending) !== lastSig)) return;
        stopped = true; clearTimeout(timer); ls.del(BACKUP); location.reload();
      }).catch(() => {});
    });
    C.migrate();
    return P;
  }
  async function pickAccount() {
    const msg = $('loginMsg'); msg.textContent = t('acctLoading');
    try {
      const P = await accountProfile();
      ss.set('puffy-cur', 'account'); msg.textContent = ''; start(P);
    } catch (e) {
      ss.del('puffy-cur'); box.classList.add('on'); render();
      if (String(e.message) === 'SIGNED_OUT') { render(); return; }
      msg.textContent = t('acctFail');
    }
  }
  function authError(e) {
    const c = String((e && (e.code || e.message)) || '');
    if (/EMAIL_EXISTS/.test(c)) return t('eExists');
    if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_NOT_FOUND|INVALID_CREDENTIAL/.test(c)) return t('eWrong');
    if (/WEAK_PASSWORD/.test(c)) return t('eWeak');
    if (/INVALID_EMAIL|MISSING_EMAIL/.test(c)) return t('eBadName');
    if (/OPERATION_NOT_ALLOWED|ADMIN_ONLY|CONFIGURATION_NOT_FOUND/.test(c)) return t('eOff');
    if (/TOO_MANY/.test(c)) return t('eMany');
    return t('eNet');
  }
  function accountRow(cr) {
    const wrap = document.createElement('div'); wrap.className = 'pacct';
    const h = document.createElement('h3'); h.textContent = t('acctTitle'); wrap.appendChild(h);
    const acc = C.account;
    if (acc) {
      wrap.appendChild(btn('☁️', acc.login, t('acctSub'), () => pickAccount(), null, null));
      const out = document.createElement('button'); out.type = 'button'; out.className = 'plink'; out.textContent = t('logoutA');
      out.addEventListener('click', () => { C.signOut(); ss.del('puffy-cur'); render(); });
      wrap.appendChild(out);
    } else {
      const row = document.createElement('div'); row.className = 'prow2';
      const a = document.createElement('button'); a.type = 'button'; a.textContent = t('login'); a.addEventListener('click', () => accountForm(false));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'primary'; b.textContent = t('signup'); b.addEventListener('click', () => accountForm(true));
      row.appendChild(a); row.appendChild(b); wrap.appendChild(row);
      const sub = document.createElement('p'); sub.className = 'pnote'; sub.textContent = t('acctSub'); wrap.appendChild(sub);
    }
    cr.appendChild(wrap);
  }
  function privacyLink() {
    const a = document.createElement('a'); a.className = 'plink'; a.href = 'privacy.html?lang=' + lang; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t('privacy');
    return a;
  }
  function accountForm(isNew) {
    const list = $('plist'); list.innerHTML = ''; $('cloudRow').innerHTML = ''; $('loginMsg').textContent = '';
    const f = document.createElement('form'); f.className = 'paddform';
    const h = document.createElement('h3'); h.textContent = isNew ? t('signup') : t('login'); f.appendChild(h);
    const id = document.createElement('input'); id.placeholder = t('loginId'); id.autocomplete = 'username'; id.autocapitalize = 'none'; id.spellcheck = false; id.maxLength = 60; f.appendChild(id);
    const pw = document.createElement('input'); pw.type = 'password'; pw.placeholder = t('password'); pw.autocomplete = isNew ? 'new-password' : 'current-password'; pw.maxLength = 60; f.appendChild(pw);
    let carry = null;
    if (isNew && prof.list.length) {
      const lb = document.createElement('p'); lb.className = 'pnote'; lb.textContent = t('carry'); f.appendChild(lb);
      carry = document.createElement('select'); carry.className = 'pselect';
      const o0 = document.createElement('option'); o0.value = ''; o0.textContent = t('carryNone'); carry.appendChild(o0);
      for (const p of prof.list) { const o = document.createElement('option'); o.value = p.id; o.textContent = p.em + ' ' + p.name; carry.appendChild(o); }
      if (prof.list.length === 1) carry.value = prof.list[0].id;
      f.appendChild(carry);
    }
    if (isNew) {
      const pr = document.createElement('p'); pr.className = 'pnote'; pr.appendChild(document.createTextNode(t('privacyOk') + ' '));
      pr.appendChild(privacyLink()); pr.appendChild(document.createTextNode(lang === 'zh' ? '。' + t('privacyKid') + '。' : '. ' + t('privacyKid') + '.')); f.appendChild(pr);
    }
    const err = document.createElement('p'); err.className = 'loginmsg'; f.appendChild(err);
    const row = document.createElement('div'); row.className = 'prow2';
    const no = document.createElement('button'); no.type = 'button'; no.textContent = t('cancel'); no.addEventListener('click', render);
    const yes = document.createElement('button'); yes.type = 'submit'; yes.className = 'primary'; yes.textContent = isNew ? t('signupGo') : t('loginGo');
    row.appendChild(no); row.appendChild(yes); f.appendChild(row);
    if (!isNew) {
      const fg = document.createElement('button'); fg.type = 'button'; fg.className = 'plink'; fg.textContent = t('forgot');
      fg.addEventListener('click', () => {
        const v = id.value.trim();
        if (!v.includes('@')) { err.textContent = t('forgotName'); return; }
        C.resetPassword(v).then(() => { err.textContent = t('forgotSent').replace('{e}', v); }, (e) => { err.textContent = authError(e); });
      });
      f.appendChild(fg);
    }
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const login = id.value.trim(), pass = pw.value;
      if (!login.includes('@') && !/^[a-z0-9_.-]{3,20}$/i.test(login)) { err.textContent = t('eBadName'); id.focus(); return; }
      if (pass.length < 6) { err.textContent = t('eWeak'); pw.focus(); return; }
      yes.disabled = true; err.textContent = t('acctLoading');
      try {
        if (isNew) {
          await C.signUp(login, pass); C.useAccount(true);
          const from = carry && carry.value ? ls.get(SAVE + ':' + carry.value) : null;
          const p = carry && carry.value ? prof.list.find((x) => x.id === carry.value) : null;
          const first = from ? Object.assign({}, from) : { lang };
          if (!from) first.nick = login.includes('@') ? login.split('@')[0].slice(0, 12) : login.slice(0, 12);
          else if (p && !first.nick) first.nick = p.name;
          delete first.onlineId;
          await C.writeSave(first);
        } else {
          await C.signIn(login, pass);
        }
        pickAccount();
      } catch (ex) { err.textContent = authError(ex); yes.disabled = false; }
    });
    list.appendChild(f); setTimeout(() => id.focus(), 50);
  }

  // ----- UI -----
  const box = $('login');
  function start(P) {
    P.lang = lang;
    if (P.data && !P.data.lang) P.data.lang = lang;
    if (!P.data) P.data = { lang };
    box.classList.remove('on');
    startGame(P);
  }
  function pick(id) {
    if (id === 'cloud') return pickCloud();
    const p = prof.list.find((x) => x.id === id); if (!p) return render();
    ss.set('puffy-cur', id); start(localProfile(p));
  }
  async function pickCloud() {
    const msg = $('loginMsg'); msg.textContent = t('cloudLoading');
    try {
      const c = await getCloud(); if (!c) throw new Error('no cloud');
      const P = await cloudProfile(c);
      const nick = ls.get('puffy-cloudnick:' + c.uid); if (nick) { P.data = P.data || {}; P.data.nick = nick; }
      ss.set('puffy-cur', 'cloud'); msg.textContent = ''; start(P);
    } catch (e) { msg.textContent = t('cloudFail'); ss.del('puffy-cur'); render(); }
  }
  function btn(em, name, sub, onClick, onDel, onEdit) {
    const row = document.createElement('div'); row.className = 'prow';
    const b = document.createElement('button'); b.className = 'pbtn'; b.type = 'button';
    const e = document.createElement('span'); e.className = 'pem'; e.textContent = em; b.appendChild(e);
    const tx = document.createElement('span'); tx.className = 'ptx';
    const n = document.createElement('b'); n.textContent = name; tx.appendChild(n);
    if (sub) { const s = document.createElement('small'); s.textContent = sub; tx.appendChild(s); }
    b.appendChild(tx); b.addEventListener('click', onClick); row.appendChild(b);
    if (onEdit) { const d = document.createElement('button'); d.className = 'pdel pedit'; d.type = 'button'; d.textContent = '✏️'; d.setAttribute('aria-label', t('edit')); d.addEventListener('click', onEdit); row.appendChild(d); }
    if (onDel) { const d = document.createElement('button'); d.className = 'pdel'; d.type = 'button'; d.textContent = '✕'; d.setAttribute('aria-label', t('del')); d.addEventListener('click', onDel); row.appendChild(d); }
    return row;
  }
  function render() {
    $('loginTitle').textContent = t('title'); $('loginSub').textContent = t('sub');
    $('loginLang').textContent = lang === 'zh' ? 'EN' : '中';
    $('loginPrivacy').replaceChildren(privacyLink());
    const cr = $('cloudRow'); cr.innerHTML = '';
    if (acctOn) accountRow(cr);
    getCloud().then((c) => {
      if (!c) return;
      cr.innerHTML = ''; if (acctOn) accountRow(cr);
      const nick = ls.get('puffy-cloudnick:' + (c && c.uid)) || (c && c.name);
      if (c) cr.appendChild(btn('☁️', t('cloud') + (nick ? '（' + nick + '）' : ''), t('cloudSub'), () => pick('cloud'), null,
        () => showForm({ title: t('edit'), name: nick || '', noEmoji: true, onSave: (n) => { ls.set('puffy-cloudnick:' + c.uid, n); render(); } })));
    });
    const list = $('plist'); list.innerHTML = '';
    // with Puffy accounts on, players on this device fold into one small link (unless some already exist)
    const mvRow = () => {
      const mv = document.createElement('div'); mv.className = 'pmove';
      const ex = document.createElement('button'); ex.type = 'button'; ex.textContent = t('moveOut'); ex.addEventListener('click', showExport);
      const im = document.createElement('button'); im.type = 'button'; im.textContent = t('moveIn'); im.addEventListener('click', showImport);
      if (prof.list.length) mv.appendChild(ex);
      mv.appendChild(im); return mv;
    };
    if (acctOn && !prof.list.length && !localOpen) {
      const more = document.createElement('button'); more.type = 'button'; more.className = 'plink pmore'; more.textContent = t('noAcct');
      more.addEventListener('click', () => { localOpen = true; render(); });
      list.appendChild(more); list.appendChild(mvRow()); return;
    }
    const h = document.createElement('h3'); h.textContent = t('local'); list.appendChild(h);
    if (!prof.list.length) { const p = document.createElement('p'); p.className = 'pempty'; p.textContent = t('empty'); list.appendChild(p); }
    for (const p of prof.list) {
      const d = ls.get(SAVE + ':' + p.id);
      const sub = d ? '🪙 ' + (typeof d.coins === 'number' ? d.coins : Math.floor(Number(d.hearts) || 0) * 10) : '';
      list.appendChild(btn(p.em, p.name, sub, () => pick(p.id), () => confirmDel(p),
        () => showForm({ title: t('edit'), name: p.name, em: p.em, onSave: (n, em) => {
          p.name = n; p.em = em; ls.set(PKEY, prof);
          const d = ls.get(SAVE + ':' + p.id); if (d) { d.nick = n; ls.set(SAVE + ':' + p.id, d); }
          render();
        } })));
    }
    const add = document.createElement('button'); add.className = 'padd'; add.type = 'button'; add.textContent = t('add');
    add.addEventListener('click', showAdd); list.appendChild(add);
    // moving progress to another site or device: export / import a code
    list.appendChild(mvRow());
  }
  let localOpen = false;
  // ----- export / import (a code with every local player's name, emoji and save, chat history left out) -----
  const b64 = { enc: (str) => btoa(unescape(encodeURIComponent(str))), dec: (b) => decodeURIComponent(escape(atob(b))) };
  function moveForm(tip, text, onOk, okLabel) {
    const list = $('plist'); list.innerHTML = ''; $('cloudRow').innerHTML = '';
    const f = document.createElement('div'); f.className = 'paddform';
    const p = document.createElement('p'); p.className = 'pq'; p.textContent = tip; f.appendChild(p);
    const ta = document.createElement('textarea'); ta.className = 'pcode'; ta.value = text || ''; ta.rows = 5; ta.spellcheck = false; f.appendChild(ta);
    const row = document.createElement('div'); row.className = 'prow2';
    const no = document.createElement('button'); no.type = 'button'; no.textContent = t('close'); no.addEventListener('click', render);
    const yes = document.createElement('button'); yes.type = 'button'; yes.className = 'primary'; yes.textContent = okLabel;
    yes.addEventListener('click', () => onOk(ta, yes));
    row.appendChild(no); row.appendChild(yes); f.appendChild(row); list.appendChild(f);
    return ta;
  }
  function showExport() {
    if (!prof.list.length) { $('loginMsg').textContent = t('moveNone'); return; }
    const players = prof.list.map((p) => { const d = ls.get(SAVE + ':' + p.id) || {}; const c = Object.assign({}, d); delete c.chat; return { name: p.name, em: p.em, data: c }; });
    const code = 'PUFFY1:' + b64.enc(JSON.stringify({ v: 1, players }));
    const ta = moveForm(t('moveOutTip'), code, (ta, btn) => {
      ta.focus(); ta.select();
      const ok = () => { btn.textContent = t('copied'); setTimeout(() => { btn.textContent = t('copy'); }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(ok, () => { try { document.execCommand('copy'); } catch (e) {} ok(); });
      else { try { document.execCommand('copy'); } catch (e) {} ok(); }
    }, t('copy'));
    ta.readOnly = true;
  }
  function showImport() {
    moveForm(t('moveInTip'), '', (ta) => {
      try {
        const raw = ta.value.trim().replace(/\s+/g, '');
        if (!raw.startsWith('PUFFY1:')) throw new Error('prefix');
        const obj = JSON.parse(b64.dec(raw.slice(7)));
        const players = (obj && Array.isArray(obj.players) ? obj.players : []).filter((x) => x && typeof x.name === 'string' && x.data && typeof x.data === 'object').slice(0, 20);
        if (!players.length) throw new Error('empty');
        let n = 0;
        for (const x of players) {
          const id = 'p' + Date.now().toString(36) + (n++);
          const name = x.name.slice(0, 12) || t('me'), em = EMO.includes(x.em) ? x.em : EMO[0];
          prof.list.push({ id, name, em }); ls.set(SAVE + ':' + id, x.data);
        }
        ls.set(PKEY, prof); render(); $('loginMsg').textContent = t('importOk').replace('{n}', n);
      } catch (e) { $('loginMsg').textContent = t('importBad'); }
    }, t('moveIn'));
  }
  function confirmDel(p) {
    const list = $('plist'); list.innerHTML = '';
    const q = document.createElement('p'); q.className = 'pq'; q.textContent = t('delQ').replace('{n}', p.name); list.appendChild(q);
    const row = document.createElement('div'); row.className = 'prow2';
    const no = document.createElement('button'); no.type = 'button'; no.textContent = t('cancel'); no.addEventListener('click', render);
    const yes = document.createElement('button'); yes.type = 'button'; yes.className = 'primary'; yes.textContent = t('del');
    yes.addEventListener('click', async () => {
      // the friends feature may have put this player online too (js/friends.js)
      const KEY = 'puffy-online:' + p.id, on = ls.get(KEY);
      if (acctOn && on && on.id) {
        yes.disabled = true; $('loginMsg').textContent = t('acctLoading');
        const d = ls.get(SAVE + ':' + p.id);
        try { C.useAccount(false); await C.token(); if (C.uid() === on.uid) await C.deletePlayers((d && d.visitLog && d.visitLog.ids) || [], on.id); }
        catch (e) { $('loginMsg').textContent = t('delFail'); yes.disabled = false; return; }
        $('loginMsg').textContent = '';
      }
      prof.list = prof.list.filter((x) => x.id !== p.id); ls.set(PKEY, prof); ls.del(SAVE + ':' + p.id); ls.del(KEY); render();
    });
    row.appendChild(no); row.appendChild(yes); list.appendChild(row);
  }
  function showAdd() {
    showForm({ title: '', name: '', em: EMO[prof.list.length % EMO.length], okLabel: t('ok'), onSave: (name, em) => {
      const id = 'p' + Date.now().toString(36);
      prof.list.push({ id, name, em }); ls.set(PKEY, prof); pick(id);
    } });
  }
  function showForm(o) {
    const list = $('plist'); list.innerHTML = ''; $('cloudRow').innerHTML = '';
    let em = o.em;
    const f = document.createElement('form'); f.className = 'paddform';
    if (o.title) { const h = document.createElement('h3'); h.textContent = o.title; f.appendChild(h); }
    const inp = document.createElement('input'); inp.id = 'pname'; inp.maxLength = 12; inp.placeholder = t('name'); inp.autocomplete = 'off'; inp.value = o.name || ''; f.appendChild(inp);
    if (!o.noEmoji) {
      const er = document.createElement('div'); er.className = 'pemos';
      for (const x of EMO) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = x; if (x === em) b.className = 'on';
        b.addEventListener('click', () => { em = x; er.querySelectorAll('button').forEach((y) => y.classList.remove('on')); b.classList.add('on'); });
        er.appendChild(b);
      }
      f.appendChild(er);
    }
    const row = document.createElement('div'); row.className = 'prow2';
    const no = document.createElement('button'); no.type = 'button'; no.textContent = t('cancel'); no.addEventListener('click', render);
    const yes = document.createElement('button'); yes.type = 'submit'; yes.className = 'primary'; yes.textContent = o.okLabel || t('save');
    row.appendChild(no); row.appendChild(yes); f.appendChild(row);
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const name = inp.value.trim(); if (!name) { inp.focus(); return; }
      o.onSave(name, em);
    });
    list.appendChild(f); setTimeout(() => { inp.focus(); inp.select(); }, 50);
  }
  $('loginLang').addEventListener('click', () => { lang = lang === 'zh' ? 'en' : 'zh'; ls.set('puffy-lang', lang); render(); });
  { const sv = PuffyArt.build(); sv.removeAttribute('class'); sv.setAttribute('viewBox', '40 0 290 270'); PuffyArt.setOutfit(sv, { body: 'sweater', head: 'santahat' }); $('loginPuffy').appendChild(sv); }

  const cur = ss.get('puffy-cur');
  if (cur === 'cloud') { box.classList.add('on'); render(); pickCloud(); }
  else if (cur === 'account' && acctOn && C.account) pickAccount();
  else if (cur && prof.list.some((x) => x.id === cur)) pick(cur);
  else { box.classList.add('on'); render(); }
})();
