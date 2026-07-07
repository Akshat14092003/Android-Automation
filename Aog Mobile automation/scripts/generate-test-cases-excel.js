const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const RESULTS_FILE = path.join(__dirname, '..', 'reports', 'test-results.json');
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const OUTPUT_FILE = path.join(__dirname, '..', 'reports', `Test_Execution_Report_${timestamp}.xlsx`);

async function generateExcelReport() {
  const reportsDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  console.log('Generating structured Excel report from test-results.json...');
  
  if (!fs.existsSync(RESULTS_FILE)) {
    console.error('ERROR: test-results.json not found! Please run `npm run test:e2e` first.');
    process.exit(1);
  }

  let allTests = [];
  try {
    const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
    data.testResults.forEach(suiteResult => {
      suiteResult.assertionResults.forEach(assertion => {
        const category = assertion.ancestorTitles ? assertion.ancestorTitles.join(' > ') : path.basename(suiteResult.name, '.test.js').toUpperCase();
        
        let rawError = assertion.failureMessages ? assertion.failureMessages.join('\n') : '';
        let shortError = rawError;
        if (shortError && shortError.includes('\n    at ')) {
          shortError = shortError.split('\n    at ')[0].trim();
        }

        allTests.push({
          category: category,
          title: assertion.title,
          status: assertion.status.toUpperCase(),
          duration: assertion.duration || 0,
          errors: shortError
        });
      });
    });
  } catch (e) {
    console.error(`ERROR: Could not parse test-results.json. (${e.message})`);
    process.exit(1);
  }

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Master Test Report');

  const columns = [
    { key: 'testId', width: 15 },
    { key: 'description', width: 45 },
    { key: 'expected', width: 45 },
    { key: 'actual', width: 45 },
    { key: 'status', width: 15 }
  ];
  sheet.columns = columns;

  // Add overall headers
  let passCount = allTests.filter(t => t.status === 'PASSED').length;
  let failCount = allTests.filter(t => t.status === 'FAILED').length;
  sheet.addRow(['AOG Mobile Test Execution Report']);
  sheet.addRow([`Total: ${allTests.length} | Passed: ${passCount} | Failed: ${failCount}`]);
  sheet.addRow([]);

  sheet.getRow(1).font = { size: 16, bold: true };
  sheet.getRow(2).font = { size: 12, bold: true, color: { argb: 'FF555555' } };

  // Table Headers
  const headerRow = sheet.addRow(['Test ID', 'Test Description', 'Expected Result', 'Actual Result', 'Status']);
  headerRow.font = { bold: true };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } };
  headerRow.alignment = { horizontal: 'center' };
  headerRow.eachCell(cell => {
    cell.border = {
      top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'}
    };
  });

  let currentCategory = '';

  allTests.forEach(test => {
    if (test.category !== currentCategory) {
      currentCategory = test.category;
      const catRow = sheet.addRow([currentCategory.toUpperCase()]);
      sheet.mergeCells(`A${catRow.number}:E${catRow.number}`);
      catRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B4323' } }; // Dark green from screenshot
      catRow.getCell(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      catRow.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
      catRow.getCell(1).border = {
        top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'}
      };
    }

    let testId = '';
    let testDesc = test.title;
    const splitIndex = test.title.indexOf(':');
    if (splitIndex > 0) {
      testId = test.title.substring(0, splitIndex).trim();
      testDesc = test.title.substring(splitIndex + 1).trim();
    }

    let expected = `Successfully verifies: ${testDesc}`;
    let actual = test.status === 'PASSED' ? 'Execution completed without errors. All assertions passed.' : test.errors;
    let displayStatus = test.status === 'PASSED' ? 'Pass' : 'Fail';

    const row = sheet.addRow([testId, testDesc, expected, actual, displayStatus]);
    
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.border = {
        top: {style:'thin', color: {argb:'FFDDDDDD'}},
        left: {style:'thin', color: {argb:'FFDDDDDD'}},
        bottom: {style:'thin', color: {argb:'FFDDDDDD'}},
        right: {style:'thin', color: {argb:'FFDDDDDD'}}
      };
      cell.alignment = { vertical: 'top', wrapText: true };
      
      // Status column formatting
      if (colNumber === 5) {
        cell.alignment = { vertical: 'top', horizontal: 'center' };
        if (displayStatus === 'Pass') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9EAD3' } }; // Light green bg
          cell.font = { color: { argb: 'FF274E13' }, bold: true }; // Dark green text
        } else if (displayStatus === 'Fail') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4CCCC' } }; // Light red bg
          cell.font = { color: { argb: 'FF990000' }, bold: true }; // Dark red text
        }
      }
    });
  });

  await workbook.xlsx.writeFile(OUTPUT_FILE);
  console.log(`\n✅ Structured Excel Report successfully generated at:\n${OUTPUT_FILE}`);
}

generateExcelReport().catch(err => {
  console.error("Failed to generate Excel report:", err);
});
