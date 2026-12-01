const mapper = Array.prototype.forEach;
export const c = (xs) => { const r = []; mapper.call(xs, (x) => r.push(x + 1)); return r; };
