// ─────────────────────────────────────────────────────────────────────────────
// No-skip / no-silent-pass guard.
//
// Policy: every e2e test must RUN and ASSERT. A skipped/pending/todo test is NOT
// acceptable and must be treated as a FAILURE — never a pass. This script reads
// the Jest results JSON produced by `npm run test:e2e` and exits non-zero if the
// run failed, OR if any test was skipped/pending/todo, OR if zero tests ran.
//
// Wire-up: run it right after the suite, e.g.
//   npm run test:e2e ; node scripts/check-no-skips.js
// ─────────────────────────────────────────────────────────────────────────────
const fs = require('fs');
const path = require('path');

const RESULTS_FILE = path.join(__dirname, '..', 'reports', 'test-results.json');

function fail(msg) {
  console.error(`\n❌ NO-SKIP GUARD FAILED: ${msg}\n`);
  process.exit(1);
}

if (!fs.existsSync(RESULTS_FILE)) {
  fail(`results file not found at ${RESULTS_FILE}. Did the suite run?`);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
} catch (e) {
  fail(`could not parse test-results.json (${e.message}).`);
}

const SKIPPED_STATUSES = new Set(['pending', 'skipped', 'todo', 'disabled']);
const skipped = [];
let total = 0;

(data.testResults || []).forEach((suite) => {
  (suite.assertionResults || []).forEach((a) => {
    total += 1;
    if (SKIPPED_STATUSES.has(String(a.status).toLowerCase())) {
      skipped.push(`${path.basename(suite.name)} › ${a.title} [${a.status}]`);
    }
  });
});

const numFailed = data.numFailedTests || 0;
const numPending = data.numPendingTests || 0;
const numTodo = data.numTodoTests || 0;
const numPassed = data.numPassedTests || 0;

console.log(`\nNo-skip guard: ${total} tests | passed ${numPassed} | failed ${numFailed} | pending ${numPending} | todo ${numTodo}`);

if (total === 0) fail('zero tests were executed.');

if (skipped.length) {
  console.error('\nSkipped / pending / todo tests (must be made real or removed):');
  skipped.forEach((s) => console.error(`  • ${s}`));
  fail(`${skipped.length} test(s) did not run as real assertions.`);
}

if (numPending > 0 || numTodo > 0) {
  fail(`results report ${numPending} pending and ${numTodo} todo test(s).`);
}

if (numFailed > 0) {
  fail(`${numFailed} test(s) failed.`);
}

console.log('\n✅ No-skip guard passed: every test ran and asserted, and all passed.\n');
process.exit(0);