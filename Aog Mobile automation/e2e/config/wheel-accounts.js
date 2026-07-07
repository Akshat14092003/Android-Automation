// ─────────────────────────────────────────────────────────────────────────────
// Account pool for the once-per-day Daily Bonus Wheel reward test
// (e2e/wheel-reward.test.js).
//
// The wheel can only be spun ONCE PER DAY PER ACCOUNT. To keep the reward-payout
// test REAL on every run (never skipped, never a silent pass), the suite rotates
// through this pool and uses the first account that has NOT spun yet today.
// Each full run consumes one spin from one account.
//
// → Keep this populated with enough fresh accounts that at least one is un-spun
//   on any given run. If every pooled account already spun, the reward test
//   FAILS (red) by design — it is never skipped or faked green.
//
// Override at runtime without editing this file (PowerShell), pipe-separated
// username|password pairs, comma-separated:
//   $env:WHEEL_ACCOUNTS="a@x.com|Pass1,b@x.com|Pass2"; npm run test:e2e
// ─────────────────────────────────────────────────────────────────────────────

const fromEnv = (process.env.WHEEL_ACCOUNTS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((pair) => {
    const idx = pair.indexOf('|');
    const username = idx >= 0 ? pair.slice(0, idx).trim() : pair.trim();
    const password = idx >= 0 ? pair.slice(idx + 1).trim() : '';
    return { username, password };
  })
  .filter((a) => a.username && a.password);

// Default pool: add your own QA test accounts here.
// Each account needs a valid login and must be eligible to spin the daily wheel.
// Example format:
//   { username: 'qatest1@example.com', password: 'YourPassword1!' },
//   { username: 'qatest2@example.com', password: 'YourPassword2!' },
const DEFAULT_POOL = [
  // { username: 'qatest1@example.com', password: 'YourPassword1!' },
  // { username: 'qatest2@example.com', password: 'YourPassword2!' },
];

const WHEEL_ACCOUNTS = fromEnv.length ? fromEnv : DEFAULT_POOL;

module.exports = { WHEEL_ACCOUNTS };
