function lineTotal(unitPrice, quantity, taxRate) {
  return Math.round(unitPrice * quantity * (1 + taxRate) * 100) / 100;
}

function invoiceTotal(lines) {
  return lines.reduce((acc, line) => acc + lineTotal(line.unitPrice, line.quantity, line.taxRate), 0);
}

module.exports = { lineTotal, invoiceTotal };
