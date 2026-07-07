# How to Run AOG Mobile E2E Detox Tests

This document provides step-by-step instructions on building the mobile application, starting the Metro bundler, running the Detox E2E tests, and generating the test execution excel report.

---

## Prerequisites
Before running the tests, ensure that:
1. An Android emulator is running (specifically the `Pixel6_API33` device name, matching the AVD config in `.detoxrc.js`).
2. ADB root is enabled (run `adb root` in terminal if needed).

---

## Execution Steps

### Step 1: Start the Metro Bundler
The mobile application loads its Javascript bundle from the Metro server. You must start the Metro bundler in the frontend project folder.
```bash
# Navigate to the frontend directory
cd /path/to/your/app-frontend

# Start Metro
npm start
```

### Step 2: Build the Test Binary (Optional)
*Only required if you change native config, native libraries, or if running for the first time.*
```bash
# Navigate to the automation directory
cd "/path/to/Aog Mobile automation"

# Run the Detox build command
npm run test:e2e:build
```

### Step 3: Run the Detox E2E Tests
This runs the entire test suite (`auth.test.js`, `navigation.test.js`, and `games.test.js`) and outputs the raw test result JSON under the `reports/` directory.
```bash
# Navigate to the automation directory
cd "/path/to/Aog Mobile automation"

# Run the Detox test suite
npm run test:e2e
```

### Step 4: Generate the Excel Execution Report
After the test run completes, compile the raw Jest JSON outputs into a formatted, manager-friendly Excel sheet.
```bash
# Navigate to the automation directory
cd "/path/to/Aog Mobile automation"

# Run the reporting script
npm run report:excel
```
This generates the **`Test_Execution_Report.xlsx`** inside the `reports/` folder.

---

## Summary of Test Suites & testIDs

### 1. Authentication Suite (`e2e/auth.test.js`)
- **Focus**: Login validations, register schema matching, forgot password, popup handling.
- **Key Fields & Buttons**:
  - Username: `login-username-input`
  - Password: `login-password-input`
  - Submit: `login-submit-button`
  - Register First Name: `register-firstname-input`
  - Register Last Name: `register-lastname-input`
  - Register Email: `register-email-input`
  - Register Mobile: `register-mobile-input`
  - Register Submit: `register-submit-button`

### 2. Navigation Suite (`e2e/navigation.test.js`)
- **Focus**: Bottom navigation tabs verification and balance pills.
- **Key Tabs**:
  - Buy Coins tab
  - Game Lobby tab
  - Rewards tab
  - Settings tab

### 3. Games Suite (`e2e/games.test.js`)
- **Focus**: Game lobby, category filters, game play launching, sessions.
- **Key Elements**:
  - Search: `games-search-input`
  - Exit Game: `sessions-back-button`
