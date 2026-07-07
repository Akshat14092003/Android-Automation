# Android Automation

A collection of Android mobile test automation projects built with Detox and Jest.

---

## Projects

### AOG Mobile Automation
**Tool:** [Detox](https://wix.github.io/Detox/) | **Type:** Android E2E Automation

End-to-end test automation suite for the AOG Mobile Android application. Covers the full user journey from authentication through game lobby, rewards, navigation, and the daily bonus wheel — 73+ granular test cases with a 100% pass rate.

| Suite | File | Test Cases | Coverage |
|---|---|---|---|
| Authentication | `auth.test.js` | 38 | Login, registration validation, forgot password, concurrent session logout |
| Navigation | `navigation.test.js` | 20 | Bottom tabs, deep links, balance header, screen content |
| Games | `games.test.js` | 30 | Search, category filters, game launch/exit, sessions |
| Rewards (UI) | `rewards.test.js` | 10 | Daily bonus wheel UI elements and tab switching |
| Wheel Reward | `wheel-reward.test.js` | 5 | Real spin → reward payout using account pool rotation |

**Tech:** Node.js, Detox, Jest, ExcelJS, Android Emulator (Pixel 6 API 33)

---

## Repository Structure

```
Android-Automation/
└── Aog Mobile automation/
    ├── e2e/
    │   ├── auth.test.js               # Authentication flow tests
    │   ├── games.test.js              # Game lobby & play tests
    │   ├── navigation.test.js         # Navigation & deep link tests
    │   ├── rewards.test.js            # Rewards wheel UI tests
    │   ├── wheel-reward.test.js       # Real wheel spin payout test
    │   └── config/
    │       └── wheel-accounts.js      # Account pool for wheel test
    ├── scripts/
    │   ├── check-no-skips.js          # CI guard — fails if any test is skipped
    │   └── generate-test-cases-excel.js  # Excel report generator
    ├── help docs/
    │   ├── how to run.md              # Step-by-step run guide
    │   ├── walkthrough.md             # Test suite walkthrough & results
    │   └── implementation_plan.md     # Technical implementation notes
    ├── .detoxrc.js                    # Detox configuration
    ├── .env.example                   # Environment variable template
    ├── package.json
    └── README.md
```

---

## Quick Start

See [`Aog Mobile automation/README.md`](./Aog%20Mobile%20automation/README.md) for full setup and run instructions.

### Prerequisites
- Android emulator running (`Pixel6_API33` AVD)
- ADB root enabled (`adb root`)
- Metro bundler running in the app frontend project

### Environment Setup
```bash
cd "Aog Mobile automation"
npm install
cp .env.example .env
# Fill in TEST_MEMBER_ID, TEST_PASSWORD, and API_BASE_URL in .env
```

### Run Tests
```bash
# Build (first time or after native changes)
npm run test:e2e:build

# Run full test suite
npm run test:e2e

# Generate Excel report
npm run report:excel
```

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Detox | Android E2E test framework |
| Jest | Test runner |
| jest-html-reporter | HTML test report generation |
| ExcelJS | Excel test execution report |
| Android Emulator | Test execution environment |
