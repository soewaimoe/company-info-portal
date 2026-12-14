
---
name: test-case-excel-exporter
description: Export generated software test cases into a formatted Excel workbook using Python and openpyxl. Use after test-case generation or when the user requests an Excel test report.
---

# Test Case Excel Exporter

## Purpose

Convert generated JSON test cases into a formatted Excel workbook.

## Requirements

- Use Python 3.
- Use the openpyxl library.
- Never require manual copying of test cases into Excel.
- Preserve all test case information.
- Do not invent missing test results.
- Do not mark tests as passed unless execution evidence confirms it.

## Input

Read test cases from:

`tests/generated/test-cases.json`

The JSON root must be an array of test case objects.

## Required fields

Each test case must contain:

- Test Case ID
- Module
- Feature
- Test Scenario
- Expected Result

## Export procedure

1. Check that Python is available using `py`.
2. Check that openpyxl is installed.
3. If missing, instruct the user to run:

   `py -m pip install openpyxl`

4. Run the exporter:

   `py .github/skills/test-case-excel-exporter/scripts/export-to-excel.py`

5. Verify that the Excel file was generated successfully.

## Output

Save the workbook to:

`test-reports/Test_Cases.xlsx`

The workbook must contain:

### Test Cases worksheet

Include all fields defined in the exporter's column configuration.

### Summary worksheet

Include:

- Total Test Cases
- Not Run
- Pass
- Fail
- Blocked

## Validation

- Reject duplicate Test Case IDs.
- Report missing required fields.
- Do not silently discard invalid test cases.
- Verify the generated workbook can be opened.
- Report the number of exported test cases.
- Report the output file path.

## Security

- Prevent Excel formula injection.
- Never include passwords, API keys, tokens, or private credentials in test data.
- Use synthetic test data for examples.
