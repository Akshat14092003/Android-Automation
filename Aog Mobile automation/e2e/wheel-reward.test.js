const { by, device, element, expect, waitFor } = require('detox');
const { WHEEL_ACCOUNTS } = require('./config/wheel-accounts');

// ─────────────────────────────────────────────────────────────────────────────
// REAL daily-wheel reward-payout test.
//
// The wheel spins only once/day/account, so this rotates through a pool of
// accounts (e2e/config/wheel-accounts.js) and uses the first one that has NOT
// spun yet today, then performs a genuine spin → reward → dismiss → lock.
//
// It is NEVER skipped and NEVER a silent pass:
//   • If a fresh account is found, it spins for real and asserts the payout.
//   • If every pooled account already spun today, WHEEL-REWARD-001 FAILS (red).
//
// A non-test account has no isTestAccount polling bypass, so this suite runs
// with Detox synchronization disabled (login + perpetual spin animation).
// ─────────────────────────────────────────────────────────────────────────────

async function isVisible(matcher, timeout = 800) {
  try { await waitFor(element(matcher)).toBeVisible().withTimeout(timeout); return true; }
  catch (e) { return false; }
}

async function tapIfVisible(matcher, timeout = 1000) {
  try {
    await waitFor(element(matcher)).toBeVisible().withTimeout(timeout);
    await element(matcher).tap();
    return true;
  } catch (e) { return false; }
}

// Post-login popups (verification bonus, mega offer, app tour, daily bonus, …)
// mount at DIFFERENT times after login as their eligibility APIs resolve, so a
// one-shot dismiss races them. Instead, poll: each round dismiss whatever popup
// is currently up, then check for the lobby. Returns 'lobby' | 'profile-incomplete'
// | 'timeout'.
async function reachLobbyOrReason(timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isVisible(by.id('games-scroll-view'), 1500)) return 'lobby';
    // profile-completion modal's only exit logs the user out — unusable account.
    if (await isVisible(by.id('profile-completion-cancel'), 600)) return 'profile-incomplete';
    await tapIfVisible(by.id('active-session-logout-btn'));
    await tapIfVisible(by.id('verification-bonus-later-btn'));
    await tapIfVisible(by.id('mega-offer-close-btn'));
    await tapIfVisible(by.id('daily-bonus-close'));
    await tapIfVisible(by.text('Skip Tour'));
    await tapIfVisible(by.text('Yes, Skip'));
  }
  return 'timeout';
}

describe('Daily Bonus Wheel - Reward Payout (account pool)', () => {
  let chosen = null; // the account found un-spun today
  let triedCount = 0;

  // Each attempt reinstalls the app + logs in (~60-90s), so cap how many pool
  // accounts we walk per run and give the hook generous time.
  const MAX_TRIES = Math.min(WHEEL_ACCOUNTS.length, 6);

  beforeAll(async () => {
    for (let i = 0; i < MAX_TRIES; i++) {
      const acct = WHEEL_ACCOUNTS[i];
      triedCount += 1;
      console.log(`[WHEEL] (${i + 1}/${MAX_TRIES}) trying ${acct.username} …`);

      // Fresh install per account so the previous session never persists.
      await device.launchApp({ delete: true, newInstance: true, url: 'aogmobile://login' });
      await device.setURLBlacklist(['.*settings/me.*']);
      // Disable sync only AFTER the app is launched/connected — a non-test
      // account has no polling bypass, and the spin runs a perpetual animation.
      await device.disableSynchronization();

      try {
        await waitFor(element(by.text('Welcome back'))).toBeVisible().withTimeout(30000);
      } catch (e) { console.log(`[WHEEL]   x ${acct.username}: login screen never appeared`); continue; }

      await element(by.id('login-username-input')).clearText();
      await element(by.id('login-username-input')).replaceText(acct.username);
      await element(by.id('login-password-input')).clearText();
      await element(by.id('login-password-input')).replaceText(acct.password);
      await element(by.id('login-password-input')).tapReturnKey();
      await new Promise((r) => setTimeout(r, 1000));
      try { await element(by.id('login-submit-button')).tap(); } catch (e) {}

      // Poll-and-dismiss popups (verification bonus, mega offer, tour, …) until
      // the lobby appears — they mount at varying times after login.
      const reached = await reachLobbyOrReason(60000);
      if (reached === 'profile-incomplete') {
        console.log(`[WHEEL]   x ${acct.username}: profile incomplete (profile-completion modal) — skipping`);
        continue;
      }
      if (reached !== 'lobby') {
        console.log(`[WHEEL]   x ${acct.username}: never reached the lobby (${reached})`);
        continue;
      }

      // Navigate to Rewards → Wheel. The Wheel tab renders only AFTER the
      // daily-bonus-wheel/feature-status query resolves (RewardsScreen defaults
      // to the Daily tab until then). Sync is disabled here, so Detox won't wait
      // for that network call — wait for the Wheel tab explicitly before tapping.
      try {
        await element(by.text('Rewards')).tap();
        await waitFor(element(by.text('Earn while you play'))).toBeVisible().withTimeout(10000);
        await waitFor(element(by.text('Wheel'))).toBeVisible().withTimeout(20000);
        await element(by.text('Wheel')).tap();
        await waitFor(element(by.id('wheel-spin-btn'))).toBeVisible().withTimeout(15000);
      } catch (e) { console.log(`[WHEEL]   x ${acct.username}: Rewards->Wheel tab not available (feature still off after 20s?)`); continue; }

      // Is this account still un-spun today?
      let spun = false;
      try {
        await waitFor(element(by.text('Come back tomorrow!'))).toBeVisible().withTimeout(3000);
        spun = true;
      } catch (e) { spun = false; }

      if (!spun) {
        chosen = acct;
        console.log(`[WHEEL]   OK ${acct.username} is UN-SPUN — using it for the reward test.`);
        break;
      }
      console.log(`[WHEEL]   . ${acct.username} already spun today — trying next`);
    }

    if (!chosen) {
      console.error(`[WHEEL-REWARD] No usable un-spun account across ${triedCount} attempt(s) (cap ${MAX_TRIES}).`);
    }
  }, 600000);

  afterAll(async () => {
    try { await device.enableSynchronization(); } catch (e) {}
  });

  it('WHEEL-REWARD-001: An un-spun account is available in the pool', async () => {
    if (!chosen) {
      throw new Error(
        `No un-spun wheel account available — all ${WHEEL_ACCOUNTS.length} pooled account(s) have already spun today. ` +
        `Add fresh accounts to e2e/config/wheel-accounts.js (or set $env:WHEEL_ACCOUNTS).`,
      );
    }
    await expect(element(by.id('wheel-spin-btn'))).toBeVisible();
  });

  it('WHEEL-REWARD-002: PRECONDITION — wheel has not been spun yet', async () => {
    await expect(element(by.text('Tap the centre button to spin!'))).toBeVisible();
  });

  it('WHEEL-REWARD-003: Spinning produces a reward popup', async () => {
    await element(by.id('wheel-spin-btn')).tap();
    // Pre-spin loop + ~4s landing decel, then the reward popup mounts WITH a
    // confetti animation. The confetti keeps the view tree animating, so
    // toBeVisible (which needs a focus-stable root) flakes — assert the popup's
    // close button EXISTS instead (presence check, unaffected by animation).
    await waitFor(element(by.id('daily-bonus-close'))).toExist().withTimeout(30000);
  });

  it('WHEEL-REWARD-004: Reward popup shows a win or better-luck message', async () => {
    let win = false;
    try {
      await waitFor(element(by.text('Congratulations!'))).toExist().withTimeout(5000);
      win = true;
    } catch (e) { win = false; }
    if (!win) {
      await waitFor(element(by.text('Better Luck Next Time'))).toExist().withTimeout(5000);
    }
  });

  it('WHEEL-REWARD-005: Dismissing the popup locks the wheel for the day', async () => {
    // Let the confetti animation finish so the tap isn't blocked waiting for a
    // focus-stable root, then dismiss and confirm the wheel locked for the day.
    await new Promise((r) => setTimeout(r, 4000));
    await element(by.id('daily-bonus-close')).tap();
    await waitFor(element(by.text('Come back tomorrow!'))).toBeVisible().withTimeout(10000);
  });
});
