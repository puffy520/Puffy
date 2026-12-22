// ============================================================================
// Cloud: sign-in and database access for Puffy, through Firebase's REST API
// (no Firebase SDK). Used by js/login.js (Puffy accounts, cloud saves) and
// js/friends.js (friends, visits).
//
// Two kinds of sign-in:
//   - account:   a Puffy account (name or email + password). Progress is saved
//                in saves/{uid} and the friends ID follows the account.
//   - anonymous: players on this device without an account, used only for friends.
//
// Settings: js/firebase-config.js. Security rules: firestore.rules.
// ============================================================================
window.PuffyCloud = (() => {
  const CFG = window.PUFFY_FIREBASE || null;
  const enabled = !!(CFG && CFG.apiKey && CFG.projectId);
  const EMU = (CFG && CFG.emulator) || {};
  const AUTH = (EMU.auth ? EMU.auth + '/' : 'https://') + 'identitytoolkit.googleapis.com/v1';
  const TOKEN = (EMU.auth ? EMU.auth + '/' : 'https://') + 'securetoken.googleapis.com/v1';
  const DOCS = enabled ? 'projects/' + CFG.projectId + '/databases/(default)/documents' : '';
  const FS = (EMU.firestore || 'https://firestore.googleapis.com') + '/v1/' + DOCS;
  // Accounts made with a plain name get a made-up email (Firebase needs one). The domain must be one nobody
  // else can own, because whoever receives its mail could reset those passwords: this is the project's own
  // Firebase address. OLD_NAME_DOMAIN was used before that and can be bought; migrate() moves accounts off it.
  const NAME_DOMAIN = (enabled ? CFG.projectId : 'puffy') + '.firebaseapp.com';
  const OLD_NAME_DOMAIN = 'player.puffy.app';

  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  async function post(url, body, token, form) {
    const r = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: form ? body : JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; e.code = (j.error && j.error.message) || ''; throw e; }
    return j;
  }

  // ---------------------------------------------------------------- auth ----
  // A session is { uid, idToken, refreshToken, exp, email? } kept in localStorage.
  const ANON_KEY = 'puffy-fb-auth', ACCT_KEY = 'puffy-fb-account';
  let mode = 'anon'; // which session the database calls use: 'anon' or 'account'
  const sessions = { anon: ls.get(ANON_KEY), account: ls.get(ACCT_KEY) };
  const keyOf = (m) => (m === 'account' ? ACCT_KEY : ANON_KEY);
  const pending = {};
  function keep(m, j, email) {
    sessions[m] = {
      uid: j.localId || j.user_id, idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token,
      exp: Date.now() + Number(j.expiresIn || j.expires_in || 3600) * 1000, email: email || (sessions[m] && sessions[m].email) || j.email || '',
    };
    ls.set(keyOf(m), sessions[m]);
    return sessions[m];
  }
  function token(m = mode) {
    const s = sessions[m];
    if (s && s.idToken && s.exp - 60000 > Date.now()) return Promise.resolve(s.idToken);
    if (!pending[m]) {
      pending[m] = (async () => {
        if (s && s.refreshToken) {
          try {
            const j = await post(TOKEN + '/token?key=' + CFG.apiKey, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refreshToken), null, true);
            return keep(m, j).idToken;
          } catch (e) {
            if (!e.status || e.status >= 500) throw e;
            if (m === 'account') { signOut(); throw new Error('SIGNED_OUT'); }
          }
        }
        if (m === 'account') throw new Error('SIGNED_OUT');
        const j = await post(AUTH + '/accounts:signUp?key=' + CFG.apiKey, { returnSecureToken: true });
        return keep('anon', j).idToken;
      })().finally(() => { delete pending[m]; });
    }
    return pending[m];
  }
  const toEmail = (login) => { const x = String(login || '').trim().toLowerCase(); return x.includes('@') ? x : x + '@' + NAME_DOMAIN; };
  const onDomain = (email, d) => (email || '').endsWith('@' + d);
  const isName = (email) => onDomain(email, NAME_DOMAIN) || onDomain(email, OLD_NAME_DOMAIN);
  const displayLogin = (email) => isName(email) ? email.slice(0, email.lastIndexOf('@')) : (email || '');
  const oldEmail = (login) => String(login || '').trim().toLowerCase() + '@' + OLD_NAME_DOMAIN;
  async function signUp(login, password) {
    const email = toEmail(login);
    if (!String(login).includes('@')) {
      // the name may still belong to an account on the old domain (Firebase only tells when email enumeration protection is off)
      const q = await post(AUTH + '/accounts:createAuthUri?key=' + CFG.apiKey, { identifier: oldEmail(login), continueUri: 'http://localhost' }).catch(() => null);
      if (q && q.registered) { const e = new Error('EMAIL_EXISTS'); e.status = 400; e.code = 'EMAIL_EXISTS'; throw e; }
    }
    const j = await post(AUTH + '/accounts:signUp?key=' + CFG.apiKey, { email, password, returnSecureToken: true });
    return keep('account', j, email);
  }
  async function signIn(login, password) {
    const email = toEmail(login);
    const go = (em) => post(AUTH + '/accounts:signInWithPassword?key=' + CFG.apiKey, { email: em, password, returnSecureToken: true });
    try { return keep('account', await go(email), email); }
    catch (e) {
      if (String(login).includes('@') || !/INVALID_LOGIN|EMAIL_NOT_FOUND|INVALID_PASSWORD/.test(e.code || '')) throw e;
      const old = oldEmail(login), j = await go(old);
      keep('account', j, old); await migrate(true);
      return sessions.account;
    }
  }
  // Moves a name account from OLD_NAME_DOMAIN to NAME_DOMAIN (same uid, password and progress). Firebase refuses
  // while "Email enumeration protection" is on; the account then stays as it is and this tries again another day.
  const MIG_KEY = 'puffy-mig-tried';
  async function migrate(now) {
    const s = sessions.account; if (!s || !onDomain(s.email, OLD_NAME_DOMAIN)) return false;
    if (!now && Date.now() - (ls.get(MIG_KEY) || 0) < 86400000) return false;
    ls.set(MIG_KEY, Date.now());
    try {
      const email = displayLogin(s.email) + '@' + NAME_DOMAIN;
      const j = await post(AUTH + '/accounts:update?key=' + CFG.apiKey, { idToken: await token('account'), email, returnSecureToken: true });
      if (sessions.account && sessions.account.uid === j.localId && j.idToken) keep('account', j, email);
      return true;
    } catch (e) { return false; }
  }
  function resetPassword(email) { return post(AUTH + '/accounts:sendOobCode?key=' + CFG.apiKey, { requestType: 'PASSWORD_RESET', email: toEmail(email) }); }
  function signOut() { sessions.account = null; ls.del(ACCT_KEY); if (mode === 'account') mode = 'anon'; }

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
  const fields = (o) => enc(o).mapValue.fields;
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
  const full = (path) => DOCS + '/' + path;

  async function api(method, path, body) {
    const tk = await token(), text = body ? JSON.stringify(body) : undefined;
    const r = await fetch(FS + path, {
      method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: text, keepalive: !!text && text.length < 20000, // lets a save finish while the page is closing
    });
    if (r.status === 404 && method === 'GET') return null;
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return j;
  }
  const getDoc = async (path) => { const d = await api('GET', '/' + path); return d ? docOut(d) : null; };
  const commit = (writes) => api('POST', ':commit', { writes });
  async function query(parent, sq) {
    const rows = await api('POST', (parent ? '/' + parent : '') + ':runQuery', { structuredQuery: sq });
    return rows.filter((r) => r.document).map((r) => docOut(r.document));
  }
  async function getMany(paths) {
    if (!paths.length) return [];
    const rows = await api('POST', ':batchGet', { documents: paths.map(full) });
    const map = {}; for (const r of rows) if (r.found) { const d = docOut(r.found); map[r.found.name.slice(DOCS.length + 1)] = d; }
    return paths.map((p) => map[p]).filter(Boolean);
  }
  const serverTime = (field) => ({ fieldPath: field, setToServerValue: 'REQUEST_TIME' });

  // --------------------------------------------------------- cloud saves ----
  // saves/{uid}: { state: JSON text of the game save, at: server time, login }
  async function loadSave() {
    const s = sessions.account; if (!s || mode !== 'account') throw new Error('SIGNED_OUT');
    const d = await getDoc('saves/' + s.uid);
    return d ? { state: d.state ? JSON.parse(d.state) : null, at: d.at || 0 } : null;
  }
  async function writeSave(state) {
    const s = sessions.account; if (!s || mode !== 'account') throw new Error('SIGNED_OUT');
    const r = await commit([{ update: { name: full('saves/' + s.uid), fields: fields({ state: JSON.stringify(state), login: displayLogin(s.email) }) }, updateTransforms: [serverTime('at')] }]);
    const tr = r.writeResults && r.writeResults[0] && r.writeResults[0].transformResults;
    return tr && tr[0] ? Date.parse(tr[0].timestampValue) : Date.now();
  }

  // ------------------------------------------------------------ deleting ----
  // Everything the signed-in user has in players/: their player, the visits they received, and the visits they
  // left with the players in `known` (IDs). A visit left with anyone else can only be removed by that player.
  // With onlyId, just that player (local players on one device share a sign-in).
  async function deletePlayers(known, onlyId) {
    const all = await query('', { from: [{ collectionId: 'players' }], where: { fieldFilter: { field: { fieldPath: 'owner' }, op: 'EQUAL', value: enc(sessions[mode].uid) } }, limit: 50 });
    const drop = (path) => commit([{ delete: full(path) }]);
    for (const p of all.filter((x) => !onlyId || x.id === onlyId)) {
      const ids = new Set([...(p.friends || []), ...(known || [])]);
      for (;;) {
        const got = await query('players/' + p.id, { from: [{ collectionId: 'visits' }], limit: 100 });
        for (const v of got) { ids.add(v.id); await drop('players/' + p.id + '/visits/' + v.id); }
        if (got.length < 100) break;
      }
      await Promise.all([...ids].filter((id) => /^[A-HJ-NP-Z2-9]{6}$/.test(id)).map((id) => drop('players/' + id + '/visits/' + p.id).catch(() => {})));
      await drop('players/' + p.id);
    }
  }
  // Firebase only deletes an account that signed in moments ago, so the password is asked again first.
  async function checkPassword(password) {
    const { uid, email } = sessions.account;
    const j = await post(AUTH + '/accounts:signInWithPassword?key=' + CFG.apiKey, { email, password, returnSecureToken: true });
    if (j.localId !== uid) throw new Error('SIGNED_OUT');
    keep('account', j, email); mode = 'account';
  }
  async function deleteAccount(known) {
    await deletePlayers(known);
    await commit([{ delete: full('saves/' + sessions.account.uid) }]);
    await post(AUTH + '/accounts:delete?key=' + CFG.apiKey, { idToken: await token('account') });
    signOut();
  }

  return {
    enabled, ls, deletePlayers, checkPassword, deleteAccount,
    get mode() { return mode; }, useAccount(on) { mode = on && sessions.account ? 'account' : 'anon'; },
    get account() { return sessions.account ? { uid: sessions.account.uid, email: sessions.account.email, login: displayLogin(sessions.account.email), byName: isName(sessions.account.email) } : null; },
    uid() { const s = sessions[mode]; return s && s.uid; },
    token, signUp, signIn, signOut, migrate, resetPassword, displayLogin,
    enc, fields, getDoc, commit, query, getMany, full, serverTime,
    loadSave, writeSave,
  };
})();
