const demoHoldings = [
  { symbol: "AAPL", quantity: 12, entryPrice: 170.00 },
  { symbol: "GOOGL", quantity: 8, entryPrice: 145.00 },
  { symbol: "MSFT", quantity: 5, entryPrice: 310.00 }
];

const defaultCash = { main: 50000, spending: 10000 };
const cashKey = "stockwave-demo-cash-v1";
const maxCash = 1000000000;

function validCash(cash) {
  return cash && Number.isSafeInteger(cash.main) && Number.isSafeInteger(cash.spending) &&
    cash.main >= 0 && cash.spending >= 0 && cash.main + cash.spending <= maxCash;
}

function readCash(storage) {
  try {
    const cash = JSON.parse(storage.getItem(cashKey));
    if (validCash(cash)) return { main: cash.main, spending: cash.spending };
  } catch {
    // A blocked or invalid browser store starts with the demo balances.
  }
  return { ...defaultCash };
}

function saveCash(storage, cash) {
  if (!validCash(cash)) return false;
  try {
    storage.setItem(cashKey, JSON.stringify(cash));
    return true;
  } catch {
    return false;
  }
}

function parseAmount(text) {
  const amount = String(text).trim().replace(",", ".");
  if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) {
    throw new Error("Enter a positive amount with at most two decimal places.");
  }
  const [whole, fraction = ""] = amount.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > maxCash) {
    throw new Error("Enter a positive amount within the demo limit.");
  }
  return cents;
}

function applyCashAction(cash, action, amount) {
  if (!validCash(cash)) throw new Error("Invalid cash balance.");
  const cents = parseAmount(amount);
  const next = { ...cash };
  if (action === "deposit") {
    next.main += cents;
  } else if (action === "withdraw" || action === "move") {
    if (cents > cash.main) throw new Error("Insufficient demo cash in the main pot.");
    next.main -= cents;
    if (action === "move") next.spending += cents;
  } else {
    throw new Error("Unknown cash action.");
  }
  if (!validCash(next)) throw new Error("Demo cash limit exceeded.");
  return next;
}

function eurosInCents(usd, rate) {
  return Math.round(usd * rate * 100);
}

function calculatePortfolio(data, cash) {
  if (!validCash(cash)) throw new Error("Invalid cash balance.");
  const positions = demoHoldings.map(holding => {
    const stock = data.stocks.find(item => item.symbol === holding.symbol);
    if (!stock) throw new Error("Missing portfolio quote.");
    const value = eurosInCents(stock.close, data.usdToEur) * holding.quantity;
    const cost = eurosInCents(holding.entryPrice, data.usdToEur) * holding.quantity;
    return { symbol: stock.symbol, name: stock.name, quantity: holding.quantity,
      value, cost, profit: value - cost };
  });
  const invested = positions.reduce((sum, item) => sum + item.value, 0);
  const cost = positions.reduce((sum, item) => sum + item.cost, 0);
  const profit = invested - cost;
  return { positions, invested, cost, profit, profitPercent: cost ? profit / cost * 100 : 0,
    cash: cash.main + cash.spending, total: invested + cash.main + cash.spending };
}

function portfolioHistory(data) {
  return data.stocks[0].history.map((point, index) => {
    const total = demoHoldings.reduce((sum, holding) => {
      const stock = data.stocks.find(item => item.symbol === holding.symbol);
      return sum + eurosInCents(stock.history[index].close, data.usdToEur) * holding.quantity;
    }, 0);
    return { date: point.date, value: total / 100 };
  });
}

if (typeof module !== "undefined") {
  module.exports = { defaultCash, cashKey, readCash, saveCash, parseAmount,
    applyCashAction, calculatePortfolio, portfolioHistory };
}
