# AOG Mobile UI Automation - Precise Work Division & Coverage Plan (2 QA Engineers)

## Team Structure

**Person A (You):** Authentication, Games, Navigation (Currently at **113 Test Cases**)  
**Person B (Teammate):** Wallet, Transactions, Rewards, Profile (Target: **~80 Test Cases**)

---

## Tooling & Reporting Strategy: **Detox + Jest HTML Reporter** ✅

We are using Detox strictly for React Native UI Automation because of its deep internal synchronization with the React Native bridge, eliminating 90% of flakiness caused by manual `sleep()` timeouts. It provides:
1. **Visual Feedback:** Live simulator execution.
2. **Gray-Box Synchronization:** Automatically waits for network requests and animations to finish.
3. **HTML Reports:** Includes exact pass/fail rates, execution times, and screenshots of failures.

---

## Part 1: Person A (Your Responsibilities) - 113 Tests Completed ✅

We have fully developed and automated the core App Entry, Authentication, and Gameplay flows. 

### Category 1: App Launch & Initial UI Validation (10 Tests)
- **AOG-LAUNCH-001 to 010:** Validates that the app mounts successfully without crashing and ensures all core UI elements on the Login screen (Member ID input, Password input, Submit button, Forgot Password link, Sign Up link, and OAuth buttons for Google/Discord/Twitch) are fully rendered and accessible.

### Category 2: Registration & Validation Flow (30 Tests)
- **AUTH-REG-001 to 009:** Validates navigation to Registration and verifies the presence of all form fields (First Name, Last Name, Email, Mobile, Password, DOB) and triggers empty-form validations.
- **AUTH-REG-010 to 012, 016 to 028:** Exhaustive boundary and regex validation. Tests minimum length limits, numerical rejection in names, strict domain validation for emails, numeric-only mobile validation, strict age gating (DOB under 18 rejection/Future date rejection), and complex password regex matching (uppercase, lowercase, number, special char).
- **AUTH-REG-013:** Validates duplicate email backend rejection.
- **AUTH-REG-014:** Triggers successful account creation and validates the appearance of the Email Verification OTP modal.
- **AUTH-REG-029 to 031:** Tests Confirm Password mismatch, dynamic T&C Checkbox toggling, and Member ID clipboard copy feature.

### Category 3: Forgot Password & Login Execution (11 Tests)
- **AUTH-FORGOT-001 to 004:** Validates navigation to the Forgot Password screen, UI presence, empty-submission errors, and returning to Login safely.
- **AUTH-LOGIN-001, 002, 006:** Validates empty state submission, missing password rejection, and invalid credential backend rejection.
- **AUTH-LOGIN-003 to 005, 007:** Tests the 'Remember Me' toggle, enters valid credentials, submits safely, and asserts successful authentication by finding the Gold Coins balance in the header.

### Category 4: Post-Login Popups & Security (5 Tests)
- **AUTH-POPUP-001 to 004:** Gracefully handles and dismisses intermittent dynamic modals (Active Session Logout, Verification Bonus, Mega Offers, App Tour).
- **AUTH-FL-001:** Triggers a concurrent backend login to force the current device to automatically log out and return to the Login screen, testing session security.

### Category 5: Deep Linking & Core Navigation (16 Tests)
- **NAV-DL-001 to 004:** Tests Intent handling via `device.launchApp()`. Verifies invalid referral link handling, referral code pre-filling on the Registration screen, and deep linking directly to Login and Forgot Password screens.
- **NAV-LOGIN-001:** Setup test that forces authentication for inner navigation tests.
- **NAV-TAB-001 to 008, NAV-BTM-001:** Verifies the presence of all bottom tabs (Buy Coins, Game Lobby, Rewards, Settings) and executes rapid stress-test switching between tabs without crashing.
- **NAV-HDR-001, 002, NAV-BAL-001 to 003:** Validates header components (Profile Icon, Notification Icon, GC Balance text, SC Balance text).

### Category 6: Games Lobby, Search, and Filters (19 Tests)
- **GAME-SETUP-001, 002:** Navigates to the Game Lobby post-login.
- **GAME-SRCH-001 to 007:** Tests the search input. Verifies typing updates results, tests the clear button, validates empty state when searching gibberish, and tests clearing via backspace.
- **GAME-FLT-001 to 004:** Taps and asserts visual changes for Game Category Chips (New, Hot, Shooter, All).
- **GAME-SESS-001 to 012:** Scrolls to 'Recently Played', navigates to Game Sessions, tests time filters (Today, This Week, All Time, Yesterday, Last 30 Days), tests Session Search, and validates Currency Dropdown filters (GC/SC).

### Category 7: Game Launch & Play Sequence (11 Tests)
- **GAME-PLY-001 to 011:** End-to-end game launch sequence. Searches for a specific game, taps it to open the Coin Choice Modal, validates GC and SC options. Selects GC to mount the Webview Game Player. Taps the Game Player close button, interacts with the Exit Confirmation modal (testing both 'Cancel' and 'Exit'), and safely returns to the lobby. Repeats the flow for SC.

---

## Part 2: Person B (Teammate Responsibilities) - Planned 80 Tests ⏳

Your teammate will focus on the financial, profile, and reward mechanics of the application.

### Category 1: Wallet & Coin Purchases (Estimated 20 Tests)
- **WALL-BUY-001 to 005:** Navigate to Coin Store, validate rendering of GC/SC packages.
- **WALL-PAY-001 to 008:** Select a package, open the payment gateway, input test credit card details, and submit.
- **WALL-SUCC-001 to 007:** Validate successful transaction screens, navigate back, and assert that GC/SC headers have incremented correctly. Validate payment failure states and error messaging.

### Category 2: Redemptions & ID Verification (Estimated 25 Tests)
- **RED-NAV-001 to 005:** Navigate to Redemption screen, validate minimum balance requirements.
- **RED-IDV-001 to 010:** Test KYC/IDV upload mock flows.
- **RED-BANK-001 to 005:** Add and validate Bank Account details.
- **RED-OTP-001 to 005:** Trigger Redemption OTP, input mock code, and assert successful withdrawal request.

### Category 3: Transactions & History (Estimated 10 Tests)
- **TX-HIST-001 to 005:** Navigate to Transaction History, validate chronologic list of mock purchases.
- **TX-FILT-001 to 005:** Test pagination and filtering (Purchases vs. Redemptions).

### Category 4: Rewards & Engagement (Estimated 15 Tests)
- **REW-DLY-001 to 005:** Navigate to Rewards Tab, assert Daily Login Bonus availability, tap to claim, and verify balance update.
- **REW-VIP-001 to 005:** Validate VIP tier progress bars and milestone logic.
- **REW-REF-001 to 005:** Test Referral link generation and copying.

### Category 5: Profile & Settings (Estimated 10 Tests)
- **PROF-UPD-001 to 005:** Edit Display Name, Avatar, and save changes.
- **PROF-SEC-001 to 005:** Trigger Change Password flow, modify Notification preferences, and assert settings persistence.

---

## Running the Complete Suite

To generate the final HTML report incorporating all of Person A's 113 Tests:

```bash
# Execute the suite and generate the Jest-HTML-Reporter output
npm run test:e2e
```
