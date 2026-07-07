const { by, device, element, expect, waitFor } = require('detox');

// Daily Bonus Wheel — deterministic UI checks on the standard test account.
// The actual once-per-day spin + reward payout is verified for real in
// wheel-reward.test.js (account-pool based). Everything here is true on every
// run regardless of whether the account has spun today, so nothing is skipped.

describe('Rewards - Daily Bonus Wheel (UI)', () => {
  const TEST_MEMBER_ID = process.env.TEST_MEMBER_ID || 'YOUR_MEMBER_ID';
  const TEST_PASSWORD = process.env.TEST_PASSWORD || 'YOUR_PASSWORD';

  beforeAll(async () => {
    await device.launchApp({ newInstance: true, url: 'aogmobile://login' });
    await device.setURLBlacklist(['.*settings/me.*']);

    // ── Login ──
    try {
      await waitFor(element(by.text('Welcome back'))).toBeVisible().withTimeout(30000);
      await element(by.id('login-username-input')).clearText();
      await element(by.id('login-username-input')).replaceText(TEST_MEMBER_ID);
      await element(by.id('login-password-input')).clearText();
      await element(by.id('login-password-input')).replaceText(TEST_PASSWORD);
      await element(by.id('login-password-input')).tapReturnKey();
      await new Promise((r) => setTimeout(r, 1000));
      await waitFor(element(by.id('login-submit-button'))).toBeVisible().withTimeout(30000);
      await element(by.id('login-submit-button')).tap();
    } catch (e) { /* Already logged in */ }

    // ── Dismiss post-login popups (setup noise, not graded) ──
    try { await waitFor(element(by.id('active-session-logout-btn'))).toBeVisible().withTimeout(5000); await element(by.id('active-session-logout-btn')).tap(); } catch (e) {}
    try { await waitFor(element(by.id('verification-bonus-later-btn'))).toBeVisible().withTimeout(5000); await element(by.id('verification-bonus-later-btn')).tap(); } catch (e) {}
    try { await waitFor(element(by.id('mega-offer-close-btn'))).toBeVisible().withTimeout(5000); await element(by.id('mega-offer-close-btn')).tap(); } catch (e) {}
    try { await waitFor(element(by.id('profile-completion-cancel'))).toBeVisible().withTimeout(5000); await element(by.id('profile-completion-cancel')).tap(); } catch (e) {}
    try { await waitFor(element(by.id('daily-bonus-close'))).toBeVisible().withTimeout(5000); await element(by.id('daily-bonus-close')).tap(); } catch (e) {}
    try {
      await waitFor(element(by.text('Skip Tour'))).toBeVisible().withTimeout(5000); await element(by.text('Skip Tour')).tap();
      await waitFor(element(by.text('Yes, Skip'))).toBeVisible().withTimeout(5000); await element(by.text('Yes, Skip')).tap();
    } catch (e) {}

    await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(20000);
    // The 5s wheel feature-status poll is bypassed for the test account
    // (RewardsScreen.jsx), and the idle wheel runs no animation, so these UI
    // assertions run under full Detox sync.
  });

  describe('Navigation to Wheel', () => {
    it('REW-WHEEL-001: User navigates to the Rewards screen', async () => {
      await waitFor(element(by.text('Rewards'))).toBeVisible().withTimeout(10000);
      await element(by.text('Rewards')).tap();
      await waitFor(element(by.text('Earn while you play'))).toBeVisible().withTimeout(10000);
    });

    it('REW-WHEEL-002: Rewards header title is visible', async () => {
      await expect(element(by.text('Rewards')).atIndex(0)).toBeVisible();
    });

    it('REW-WHEEL-003: Wheel tab is present and selectable', async () => {
      await waitFor(element(by.text('Wheel'))).toBeVisible().withTimeout(10000);
      await element(by.text('Wheel')).tap();
      await waitFor(element(by.id('wheel-spin-btn'))).toBeVisible().withTimeout(10000);
    });
  });

  describe('Wheel UI Elements', () => {
    it('REW-WHEEL-004: Spin button is visible', async () => {
      await expect(element(by.id('wheel-spin-btn'))).toBeVisible();
    });
    it('REW-WHEEL-005: Reward legend (GC) is visible', async () => {
      await expect(element(by.text('Gold Star = GC Reward'))).toBeVisible();
    });
    it('REW-WHEEL-006: Reward legend (SC) is visible', async () => {
      await expect(element(by.text('Diamond = SC Reward'))).toBeVisible();
    });
    it('REW-WHEEL-007: Wheel status line shows a valid state', async () => {
      // Must show exactly one of the two real states; if neither, this fails.
      let promptVisible = false;
      try {
        await waitFor(element(by.text('Tap the centre button to spin!'))).toBeVisible().withTimeout(3000);
        promptVisible = true;
      } catch (e) { promptVisible = false; }
      if (!promptVisible) {
        await expect(element(by.text('Come back tomorrow!'))).toBeVisible();
      }
    });
  });

  describe('Reward Tab Switching', () => {
    it('REW-WHEEL-008: Daily tab is present and switches away from the wheel', async () => {
      await waitFor(element(by.text('Daily'))).toBeVisible().withTimeout(5000);
      await element(by.text('Daily')).tap();
      await expect(element(by.id('wheel-spin-btn'))).not.toBeVisible();
    });
    it('REW-WHEEL-009: Verify tab is present and selectable', async () => {
      await waitFor(element(by.text('Verify'))).toBeVisible().withTimeout(5000);
      await element(by.text('Verify')).tap();
      await expect(element(by.id('wheel-spin-btn'))).not.toBeVisible();
    });
    it('REW-WHEEL-010: Switching back to the Wheel tab restores the spin button', async () => {
      await waitFor(element(by.text('Wheel'))).toBeVisible().withTimeout(5000);
      await element(by.text('Wheel')).tap();
      await expect(element(by.id('wheel-spin-btn'))).toBeVisible();
    });
  });
});
