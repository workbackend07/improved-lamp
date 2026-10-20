import fs from 'fs';
import { PDFDocument, StandardFonts, rgb } from './node_modules/pdf-lib/dist/pdf-lib.esm.js';

async function main() {
  const data = await fs.promises.readFile('risk.pdf');
  const pdfDoc = await PDFDocument.load(data);
  console.log('pageCount', pdfDoc.getPageCount());
  for (let i = 0; i < pdfDoc.getPageCount(); i++) {
    const page = pdfDoc.getPage(i);
    const { width, height } = page.getSize();
    console.log('page', i, 'width', width, 'height', height);
  }
  const page = pdfDoc.getPage(1);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const marks = [
    {x: 450, y: 742.9, label: 'DATE'},
    {x: 460, y: 705.42, label: 'Q1'},
    {x: 460, y: 679.17, label: 'Q2'},
    {x: 460, y: 652.92, label: 'Q3'},
    {x: 460, y: 626.67, label: 'Q4'},
    {x: 460, y: 600.42, label: 'Q5'},
    {x: 460, y: 574.17, label: 'Q6'}
  ];
  marks.forEach(m => {
    page.drawCircle({ x: m.x, y: m.y, size: 4, color: rgb(1,0,0) });
    page.drawText(m.label, { x: m.x + 6, y: m.y, size: 8, font, color: rgb(1,0,0) });
  });
  const out = await pdfDoc.save();
  await fs.promises.writeFile('risk_debug.pdf', out);
  console.log('wrote risk_debug.pdf');
}

main().catch(err => { console.error(err); process.exit(1); });