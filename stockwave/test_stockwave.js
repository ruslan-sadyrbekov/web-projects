const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("./data/market.json");
const { stockSymbols, validateMarket, fetchMarket, fetchAllStocks, formatChange, formatEuro } =
  require("./assets/js/demo.js");
const { defaultCash, cashKey, readCash, saveCash, parseAmount, applyCashAction,
  calculatePortfolio, portfolioHistory } = require("./assets/js/portfolio-data.js");

function fakeStorage(initial = {}) {
  const values = { ...initial };
  return {
    getItem: key => values[key] ?? null,
    setItem: (key, value) => { values[key] = value; }
  };
}

test("complete market data and quote directions", () => {
  assert.equal(validateMarket(data), data);
  assert.deepEqual(data.stocks.map(stock => stock.symbol), stockSymbols);
  assert.deepEqual(data.stocks.map(stock => formatChange(stock.close - stock.open)), [
    { text: "+4.25", cls: "green" },
    { text: "-3.00", cls: "red" },
    { text: "0.00", cls: "neutral" }
  ]);
});

test("rejects malformed, duplicate and inconsistent prices", () => {
  const duplicates = structuredClone(data);
  duplicates.stocks[1].symbol = "AAPL";
  assert.throws(() => validateMarket(duplicates), /Invalid demo stock/);
  const negative = structuredClone(data);
  negative.stocks[0].close = -1;
  assert.throws(() => validateMarket(negative), /Invalid demo stock/);
  const wrongHistory = structuredClone(data);
  wrongHistory.stocks[2].history[5].close = 500;
  assert.throws(() => validateMarket(wrongHistory), /Inconsistent/);
  const repeatedDate = structuredClone(data);
  repeatedDate.stocks[0].history[1].date = repeatedDate.stocks[0].history[0].date;
  assert.throws(() => validateMarket(repeatedDate), /Invalid demo price history/);
  assert.throws(() => validateMarket({ stocks: [] }), /Invalid demo market data/);
});

test("fetches only local fixture and selects stocks in requested order", async () => {
  const fakeFetch = async (url, options) => {
    assert.equal(url, "data/market.json");
    assert.equal(options.cache, "no-store");
    return { ok: true, json: async () => data };
  };
  assert.equal(await fetchMarket(fakeFetch), data);
  const stocks = await fetchAllStocks(["MSFT", "AAPL"], fakeFetch);
  assert.deepEqual(stocks.map(stock => stock.symbol), ["MSFT", "AAPL"]);
  await assert.rejects(() => fetchAllStocks(["UNKNOWN"], fakeFetch), /Unknown demo stock/);
});

test("handles HTTP, invalid JSON and network errors", async () => {
  await assert.rejects(() => fetchMarket(async () => ({ ok: false, status: 503 })), /HTTP 503/);
  await assert.rejects(() => fetchMarket(async () => ({
    ok: true, json: async () => { throw new SyntaxError("bad JSON"); }
  })), /invalid JSON/);
  await assert.rejects(() => fetchMarket(async () => { throw new Error("offline"); }), /offline/);
});

test("calculates holdings and totals using fixed sample FX", () => {
  const result = calculatePortfolio(validateMarket(data), defaultCash);
  assert.equal(result.positions.length, 3);
  assert.equal(result.positions[1].profit, -2160);
  assert.equal(result.cost, 427500);
  assert.equal(result.invested, 445461);
  assert.equal(result.profit, 17961);
  assert.equal(result.profitPercent.toFixed(2), "4.20");
  assert.equal(result.cash, 60000);
  assert.equal(result.total, 505461);
  assert.equal(formatEuro(result.total), "€5,054.61");
});

test("portfolio history matches final holdings value", () => {
  const history = portfolioHistory(data);
  assert.equal(history.length, 6);
  assert.equal(history[0].value, 4239);
  assert.equal(history[5].value, 4454.61);
  assert.equal(Math.round(history[5].value * 100), calculatePortfolio(data, defaultCash).invested);
});

test("parses cents without accepting misleading numeric input", () => {
  assert.equal(parseAmount(" 10.25 "), 1025);
  assert.equal(parseAmount("0,01"), 1);
  assert.equal(parseAmount("12"), 1200);
  for (const bad of ["", "0", "-1", "1.001", "1e2", "xyz", "99999999999999999"]) {
    assert.throws(() => parseAmount(bad));
  }
});

test("demo cash deposit, move and withdrawal preserve correct totals", () => {
  const deposit = applyCashAction(defaultCash, "deposit", "50");
  assert.deepEqual(deposit, { main: 55000, spending: 10000 });
  const moved = applyCashAction(deposit, "move", "25.50");
  assert.deepEqual(moved, { main: 52450, spending: 12550 });
  const withdrawn = applyCashAction(moved, "withdraw", "10");
  assert.deepEqual(withdrawn, { main: 51450, spending: 12550 });
  assert.equal(calculatePortfolio(data, withdrawn).total, 509461);
  assert.deepEqual(defaultCash, { main: 50000, spending: 10000 });
});

test("invalid cash operation leaves previous state intact", () => {
  const cash = { ...defaultCash };
  assert.throws(() => applyCashAction(cash, "withdraw", "500.01"), /Insufficient/);
  assert.throws(() => applyCashAction(cash, "move", "700"), /Insufficient/);
  assert.throws(() => applyCashAction(cash, "deposit", "10000000"), /limit/);
  assert.throws(() => applyCashAction(cash, "unknown", "5"), /Unknown/);
  assert.deepEqual(cash, defaultCash);
});

test("browser cash storage restores, resets corrupt values and supports blocked storage", () => {
  const store = fakeStorage();
  assert.deepEqual(readCash(store), defaultCash);
  const cash = applyCashAction(defaultCash, "deposit", "1.45");
  assert.equal(saveCash(store, cash), true);
  assert.deepEqual(readCash(store), cash);
  assert.equal(saveCash(store, { main: -1, spending: 0 }), false);
  assert.deepEqual(readCash(store), cash);
  const corrupt = fakeStorage({ [cashKey]: '{"main":-5,"spending":10}' });
  assert.deepEqual(readCash(corrupt), defaultCash);
  assert.deepEqual(readCash(fakeStorage({ [cashKey]: "{broken" })), defaultCash);
  assert.equal(saveCash(null, cash), false);
  assert.deepEqual(readCash(null), defaultCash);
});
