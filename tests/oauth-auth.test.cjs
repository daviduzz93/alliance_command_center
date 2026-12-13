const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE_DIR = path.join(__dirname, '..', 'site');

function loadI18n() {
  const ctx = { window: {}, document: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(SITE_DIR, 'app-i18n.js'), 'utf8'), ctx);
  return ctx.ACC_APP_DICT;
}

function makeEl(id = '', tag = 'div') {
  const cls = new Set();
  const attrs = new Map();
  const el = {
    id,
    tagName: tag.toUpperCase(),
    children: [],
    dataset: {},
    value: '',
    textContent: '',
    innerHTML: '',
    disabled: false,
    classList: {
      add: (...c) => c.forEach(x => cls.add(x)),
      remove: (...c) => c.forEach(x => cls.delete(x)),
      toggle: (c, force) => (force === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : (force ? cls.add(c) : cls.delete(c))),
      contains: c => cls.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: k => attrs.get(k) ?? null,
    hasAttribute: k => attrs.has(k),
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); },
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => []
  };
  return el;
}

function buildOAuthHarness({ providers = ['google', 'discord'], signInWithOAuth, redirectUrl = 'https://acc-test.pages.dev', origin = 'https://acc-test.pages.dev', lang = 'it', user = null } = {}) {
  const dict = loadI18n();
  const els = new Map([
    ['oauth-auth-section', makeEl('oauth-auth-section')],
    ['oauth-providers', makeEl('oauth-providers')],
    ['auth-msg', makeEl('auth-msg', 'p')],
    ['recovery-form', makeEl('recovery-form', 'form')],
    ['forgot-password', makeEl('forgot-password', 'button')],
    ['login-form', makeEl('login-form', 'form')],
    ['register-form', makeEl('register-form', 'form')],
    ['show-login', makeEl('show-login', 'button')],
    ['show-register', makeEl('show-register', 'button')],
    ['account-oauth-notice', makeEl('account-oauth-notice', 'p')],
    ['account-email-form', makeEl('account-email-form', 'form')],
    ['account-password-form', makeEl('account-password-form', 'form')],
    ['account-security-divider', makeEl('account-security-divider', 'hr')]
  ]);

  const appSrc = fs.readFileSync(path.join(SITE_DIR, 'app.js'), 'utf8');
  const startIdx = appSrc.indexOf('function signupConfirmationRedirect()');
  const endIdx = appSrc.indexOf('function moveAllianceFlow(');
  assert.ok(startIdx > 0 && endIdx > startIdx, 'Expected OAuth helper section in site/app.js');
  const snippet = appSrc.slice(startIdx, endIdx);

  const ctx = {
    window: {
      APP_CONFIG: {
        AUTH_REDIRECT_URL: redirectUrl,
        AUTH_REDIRECT_VERIFIED: true,
        OAUTH_PROVIDERS: providers
      }
    },
    cfg: { AUTH_REDIRECT_VERIFIED: true },
    location: { origin },
    URL,
    dict,
    lang,
    user,
    sb: { auth: { signInWithOAuth: signInWithOAuth || (async () => ({ error: null })) } },
    t: k => dict[lang]?.[k] || dict.it[k] || k,
    $: id => els.get(id) || null,
    setMsg: (id, text, bad = false) => {
      const el = els.get(id);
      if (el) { el.textContent = text; el.classList.toggle('error', bad); }
    },
    document: {
      createElement: tag => makeEl('', tag),
      querySelectorAll: sel => (sel === '.oauth-btn' ? els.get('oauth-providers').children : [])
    }
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(snippet + '\nthis.__exports = { renderOAuthButtons, startOAuth, syncAccountSecurityUI, authTab, configuredOAuthProviders };', ctx);
  return { ...ctx.__exports, els, dict };
}

test('site/config.js configures Google and Discord OAuth providers', () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(SITE_DIR, 'config.js'), 'utf8'), ctx);
  assert.deepEqual(Array.from(ctx.window.APP_CONFIG.OAUTH_PROVIDERS), ['google', 'discord']);
});

test('OAuth buttons render for Google and Discord and invoke signInWithOAuth with verified redirectTo', async () => {
  const calls = [];
  const h = buildOAuthHarness({
    signInWithOAuth: async payload => {
      calls.push(payload);
      return { error: null };
    }
  });
  h.renderOAuthButtons();

  const section = h.els.get('oauth-auth-section');
  const buttons = h.els.get('oauth-providers').children;
  assert.equal(section.classList.contains('hidden'), false);
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].dataset.oauthProvider, 'google');
  assert.equal(buttons[1].dataset.oauthProvider, 'discord');

  await buttons[0].onclick();
  assert.equal(calls.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])), {
    provider: 'google',
    options: { redirectTo: 'https://acc-test.pages.dev/' }
  });
  assert.equal(buttons[0].disabled, true, 'Buttons stay disabled during redirect');
  assert.equal(buttons[1].disabled, true);
});

test('Disabled OAuth provider shows localized unavailable message and re-enables buttons', async () => {
  const h = buildOAuthHarness({
    lang: 'en',
    signInWithOAuth: async () => ({ error: { message: 'Unsupported provider: provider is not enabled' } })
  });
  h.renderOAuthButtons();
  const buttons = h.els.get('oauth-providers').children;

  await buttons[1].onclick();
  assert.equal(h.els.get('auth-msg').textContent, h.dict.en['oauth-unavailable']);
  assert.equal(h.els.get('auth-msg').classList.contains('error'), true);
  assert.equal(buttons[0].disabled, false);
  assert.equal(buttons[1].disabled, false);
});

test('Account Security hides email/password forms for OAuth-only users and keeps them for email users', () => {
  const h = buildOAuthHarness({ lang: 'it' });

  h.syncAccountSecurityUI({ app_metadata: { provider: 'discord', providers: ['discord'] } });
  assert.equal(h.els.get('account-oauth-notice').classList.contains('hidden'), false);
  assert.match(h.els.get('account-oauth-notice').textContent, /Discord/);
  assert.equal(h.els.get('account-email-form').classList.contains('hidden'), true);
  assert.equal(h.els.get('account-password-form').classList.contains('hidden'), true);
  assert.equal(h.els.get('account-security-divider').classList.contains('hidden'), true);

  h.syncAccountSecurityUI({ app_metadata: { provider: 'email', providers: ['email'] } });
  assert.equal(h.els.get('account-oauth-notice').classList.contains('hidden'), true);
  assert.equal(h.els.get('account-email-form').classList.contains('hidden'), false);
  assert.equal(h.els.get('account-password-form').classList.contains('hidden'), false);
  assert.equal(h.els.get('account-security-divider').classList.contains('hidden'), false);
});

test('site/app.js handles both query and hash OAuth callbacks and cleans callback URL params', () => {
  const appSrc = fs.readFileSync(path.join(SITE_DIR, 'app.js'), 'utf8');
  assert.match(appSrc, /new URLSearchParams\(location\.search\)/, 'Must inspect location.search for PKCE/error callbacks');
  assert.match(appSrc, /history\.replaceState\(null,"",location\.pathname\)/, 'Must clean callback query/hash params');
  assert.match(appSrc, /oauth-cancelled/, 'Must distinguish cancelled OAuth consent');
  assert.match(appSrc, /\$\("oauth-auth-section"\)\?\.classList\.add\("hidden"\)/, 'Must hide OAuth buttons during password recovery');
});
