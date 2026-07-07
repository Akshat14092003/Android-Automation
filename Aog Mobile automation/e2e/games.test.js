const { by, device, element, expect, waitFor } = require('detox');

describe('Games Flow', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
    await device.setURLBlacklist(['.*settings/me.*']);
  });

  const TEST_MEMBER_ID = process.env.TEST_MEMBER_ID || 'YOUR_MEMBER_ID';
  const TEST_PASSWORD = process.env.TEST_PASSWORD || 'YOUR_PASSWORD';

  describe('Login & Navigation to Lobby', () => {
    it('GAME-SETUP-001: Prepares the app for games tests', async () => {
      try {
        await waitFor(element(by.text('Welcome back'))).toBeVisible().withTimeout(30000);
      } catch (e) {
        return; // Already logged in, or on a different screen
      }

      await element(by.id('login-username-input')).clearText();
      await element(by.id('login-username-input')).replaceText(TEST_MEMBER_ID);
      await element(by.id('login-password-input')).clearText();
      await element(by.id('login-password-input')).replaceText(TEST_PASSWORD);
      await element(by.id('login-password-input')).tapReturnKey();
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      await waitFor(element(by.id('login-submit-button'))).toBeVisible().withTimeout(30000);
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
    });

    it('GAME-SETUP-002: User navigates to Game Lobby', async () => {
      await expect(element(by.id('games-scroll-view'))).toExist();
    });
  });

  describe('Game Search functionality', () => {
    it('GAME-SRCH-001: Search input is visible', async () => {
      await expect(element(by.id('games-search-input'))).toExist();
    });
    it('GAME-SRCH-002: User can type in search input', async () => {
      await element(by.id('games-search-input')).typeText('sweet');
      // Typing must surface the clear button — proves the input registered text.
      await waitFor(element(by.id('games-search-clear'))).toBeVisible().withTimeout(5000);
    });
    it('GAME-SRCH-003: Submitting search shows the matching game', async () => {
      await element(by.id('games-search-input')).tapReturnKey();
      await waitFor(element(by.text('Sweet Bonanza'))).toBeVisible().withTimeout(10000);
    });
    it('GAME-SRCH-004: Clear button is visible when searching', async () => {
      await expect(element(by.id('games-search-clear'))).toExist();
    });
    it('GAME-SRCH-005: Tapping clear resets the search input', async () => {
      await element(by.id('games-search-clear')).tap();
      // Should see all categories again
      await expect(element(by.id('games-filter-new'))).toExist();
    });
    it('GAME-SRCH-006: No-results search shows the empty state', async () => {
      await element(by.id('games-search-input')).typeText('zzzznosuchgame999');
      await element(by.id('games-search-input')).tapReturnKey();
      await waitFor(element(by.text('No games found'))).toBeVisible().withTimeout(10000);
      await expect(element(by.text('Try a different keyword'))).toBeVisible();
    });
    it('GAME-SRCH-007: Clearing the no-results search restores the lobby', async () => {
      await element(by.id('games-search-clear')).tap();
      await expect(element(by.id('games-filter-new'))).toExist();
    });
  });

  describe('Category Filters', () => {
    it('GAME-FLT-001: New category chip is visible and tappable', async () => {
      await expect(element(by.id('games-filter-new'))).toExist();
      await element(by.id('games-filter-new')).tap();
      await expect(element(by.text('New Games')).atIndex(0)).toBeVisible();
    });
    it('GAME-FLT-002: Hot category chip is visible and tappable', async () => {
      await expect(element(by.id('games-filter-hot'))).toExist();
      await element(by.id('games-filter-hot')).tap();
      await expect(element(by.text('Hot')).atIndex(0)).toBeVisible();
    });
    it('GAME-FLT-003: Shooter category chip is visible and tappable', async () => {
      await expect(element(by.id('games-filter-shooter'))).toExist();
      try { await element(by.id('games-filter-hot')).swipe('left', 'fast', 0.5); } catch(e) {}
      await element(by.id('games-filter-shooter')).tap();
      await expect(element(by.text('Fish & Crash')).atIndex(0)).toBeVisible();
    });
    it('GAME-FLT-004: All category chip clears filters', async () => {
      try { await element(by.id('games-filter-shooter')).swipe('right', 'fast', 0.5); } catch(e) {}
      await expect(element(by.id('games-filter-all'))).toExist();
      await element(by.id('games-filter-all')).tap();
    });
    it('GAME-FLT-005: Jackpot category chip is present and tappable', async () => {
      try { await element(by.id('games-filter-all')).swipe('left', 'fast', 0.6); } catch(e) {}
      await waitFor(element(by.id('games-filter-bigwins'))).toExist().withTimeout(5000);
      await element(by.id('games-filter-bigwins')).tap();
      await expect(element(by.id('games-scroll-view'))).toExist();
    });
    it('GAME-FLT-006: Top Picks category chip is present and tappable', async () => {
      try { await element(by.id('games-filter-bigwins')).swipe('left', 'fast', 0.6); } catch(e) {}
      await waitFor(element(by.id('games-filter-top'))).toExist().withTimeout(5000);
      await element(by.id('games-filter-top')).tap();
      await expect(element(by.id('games-scroll-view'))).toExist();
    });
    it('GAME-FLT-007: Table & Keno category chip is present and tappable', async () => {
      try { await element(by.id('games-filter-top')).swipe('left', 'fast', 0.6); } catch(e) {}
      await waitFor(element(by.id('games-filter-table'))).toExist().withTimeout(5000);
      await element(by.id('games-filter-table')).tap();
      await expect(element(by.id('games-scroll-view'))).toExist();
    });
    it('GAME-FLT-008: Returning to All Games chip works', async () => {
      try { await element(by.id('games-filter-table')).swipe('right', 'fast', 0.8); } catch(e) {}
      await waitFor(element(by.id('games-filter-all'))).toExist().withTimeout(5000);
      await element(by.id('games-filter-all')).tap();
      await expect(element(by.id('games-scroll-view'))).toExist();
    });
  });

  describe('Lobby Content', () => {
    it('GAME-LOB-001: Rewards banner is present in the lobby', async () => {
      await expect(element(by.text('Rewards waiting for you'))).toExist();
    });
    it('GAME-LOB-002: Rewards banner subtitle is present', async () => {
      await expect(element(by.text('Daily login · Refer · Verify'))).toExist();
    });
  });

  describe('Recently Played & Sessions Navigation', () => {
    it('GAME-SESS-001: Recently Played button is visible after scrolling', async () => {
      await waitFor(element(by.id('games-recently-played-button')))
        .toBeVisible()
        .whileElement(by.id('games-scroll-view'))
        .scroll(50, 'down');
      // Scroll a bit more to ensure the button is not obscured by the bottom tab bar
      try {
        await element(by.id('games-scroll-view')).scroll(100, 'down');
      } catch (e) {}
    });
    it('GAME-SESS-002: Tapping Recently Played navigates to Game Sessions', async () => {
      await element(by.id('games-recently-played-button')).tap();
      await expect(element(by.text('Game Sessions'))).toBeVisible();
    });
  });

  describe('Game Sessions Filters & Search', () => {
    it('GAME-SESS-003: Today time filter is present and tappable', async () => {
      await expect(element(by.id('sessions-time-today'))).toExist();
      await element(by.id('sessions-time-today')).tap();
    });
    it('GAME-SESS-004: This Week time filter is present and tappable', async () => {
      await expect(element(by.id('sessions-time-thisWeek'))).toExist();
      await element(by.id('sessions-time-thisWeek')).tap();
    });
    it('GAME-SESS-005: All Time time filter is present and tappable', async () => {
      await expect(element(by.id('sessions-time-allTime'))).toExist();
      await element(by.id('sessions-time-allTime')).tap();
    });
    it('GAME-SESS-005b: This Month time filter is present and tappable', async () => {
      await expect(element(by.id('sessions-time-thisMonth'))).toExist();
      await element(by.id('sessions-time-thisMonth')).tap();
    });
    it('GAME-SESS-005c: Game Sessions header remains visible after filtering', async () => {
      await expect(element(by.text('Game Sessions'))).toBeVisible();
    });

    it('GAME-SESS-006: Session Search input works', async () => {
      await expect(element(by.id('sessions-search-input'))).toExist();
      await element(by.id('sessions-search-input')).typeText('bonanza');
      await element(by.id('sessions-search-input')).tapReturnKey();
    });
    it('GAME-SESS-007: Session Search clear button works', async () => {
      await expect(element(by.id('sessions-search-clear'))).toExist();
      await element(by.id('sessions-search-clear')).tap();
    });

    it('GAME-SESS-008: Currency dropdown opens', async () => {
      await expect(element(by.id('sessions-currency-dropdown'))).toExist();
      await element(by.id('sessions-currency-dropdown')).tap();
    });
    it('GAME-SESS-009: GC Currency filter applies', async () => {
      await expect(element(by.id('sessions-currency-GC'))).toExist();
      await element(by.id('sessions-currency-GC')).tap();
    });
    it('GAME-SESS-010: SC Currency filter applies', async () => {
      await element(by.id('sessions-currency-dropdown')).tap();
      await expect(element(by.id('sessions-currency-SC'))).toExist();
      await element(by.id('sessions-currency-SC')).tap();
    });
    it('GAME-SESS-011: All Currency filter clears', async () => {
      await element(by.id('sessions-currency-dropdown')).tap();
      await expect(element(by.id('sessions-currency-all'))).toExist();
      await element(by.id('sessions-currency-all')).tap();
    });
    
    it('GAME-SESS-012: User can navigate back to lobby', async () => {
      await element(by.id('sessions-back-button')).tap();
      // Back navigation must land on the lobby.
      await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(10000);
    });
  });

  describe('Game Play Launch Sequence', () => {
    beforeAll(async () => {
      await device.disableSynchronization(); // Workaround for FeaturedCarousel auto-scroll
    });

    afterAll(async () => {
      await device.enableSynchronization();
    });

    it('GAME-PLY-001: User finds game to play via search', async () => {
      try { await element(by.id('games-scroll-view')).scroll(800, 'up'); } catch(e) {}
      await waitFor(element(by.id('games-search-input'))).toBeVisible().withTimeout(5000);
      await element(by.id('games-search-input')).replaceText('sweet');
      await element(by.id('games-search-input')).tapReturnKey();
    });
    
    it('GAME-PLY-002: Tapping game opens Coin Choice Modal', async () => {
      await waitFor(element(by.text('Sweet Bonanza'))).toBeVisible().withTimeout(10000);
      await element(by.text('Sweet Bonanza')).tap();
    });

    it('GAME-PLY-003: Coin Choice modal presents GC option', async () => {
      try {
        await waitFor(element(by.id('coin-choice-gc-portrait'))).toExist().withTimeout(10000);
      } catch(e) {
        await waitFor(element(by.id('coin-choice-gc-landscape'))).toExist().withTimeout(10000);
      }
    });

    it('GAME-PLY-004: User selects GC and Game Player mounts', async () => {
      try {
        await waitFor(element(by.id('coin-choice-gc-portrait'))).toExist().withTimeout(5000);
        await element(by.id('coin-choice-gc-portrait')).tap();
      } catch(e) {
        await waitFor(element(by.id('coin-choice-gc-landscape'))).toExist().withTimeout(5000);
        await element(by.id('coin-choice-gc-landscape')).tap();
      }
      await waitFor(element(by.id('game-player-webview'))).toExist().withTimeout(30000);
    });

    it('GAME-PLY-005: User taps close button on game player', async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      try {
        await waitFor(element(by.id('game-player-close-button-portrait'))).toExist().withTimeout(5000);
        await element(by.id('game-player-close-button-portrait')).tap();
      } catch(e) {
        await waitFor(element(by.id('game-player-close-button-landscape'))).toExist().withTimeout(5000);
        await element(by.id('game-player-close-button-landscape')).tap();
      }
    });

    it('GAME-PLY-006: Exit confirmation prompt appears and user confirms', async () => {
      await waitFor(element(by.text('Exit'))).toBeVisible().withTimeout(30000);
      await element(by.text('Exit')).tap();
    });
    
    it('GAME-PLY-007: User is returned to game lobby safely', async () => {
      await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(30000);
    });

    it('GAME-PLY-008: Tapping game opens Coin Choice Modal again', async () => {
      await waitFor(element(by.text('Sweet Bonanza'))).toBeVisible().withTimeout(10000);
      await element(by.text('Sweet Bonanza')).tap();
    });

    it('GAME-PLY-009: User selects SC and Game Player mounts', async () => {
      try {
        await waitFor(element(by.id('coin-choice-sc-portrait'))).toExist().withTimeout(5000);
        await element(by.id('coin-choice-sc-portrait')).tap();
      } catch(e) {
        await waitFor(element(by.id('coin-choice-sc-landscape'))).toExist().withTimeout(5000);
        await element(by.id('coin-choice-sc-landscape')).tap();
      }
      await waitFor(element(by.id('game-player-webview'))).toExist().withTimeout(30000);
    });

    it('GAME-PLY-010: User taps close button and cancels exit', async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      try {
        await waitFor(element(by.id('game-player-close-button-portrait'))).toExist().withTimeout(5000);
        await element(by.id('game-player-close-button-portrait')).tap();
      } catch(e) {
        await waitFor(element(by.id('game-player-close-button-landscape'))).toExist().withTimeout(5000);
        await element(by.id('game-player-close-button-landscape')).tap();
      }
      await waitFor(element(by.text('Keep Playing'))).toBeVisible().withTimeout(30000);
      await element(by.text('Keep Playing')).tap();
      await waitFor(element(by.id('game-player-webview'))).toExist().withTimeout(10000);
    });

    it('GAME-PLY-011: User taps close button and confirms exit for SC', async () => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      try {
        await waitFor(element(by.id('game-player-close-button-portrait'))).toExist().withTimeout(5000);
        await element(by.id('game-player-close-button-portrait')).tap();
      } catch(e) {
        await waitFor(element(by.id('game-player-close-button-landscape'))).toExist().withTimeout(5000);
        await element(by.id('game-player-close-button-landscape')).tap();
      }
      await waitFor(element(by.text('Exit'))).toBeVisible().withTimeout(30000);
      await element(by.text('Exit')).tap();
      await waitFor(element(by.id('games-scroll-view'))).toBeVisible().withTimeout(30000);
    });
  });
});
