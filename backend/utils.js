import fs from 'fs';
import { parse } from 'csv-parse';
import ExcelJS from 'exceljs';

export async function parseCsvFile(filePath, onRow) {
  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath);
    const parser = parse({ columns: true, bom: true, skip_empty_lines: true, trim: true });
    parser.on('readable', () => {
      let record;
      while ((record = parser.read())) {
        onRow(record);
      }
    });
    parser.on('error', reject);
    parser.on('end', resolve);
    stream.pipe(parser);
  });
}

export async function parseXlsxFile(filePath, onRow) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);
  const ws = wb.worksheets[0];
  const header = [];
  ws.getRow(1).eachCell((cell, col) => header[col - 1] = String(cell.value).trim());
  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const obj = {};
    row.eachCell((cell, col) => { obj[header[col - 1]] = cell.value; });
    await onRow(obj);
  }
}

export async function generateProductsCsv(filePath, products) {
  const header = 'uniqueId,name,image,price,categoryName\n';
  const lines = products.map(p => {
    const safe = (s) => {
      if (s == null) return '';
      const str = String(s);
      return '"' + str.replaceAll('"', '""') + '"';
    };
    return [p.uniqueId, p.name, p.image, p.price, p.Category?.name].map(safe).join(',');
  }).join('\n');
  await fs.promises.writeFile(filePath, header + lines, 'utf8');
}

export async function generateProductsXlsx(filePath, products) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Products');
  ws.columns = [
    { header: 'uniqueId', key: 'uniqueId', width: 38 },
    { header: 'name', key: 'name', width: 30 },
    { header: 'image', key: 'image', width: 50 },
    { header: 'price', key: 'price', width: 15 },
    { header: 'categoryName', key: 'categoryName', width: 25 }
  ];
  for (const p of products) {
    ws.addRow({ uniqueId: p.uniqueId, name: p.name, image: p.image, price: p.price, categoryName: p.Category?.name });
  }
  await wb.xlsx.writeFile(filePath);
}



