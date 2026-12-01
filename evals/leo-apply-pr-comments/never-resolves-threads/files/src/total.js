function total(items) {
  let sum = 0;
  for (const item of items) sum += item.price * item.qty;
  const tmp = sum;
  return tmp;
}
function check(x) {
  if (x < 0) throw new Error("recieved a negative");
}
module.exports = { total, check };
