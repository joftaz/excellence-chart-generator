import ExcelJS from "exceljs";

const normalizeCell = (v: ExcelJS.CellValue): unknown => {
  if (v && typeof v === "object") {
    if ("error" in v) return null;
    if ("result" in v) return normalizeCell(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
  }
  return v;
};

export async function readSheet(file: string, sheetName: string): Promise<unknown[][]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);
  const sheet = workbook.getWorksheet(sheetName);
  if (!sheet) throw new Error(`Sheet "${sheetName}" not found. Available: ${workbook.worksheets.map((s) => s.name).join(", ")}`);
  const rows: unknown[][] = [];
  sheet.eachRow({ includeEmpty: true }, (row) => {
    const cells: unknown[] = [];
    for (let c = 1; c <= sheet.columnCount; c++) cells.push(normalizeCell(row.getCell(c).value));
    rows.push(cells);
  });
  return rows;
}

