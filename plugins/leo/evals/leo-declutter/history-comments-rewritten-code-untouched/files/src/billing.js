// ---------- helpers ----------

// changed on 2024-03-01 to fix the rounding bug from ticket 123
function cents(amount) {
  return Math.round(amount * 100);
}

// const oldCents = (amount) => parseInt(amount * 100);

// Keep the cap: the payment provider rejects charges over 999999 cents.
function charge(amount) {
  return Math.min(cents(amount), 999999);
}

module.exports = { cents, charge };
