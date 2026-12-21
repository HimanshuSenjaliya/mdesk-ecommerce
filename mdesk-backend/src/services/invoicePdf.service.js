const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const company = require('../config/company');

const COLORS = {
  ink: '#1b2236', ink2: '#4b5470', gold: '#e0a100', goldTint: '#fff6dc', line: '#dfe3ec',
  tint: '#f6f7fa', green: '#2f7a52', red: '#b3392f', white: '#ffffff', soft: '#cfd5e6'
};
const STATUS = {                       // invoice.status -> [label, background, text colour]
  paid: ['PAID', COLORS.green, COLORS.white],
  partial: ['PARTIALLY PAID', COLORS.gold, COLORS.ink],
  posted: ['UNPAID', COLORS.red, COLORS.white]
};
const MARGIN = 48;
const ROW_HEIGHT = 32;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FONT_DIR = path.join(__dirname, '../assets/fonts');

const inr = n => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = n => Math.round(n * 100) / 100;
const fmtDate = iso => { if (!iso) return '-'; const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };

/**
 * The built-in PDF fonts cannot print the rupee sign, so they show "Rs.".
 * To print the real symbol, put NotoSans-Regular.ttf and NotoSans-Bold.ttf in src/assets/fonts/.
 */
function loadFonts(doc) {
  const regular = path.join(FONT_DIR, 'NotoSans-Regular.ttf');
  const bold = path.join(FONT_DIR, 'NotoSans-Bold.ttf');
  if (fs.existsSync(regular) && fs.existsSync(bold)) {
    doc.registerFont('Body', regular);
    doc.registerFont('BodyBold', bold);
    return { regular: 'Body', bold: 'BodyBold', currency: '₹' };
  }
  return { regular: 'Helvetica', bold: 'Helvetica-Bold', currency: 'Rs.' };
}

/** Streams an invoice / vendor bill PDF to the HTTP response. */
function streamInvoicePdf({ invoice, contact, lines, term, early }, res) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.number}.pdf`);

  const doc = new PDFDocument({ size: 'A4', margin: MARGIN, bufferPages: true, info: { Title: invoice.number, Author: company.name } });
  doc.pipe(res);
  const font = loadFonts(doc);
  const money = n => `${font.currency}\u00A0${inr(n)}`;   // non-breaking space keeps the symbol with its number
  const W = doc.page.width;
  const R = W - MARGIN;            // right edge of the content area
  const CW = R - MARGIN;           // content width
  const isInvoice = invoice.type === 'customer';
  const text = (str, x, y, opts = {}) => doc.text(str, x, y, { lineBreak: false, ...opts });

  const paid = invoice.status === 'paid';
  const waived = paid ? round2(invoice.total - invoice.amount_paid) : 0;   // early-payment discount that was given
  const balance = paid ? 0 : round2(invoice.total - invoice.amount_paid);

  // ---------- header band ----------
  doc.rect(0, 0, W, 96).fill(COLORS.ink);
  doc.rect(0, 96, W, 4).fill(COLORS.gold);
  doc.fillColor(COLORS.white).font(font.bold).fontSize(26); text(company.name, MARGIN, 28);
  doc.fillColor(COLORS.soft).font(font.regular).fontSize(9.5); text(company.tagline, MARGIN, 60);
  doc.fillColor(COLORS.white).font(font.bold).fontSize(22); text(isInvoice ? 'INVOICE' : 'VENDOR BILL', MARGIN, 26, { width: CW, align: 'right' });
  doc.fillColor(COLORS.gold).font(font.bold).fontSize(11.5); text(invoice.number, MARGIN, 58, { width: CW, align: 'right' });

  // ---------- bill to + details ----------
  doc.fillColor(COLORS.ink2).font(font.bold).fontSize(8.5); text(isInvoice ? 'BILL TO' : 'BILL FROM', MARGIN, 128, { characterSpacing: 1 });
  doc.fillColor(COLORS.ink).font(font.bold).fontSize(14); text(contact?.name || '-', MARGIN, 146, { width: 260, ellipsis: true });
  const place = [contact?.city, contact?.state].filter(Boolean).join(', ');
  const addressLines = [contact?.email, contact?.mobile, [place, contact?.pincode].filter(Boolean).join(' - ')].filter(Boolean);
  let leftY = 170;
  doc.fillColor(COLORS.ink2).font(font.regular).fontSize(9.5);
  addressLines.forEach(line => { text(line, MARGIN, leftY, { width: 260, ellipsis: true }); leftY += 14; });

  doc.font(font.bold).fontSize(9);
  const [statusLabel, statusBg, statusFg] = STATUS[invoice.status] || STATUS.posted;
  const badgeW = doc.widthOfString(statusLabel) + 30;
  doc.roundedRect(R - badgeW, 122, badgeW, 22, 11).fill(statusBg);
  doc.fillColor(statusFg); text(statusLabel, R - badgeW, 129, { width: badgeW, align: 'center' });

  const meta = [['Invoice date', fmtDate(invoice.invoice_date)], ['Due date', fmtDate(invoice.due_date)]];
  if (term) meta.push(['Payment terms', term.name]);
  const metaX = R - 250, metaY = 154, metaH = meta.length * 20 + 16;
  doc.roundedRect(metaX, metaY, 250, metaH, 6).fill(COLORS.tint);
  meta.forEach(([label, value], i) => {
    const ry = metaY + 10 + i * 20;
    doc.fillColor(COLORS.ink2).font(font.regular).fontSize(9.5); text(label, metaX + 14, ry);
    doc.fillColor(COLORS.ink).font(font.bold).fontSize(10); text(value, metaX + 104, ry, { width: 132, align: 'right', ellipsis: true });
  });

  // ---------- items table ----------
  const col = {};
  col.amount = { x: R - 12 - 92, w: 92 };
  col.tax = { x: col.amount.x - 10 - 42, w: 42 };
  col.unit = { x: col.tax.x - 10 - 80, w: 80 };
  col.qty = { x: col.unit.x - 10 - 36, w: 36 };
  col.item = { x: MARGIN + 14, w: col.qty.x - 10 - (MARGIN + 14) };

  const drawTableHeader = y => {
    doc.roundedRect(MARGIN, y, CW, 26, 4).fill(COLORS.ink);
    doc.fillColor(COLORS.white).font(font.bold).fontSize(8.5);
    const o = { characterSpacing: 0.6 };
    text('ITEM', col.item.x, y + 9, { ...o });
    text('QTY', col.qty.x, y + 9, { ...o, width: col.qty.w, align: 'center' });
    text('UNIT PRICE', col.unit.x, y + 9, { ...o, width: col.unit.w, align: 'right' });
    text('TAX', col.tax.x, y + 9, { ...o, width: col.tax.w, align: 'right' });
    text('AMOUNT', col.amount.x, y + 9, { ...o, width: col.amount.w, align: 'right' });
  };

  let y = Math.max(leftY, metaY + metaH) + 28;
  drawTableHeader(y); y += 26;
  lines.forEach((l, i) => {
    // The row grows when the product name needs more than one line.
    doc.font(font.bold).fontSize(10);
    const nameH = doc.heightOfString(l.product_name, { width: col.item.w });
    const rowH = Math.max(ROW_HEIGHT, nameH + 20);
    if (y + rowH > doc.page.height - 120) { doc.addPage(); y = MARGIN; drawTableHeader(y); y += 26; }
    if (i % 2 === 1) doc.rect(MARGIN, y, CW, rowH).fill(COLORS.tint);
    const ty = y + (rowH - 12) / 2;
    doc.fillColor(COLORS.ink).font(font.bold).fontSize(10).text(l.product_name, col.item.x, y + (rowH - nameH) / 2, { width: col.item.w });
    doc.font(font.regular);
    text(String(l.qty), col.qty.x, ty, { width: col.qty.w, align: 'center' });
    text(money(l.unit_price), col.unit.x, ty, { width: col.unit.w, align: 'right' });
    text(`${Number(l.tax_pct)}%`, col.tax.x, ty, { width: col.tax.w, align: 'right' });
    doc.font(font.bold); text(money(l.line_base), col.amount.x, ty, { width: col.amount.w, align: 'right' });
    doc.moveTo(MARGIN, y + rowH).lineTo(R, y + rowH).lineWidth(0.5).strokeColor(COLORS.line).stroke();
    y += rowH;
  });

  // ---------- totals (right) and early-payment note (left) ----------
  y += 20;
  if (y + 210 > doc.page.height - 70) { doc.addPage(); y = MARGIN; }
  const totalsX = R - 250, totalsW = 250, top = y;

  const row = (label, value, { color = COLORS.ink, bold = false } = {}) => {
    doc.fillColor(COLORS.ink2).font(font.regular).fontSize(10); text(label, totalsX + 14, y);
    doc.fillColor(color).font(bold ? font.bold : font.regular).fontSize(10); text(value, totalsX + 100, y, { width: totalsW - 114, align: 'right' });
    y += 22;
  };
  row('Subtotal', money(invoice.subtotal));
  if (invoice.discount_total > 0) row('Discount', '- ' + money(invoice.discount_total), { color: COLORS.green });
  row('Tax', money(invoice.tax_total));
  y += 2;
  doc.roundedRect(totalsX, y - 4, totalsW, 34, 5).fill(COLORS.goldTint);
  doc.rect(totalsX, y - 4, 4, 34).fill(COLORS.gold);
  doc.fillColor(COLORS.ink).font(font.bold).fontSize(13); text('Total', totalsX + 14, y + 6);
  text(money(invoice.total), totalsX + 90, y + 6, { width: totalsW - 104, align: 'right' });
  y += 44;
  if (waived > 0) row('Early payment discount', '- ' + money(waived), { color: COLORS.green });
  row(isInvoice ? 'Amount paid' : 'Amount paid out', money(invoice.amount_paid));
  doc.moveTo(totalsX + 14, y - 4).lineTo(R - 14, y - 4).lineWidth(0.5).strokeColor(COLORS.line).stroke();
  y += 4;
  doc.fillColor(COLORS.ink).font(font.bold).fontSize(11); text('Balance due', totalsX + 14, y);
  doc.fillColor(balance > 0 ? COLORS.red : COLORS.green); text(money(balance), totalsX + 100, y, { width: totalsW - 114, align: 'right' });
  y += 24;

  if (early && !paid) {
    const noteW = CW - totalsW - 24;
    const body = `Pay on or before ${fmtDate(early.until)} and save ${money(early.amount)}. Amount due with the discount: ${money(round2(invoice.total - early.amount))}.`;
    doc.font(font.regular).fontSize(9.5);
    const noteH = 16 + 16 + doc.heightOfString(body, { width: noteW - 28 }) + 8;
    doc.rect(MARGIN, top, noteW, noteH).fill(COLORS.goldTint);
    doc.rect(MARGIN, top, 4, noteH).fill(COLORS.gold);
    doc.fillColor(COLORS.ink).font(font.bold).fontSize(10.5); text('Early payment discount', MARGIN + 16, top + 12);
    doc.fillColor(COLORS.ink2).font(font.regular).fontSize(9.5).text(body, MARGIN + 16, top + 30, { width: noteW - 28 });
  }
  if (isInvoice) {
    doc.fillColor(COLORS.ink).font(font.bold).fontSize(10.5); text('Thank you for shopping with ' + company.name + '.', MARGIN, Math.max(y, top + 120) + 10);
  }

  // ---------- footer on every page ----------
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;           // lets us write in the bottom margin without starting a new page
    const fy = doc.page.height - 40;
    doc.moveTo(MARGIN, fy - 10).lineTo(R, fy - 10).lineWidth(0.5).strokeColor(COLORS.line).stroke();
    doc.fillColor(COLORS.ink2).font(font.regular).fontSize(8.5);
    text([company.name, company.address, company.email, company.phone].filter(Boolean).join('  ·  '), MARGIN, fy, { width: CW - 80, ellipsis: true });
    text(`Page ${i + 1} of ${range.count}`, MARGIN, fy, { width: CW, align: 'right' });
  }
  doc.end();
}

module.exports = { streamInvoicePdf };