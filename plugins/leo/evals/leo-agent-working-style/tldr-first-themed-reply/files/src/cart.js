let items = [];
function add(item) { items.push(item); }
function total() {
  let sum = 0;
  for (const item of items) sum += item.price * item.qty;
  return sum;
}
function clear() { items = []; }
module.exports = { add, total, clear };
