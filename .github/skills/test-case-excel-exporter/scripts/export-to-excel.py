
import json
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter


PROJECT_ROOT = Path(__file__).resolve().parents[4]

INPUT_FILE = PROJECT_ROOT / "tests" / "generated" / "test-cases.json"
OUTPUT_DIR = PROJECT_ROOT / "test-reports"
OUTPUT_FILE = OUTPUT_DIR / "Test_Cases.xlsx"

COLUMNS = [
    "Test Case ID",
    "Requirement ID",
    "Module",
    "Feature",
    "Test Scenario",
    "Preconditions",
    "Test Steps",
    "Test Data",
    "Expected Result",
    "Actual Result",
    "Priority",
    "Test Type",
    "Automation Status",
    "Execution Status",
    "Remarks",
    "Source Files",
]

REQUIRED_FIELDS = [
    "Test Case ID",
    "Module",
    "Feature",
    "Test Scenario",
    "Expected Result",
]


def safe_excel_value(value):
    """Prevent spreadsheet formula injection in text values."""
    if value is None:
        return ""

    if isinstance(value, (list, dict)):
        value = json.dumps(value, ensure_ascii=False)

    value = str(value)

    if value.lstrip().startswith(("=", "+", "-", "@")):
        value = "'" + value

    return value


def load_test_cases():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Test case JSON file not found: {INPUT_FILE}"
        )

    with INPUT_FILE.open("r", encoding="utf-8") as file:
        data = json.load(file)

    if not isinstance(data, list):
        raise ValueError("The JSON root must be an array of test cases.")

    valid_cases = []
    seen_ids = set()

    for index, case in enumerate(data, start=1):
        if not isinstance(case, dict):
            print(f"WARNING: Row {index} is not an object. Skipped.")
            continue

        missing = [
            field for field in REQUIRED_FIELDS
            if not case.get(field)
        ]

        if missing:
            print(
                f"WARNING: Row {index} missing {missing}. Skipped."
            )
            continue

        case_id = str(case["Test Case ID"]).strip()

        if case_id in seen_ids:
            raise ValueError(f"Duplicate Test Case ID: {case_id}")

        seen_ids.add(case_id)
        valid_cases.append(case)

    if not valid_cases:
        raise ValueError("No valid test cases found.")

    return valid_cases


def style_header(ws, row=1):
    for cell in ws[row]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill(
            fill_type="solid",
            fgColor="1F4E78"
        )
        cell.alignment = Alignment(
            horizontal="center",
            vertical="center",
            wrap_text=True
        )

    ws.row_dimensions[row].height = 32


def create_test_cases_sheet(workbook, cases):
    ws = workbook.active
    ws.title = "Test Cases"

    ws.append(COLUMNS)

    for case in cases:
        row = [
            safe_excel_value(case.get(column, ""))
            for column in COLUMNS
        ]
        ws.append(row)

    style_header(ws)
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions

    widths = {
        "A": 18, "B": 18, "C": 20, "D": 22,
        "E": 40, "F": 35, "G": 45, "H": 30,
        "I": 40, "J": 35, "K": 15, "L": 20,
        "M": 20, "N": 20, "O": 35, "P": 35,
    }

    for column, width in widths.items():
        ws.column_dimensions[column].width = width

    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(
                vertical="top",
                wrap_text=True
            )

    status_validation = DataValidation(
        type="list",
        formula1='"Not Run,Pass,Fail,Blocked"',
        allow_blank=True
    )

    ws.add_data_validation(status_validation)
    status_validation.add(
        f"N2:N{ws.max_row}"
    )

    return ws


def create_summary_sheet(workbook, cases):
    ws = workbook.create_sheet("Summary")

    ws["A1"] = "TEST EXECUTION SUMMARY"
    ws["A1"].font = Font(bold=True, size=16, color="FFFFFF")
    ws["A1"].fill = PatternFill(
        fill_type="solid",
        fgColor="1F4E78"
    )
    ws.merge_cells("A1:B1")

    ws["A3"] = "Metric"
    ws["B3"] = "Count"

    metrics = [
        ("Total Test Cases", f"=COUNTA('Test Cases'!A2:A{len(cases)+1})"),
        ("Not Run", f'=COUNTIF(\'Test Cases\'!N2:N{len(cases)+1},"Not Run")'),
        ("Pass", f'=COUNTIF(\'Test Cases\'!N2:N{len(cases)+1},"Pass")'),
        ("Fail", f'=COUNTIF(\'Test Cases\'!N2:N{len(cases)+1},"Fail")'),
        ("Blocked", f'=COUNTIF(\'Test Cases\'!N2:N{len(cases)+1},"Blocked")'),
    ]

    for metric in metrics:
        ws.append(metric)

    style_header(ws, 3)
    ws.column_dimensions["A"].width = 25
    ws.column_dimensions["B"].width = 18

    return ws


def main():
    try:
        print("Loading test cases...")
        cases = load_test_cases()

        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

        workbook = Workbook()

        create_test_cases_sheet(workbook, cases)
        create_summary_sheet(workbook, cases)

        workbook.save(OUTPUT_FILE)

        # Verify the generated Excel workbook.
        check = load_workbook(OUTPUT_FILE, read_only=True)
        expected_sheets = ["Test Cases", "Summary"]

        if check.sheetnames != expected_sheets:
            raise RuntimeError("Excel workbook verification failed.")

        check.close()

        print("\nSUCCESS: Excel report generated.")
        print(f"Test cases exported: {len(cases)}")
        print(f"Output file: {OUTPUT_FILE}")

    except Exception as error:
        print(f"\nERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
