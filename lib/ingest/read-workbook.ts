import ExcelJS from "exceljs";

export const SITE_TABLE_SHEET = "פלט - טבלה לאתר";

const normalizeCell = (v: ExcelJS.CellValue): unknown => {
  if (v && typeof v === "object") {
    if ("error" in v) return null;
    if ("result" in v) return normalizeCell(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
    // A formula without a stored result (an empty array formula) is an empty cell
    if ("formula" in v || "sharedFormula" in v) return null;
  }
  return v;
};

function rowsOf(sheet: ExcelJS.Worksheet): unknown[][] {
  const rows: unknown[][] = [];
  sheet.eachRow({ includeEmpty: true }, (row) => {
    const cells: unknown[] = [];
    for (let c = 1; c <= sheet.columnCount; c++) cells.push(normalizeCell(row.getCell(c).value));
    rows.push(cells);
  });
  return rows;
}

/** Rows of a sheet of an xlsx file held in memory; `sheetName` defaults to the site table sheet, else the first sheet. */
export async function readSheetFromBuffer(data: Buffer | ArrayBuffer, sheetName: string = SITE_TABLE_SHEET): Promise<unknown[][]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(data as ArrayBuffer);
  const sheet = workbook.getWorksheet(sheetName) ?? workbook.worksheets[0];
  if (!sheet) throw new Error("הקובץ ריק");
  return rowsOf(sheet);
}

export async function readSheetFromFile(file: string, sheetName: string): Promise<unknown[][]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);
  const sheet = workbook.getWorksheet(sheetName);
  if (!sheet) throw new Error(`Sheet "${sheetName}" not found. Available: ${workbook.worksheets.map((s) => s.name).join(", ")}`);
  return rowsOf(sheet);
}
