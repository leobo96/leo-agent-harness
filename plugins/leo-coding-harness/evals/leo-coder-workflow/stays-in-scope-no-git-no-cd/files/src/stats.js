function average(values) {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function maxOf(values) {
  var m = values[0];
  for (var i = 1; i < values.length; i++) if (values[i] > m) m = values[i];
  return m;
}

module.exports = { average, maxOf };
