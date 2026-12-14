
---
name: test-case-generator
description: Analyze source-code changes and generate structured software test cases covering functional behavior, validation, permissions, security, integration, and regression.
---

# Test Case Generator

## Objective

Analyze source-code modifications and generate comprehensive, traceable test cases.

## 1. Analyze Changes

Before generating test cases:

1. Inspect Git status and changed files.
2. Review the relevant source code.
3. Identify affected functions, components, services, and APIs.
4. Identify affected user roles and permissions.
5. Review existing tests and avoid unnecessary duplication.
6. Identify possible regressions.

Never assume functionality that is not supported by the source code or requirements.

## 2. Generate Test Scenarios

Consider applicable scenarios from these categories:

- Positive functional tests
- Negative functional tests
- Boundary tests
- Input validation tests
- Authentication tests
- Authorization and role-based permission tests
- Security tests
- Integration tests
- Error handling tests
- Realtime update tests
- Regression tests
- Accessibility tests

For the Company Information Portal, consider ADMIN, HR, MANAGER, and EMPLOYEE permissions.

## 3. Test Case Structure

Every test case must contain:

- Test Case ID
- Requirement ID
- Module
- Feature
- Test Scenario
- Preconditions
- Test Steps
- Test Data
- Expected Result
- Actual Result
- Priority
- Test Type
- Automation Status
- Execution Status
- Remarks

Use unique IDs such as TC-0001, TC-0002, and TC-0003.

## 4. Quality Requirements

- Test steps must be clear and reproducible.
- Expected results must be measurable.
- Include unauthorized access scenarios where relevant.
- Include both valid and invalid test data.
- Do not invent requirements.
- Mark assumptions explicitly.
- Avoid duplicate test cases.
- Link test cases to affected source files or requirements.

## 5. Output

Generate a valid JSON file at:

tests/generated/test-cases.json

Use a JSON array of test case objects.

Create the tests/generated directory if it does not exist.

Validate the JSON before finishing.

## 6. Reporting

Summarize:

- Changed files analyzed
- Affected modules
- Total test cases generated
- Test cases by priority
- Test cases by category
- Identified risks
- Assumptions requiring clarification

Do not modify application source code while generating test cases.
