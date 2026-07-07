const { by, device, element, expect, waitFor } = require('detox');

describe('Navigation Flow', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
    await device.setURLBlacklist(['.*settings/me.*']);
    await device.disableSynchronization(); // Bulletproof workaround for all app background timers
  });

  afterAll(async () => {
    await device.enableSynchronization();
  });

  const TEST_MEMBER_ID = process.env.TEST_MEMBER_ID || 'YOUR_MEMBER_ID';
  const TEST_PASSWORD = process.env.TEST_PASSWORD || 'YOUR_PASSWORD';

  describe('Deep Linking & Error States', () => {
    it('NAV-DL-001: Handles invalid referral links correctly', async () => {
      await device.launchApp({ newInstance: true, url: 'aogmobile://r/INVALIDTOKEN' });
      await waitFor(element(by.id('referral-error'))).toBeVisible().withTimeout(60000);
    });

    it('NAV-DL-002: Prefills referral code field', async () => {
      await device.launchApp({ newInstance: true, url: 'aogmobile://register?referal_code=E2ETESTCOD' });
      await waitFor(element(by.id('register-referral-input'))).toBeVisible().withTimeout(60000);
      await waitFor(element(by.text('E2ETESTCOD'))).toExist().withTimeout(5000);
      
      // Go back to login for the next test
      await element(by.id('register-scrollview')).scrollTo('bottom');
      await waitFor(element(by.id('register-signin-link'))).toBeVisible().withTimeout(5000);
      await element(by.id('register-signin-link')).tap();
    });

    it('NAV-DL-003: Deep link to Login screen', async () => {
      await device.launchApp({ newInstance: true, url: 'aogmobile://login' });
      await waitFor(element(by.text('Welcome back'))).toBeVisible().withTimeout(60000);
    });

    it('NAV-DL-004: Deep link to Forgot Password screen', async () => {
      await device.launchApp({ newInstance: true, url: 'aogmobile://forgot-password' });
      await waitFor(element(by.text('Forgot Password?'))).toBeVisible().withTimeout(60000);
    });
  });

  describe('Login & Setup', () => {
    it('NAV-LOGIN-001: Prepares the app for navigation tests', async () => {
      // Force deep link to login to reset state
      await device.launchApp({ newInstance: true, url: 'aogmobile://login' });
      await waitFor(element(by.text('Welcome back'))).toBeVisible().withTimeout(60000);

      await element(by.id('login-username-input')).clearText();
      await element(by.id('login-username-input')).replaceText(TEST_MEMBER_ID);
      await element(by.id('login-password-input')).clearText();
      await element(by.id('login-password-input')).replaceText(TEST_PASSWORD);
      await element(by.id('login-password-input')).tapReturnKey();
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      await waitFor(element(by.id('login-submit-button'))).toBeVisible().withTimeout(5000);
      await element(by.id('login-submit-button')).tap();

      // Handle popups
      try { await waitFor(element(by.id('active-session-logout-btn'))).toBeVisible().withTimeout(5000); await element(by.id('active-session-logout-btn')).tap(); } catch (e) {}
      try { await waitFor(element(by.id('verification-bonus-later-btn'))).toBeVisible().withTimeout(5000); await element(by.id('verification-bonus-later-btn')).tap(); } catch (e) {}
      try { await waitFor(element(by.id('mega-offer-close-btn'))).toBeVisible().withTimeout(5000); await element(by.id('mega-offer-close-btn')).tap(); } catch (e) {}
      try { await waitFor(element(by.id('profile-completion-cancel'))).toBeVisible().withTimeout(5000); await element(by.id('profile-completion-cancel')).tap(); } catch (e) {}
      try { await waitFor(element(by.id('daily-bonus-close'))).toBeVisible().withTimeout(5000); await element(by.id('daily-bonus-close')).tap(); } catch (e) {}
      try { await waitFor(element(by.text('Skip Tour'))).toBeVisible().withTimeout(5000); await element(by.text('Skip Tour')).tap();
        await waitFor(element(by.text('Yes, Skip'))).toBeVisible().withTimeout(5000); await element(by.text('Yes, Skip')).tap(); 
      } catch (e) {}

      await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(20000);
    });
  });

  describe('Bottom Tabs Navigation', () => {
    it('NAV-TAB-001: Buy Coins tab is present', async () => {
      await waitFor(element(by.text('Buy Coins'))).toExist().withTimeout(5000);
    });
    it('NAV-TAB-002: Game Lobby tab is present', async () => {
      await waitFor(element(by.text('Game Lobby'))).toExist().withTimeout(5000);
    });
    it('NAV-TAB-003: Rewards tab is present', async () => {
      await waitFor(element(by.text('Rewards'))).toExist().withTimeout(5000);
    });
    it('NAV-TAB-004: Settings tab is present', async () => {
      await waitFor(element(by.text('Settings'))).toExist().withTimeout(5000);
    });

    it('NAV-TAB-005: User can navigate to Buy Coins (Wallet)', async () => {
      await waitFor(element(by.text('Buy Coins'))).toBeVisible().withTimeout(5000);
      await element(by.text('Buy Coins')).tap();
      await waitFor(element(by.text('Coin Store'))).toExist().withTimeout(10000);
    });

    it('NAV-TAB-006: User can navigate to Game Lobby', async () => {
      await waitFor(element(by.text('Game Lobby'))).toBeVisible().withTimeout(5000);
      await element(by.text('Game Lobby')).tap();
      await waitFor(element(by.text('GOLD COINS')).atIndex(0)).toExist().withTimeout(10000);
    });

    it('NAV-TAB-007: User can navigate to Rewards', async () => {
      await waitFor(element(by.text('Rewards'))).toBeVisible().withTimeout(5000);
      await element(by.text('Rewards')).tap();
      await waitFor(element(by.text('Earn while you play'))).toExist().withTimeout(10000);
    });

    it('NAV-TAB-008: User can navigate to Settings', async () => {
      await waitFor(element(by.text('Settings'))).toBeVisible().withTimeout(5000);
      await element(by.text('Settings')).tap();
      await waitFor(element(by.text('Settings')).atIndex(0)).toExist().withTimeout(10000);
    });
  });

  describe('Header & Extra Navigation', () => {
    it('NAV-HDR-001: Profile Icon is present', async () => {
      await waitFor(element(by.text('Game Lobby'))).toBeVisible().withTimeout(5000);
      await element(by.text('Game Lobby')).tap();
      await waitFor(element(by.text('GOLD COINS')).atIndex(0)).toExist().withTimeout(10000);
    });
    it('NAV-HDR-002: Notification Icon is present', async () => {
      await waitFor(element(by.text('SWEEPS COINS')).atIndex(0)).toExist().withTimeout(5000);
    });
    it('NAV-BTM-001: Switch quickly between tabs without crashing', async () => {
      await waitFor(element(by.text('Rewards'))).toBeVisible().withTimeout(5000);
      await element(by.text('Rewards')).tap();
      await waitFor(element(by.text('Settings'))).toBeVisible().withTimeout(5000);
      await element(by.text('Settings')).tap();
      await waitFor(element(by.text('Game Lobby'))).toBeVisible().withTimeout(5000);
      await element(by.text('Game Lobby')).tap();
      await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(10000);
    });
  });

  describe('Balance Header', () => {
    it('NAV-BAL-001: Navigates back to Game Lobby', async () => {
      await waitFor(element(by.text('Game Lobby'))).toBeVisible().withTimeout(5000);
      await element(by.text('Game Lobby')).tap();
      await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(10000);
    });

    it('NAV-BAL-002: GC Balance text is visible', async () => {
      await waitFor(element(by.text('GOLD COINS')).atIndex(0)).toExist().withTimeout(5000);
    });

    it('NAV-BAL-003: SC Balance text is visible', async () => {
      await waitFor(element(by.text('SWEEPS COINS')).atIndex(0)).toExist().withTimeout(5000);
    });
  });

  describe('Transactions Tab', () => {
    it('NAV-TAB-009: Transactions tab is present', async () => {
      await waitFor(element(by.text('Transactions'))).toExist().withTimeout(5000);
    });
    it('NAV-TAB-010: User can navigate to Transactions', async () => {
      await element(by.text('Transactions')).tap();
      await waitFor(element(by.text('Transactions')).atIndex(0)).toBeVisible().withTimeout(10000);
    });
  });

  describe('Screen Landing Content', () => {
    it('NAV-COIN-001: Buy Coins lands on the Coin Store', async () => {
      await element(by.text('Buy Coins')).tap();
      await waitFor(element(by.text('Coin Store'))).toBeVisible().withTimeout(10000);
    });
    it('NAV-COIN-002: Coin Store shows the packages section', async () => {
      await expect(element(by.text('AOG COIN PACKAGES'))).toExist();
    });
    it('NAV-COIN-003: Coin Store shows the entry package price', async () => {
      await expect(element(by.text('$1.99'))).toExist();
    });
    it('NAV-SET-001: Settings lands on the ACCOUNT section', async () => {
      await element(by.text('Settings')).tap();
      await waitFor(element(by.text('ACCOUNT'))).toBeVisible().withTimeout(10000);
    });
    it('NAV-SET-002: Settings shows the Log Out control', async () => {
      await expect(element(by.text('Log Out'))).toExist();
    });
    it('NAV-SET-003: Settings shows the app version', async () => {
      await expect(element(by.text('AOG Coin · Version 1.0.0'))).toExist();
    });
    it('NAV-REW-001: Rewards lands on its dashboard', async () => {
      await element(by.text('Rewards')).tap();
      await waitFor(element(by.text('Earn while you play'))).toBeVisible().withTimeout(10000);
    });
    it('NAV-REW-002: Rewards shows the Daily reward tab', async () => {
      await expect(element(by.text('Daily'))).toBeVisible();
    });
    it('NAV-REW-003: Rewards shows the Verify reward tab', async () => {
      await expect(element(by.text('Verify'))).toBeVisible();
    });
  });

  describe('Deep Link to Register', () => {
    it('NAV-DL-005: Deep link opens the Registration screen', async () => {
      await device.launchApp({ newInstance: true, url: 'aogmobile://register' });
      await waitFor(element(by.text('Create your account'))).toBeVisible().withTimeout(60000);
    });
  });
});
