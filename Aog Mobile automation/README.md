# AOG Mobile — Detox E2E Automation Suite

End-to-end test automation for an Android mobile app using [Detox](https://wix.github.io/Detox/) and Jest.

## Test Suites

| Suite | File | Coverage |
|---|---|---|
| Authentication | `e2e/auth.test.js` | Login, registration validation, forgot password, concurrent session logout |
| Navigation | `e2e/navigation.test.js` | Bottom tabs, deep links, balance header |
| Games | `e2e/games.test.js` | Search, category filters, game launch/exit, sessions |
| Rewards (UI) | `e2e/rewards.test.js` | Daily bonus wheel UI elements and tab switching |
| Wheel Reward (payout) | `e2e/wheel-reward.test.js` | Real spin → reward payout using an account pool |

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
# Edit .env and fill in TEST_MEMBER_ID, TEST_PASSWORD, and API_BASE_URL
```

### 3. Configure the Detox APK path

Update `.detoxrc.js` → `apps['android.debug'].binaryPath` to point to your built APK.

### 4. Configure the wheel account pool

Edit `e2e/config/wheel-accounts.js` and add your QA accounts to `DEFAULT_POOL`, or pass them at runtime:
```powershell
$env:WHEEL_ACCOUNTS="qa1@example.com|Pass1!,qa2@example.com|Pass2!"
```

### 5. Add test account polling bypass (required for stable sync)

In the mobile app frontend, add an `isTestAccount` check that disables background polling timers when the logged-in user is your QA account. See `help docs/implementation_plan.md` for the full list of screens and changes needed.

## Running Tests

### Start Metro (in the frontend project)
```bash
npm start
```

### Build the test binary (first time or after native changes)
```bash
npm run test:e2e:build
```

### Run all tests
```bash
npm run test:e2e
```

### Generate Excel report
```bash
npm run report:excel
```

## Prerequisites

- Android emulator running with AVD name `Pixel6_API33` (or update `.detoxrc.js`)
- `adb root` enabled
- App built and Metro running

## Environment Variables

See `.env.example` for all supported variables.
