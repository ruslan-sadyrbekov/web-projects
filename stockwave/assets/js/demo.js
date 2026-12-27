const stockSymbols = ["AAPL", "GOOGL", "MSFT"];

function validateMarket(data) {
  function validPrice(value) {
    return Number.isFinite(value) && value > 0 && value <= 1000000;
  }
  if (!data || data.currency !== "USD" || !validPrice(data.usdToEur) ||
      !Array.isArray(data.stocks) || data.stocks.length !== stockSymbols.length) {
    throw new Error("Invalid demo market data.");
  }

  const symbols = new Set();
  let dates = null;
  for (const stock of data.stocks) {
    if (!stock || !stockSymbols.includes(stock.symbol) || symbols.has(stock.symbol) ||
        !["name", "industry", "description"].every(key =>
          typeof stock[key] === "string" && stock[key].trim()) ||
        !validPrice(stock.open) || !validPrice(stock.close) ||
        !Array.isArray(stock.history) || stock.history.length < 2) {
      throw new Error("Invalid demo stock.");
    }
    const stockDates = [];
    for (const point of stock.history) {
      if (!point || typeof point.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(point.date) ||
          !validPrice(point.close) ||
          (stockDates.length && point.date <= stockDates[stockDates.length - 1])) {
        throw new Error("Invalid demo price history.");
      }
      stockDates.push(point.date);
    }
    if (stock.history[stock.history.length - 1].close !== stock.close ||
        stock.history[stock.history.length - 2].close !== stock.open ||
        (dates && stockDates.join(",") !== dates.join(","))) {
      throw new Error("Inconsistent demo price history.");
    }
    dates = stockDates;
    symbols.add(stock.symbol);
  }
  return data;
}

async function fetchMarket(fetcher = fetch) {
  const response = await fetcher("data/market.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Market data could not be loaded (HTTP ${response.status}).`);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Market data contains invalid JSON.");
  }
  return validateMarket(data);
}

async function fetchAllStocks(symbols, fetcher = fetch) {
  const data = await fetchMarket(fetcher);
  return symbols.map(symbol => {
    const stock = data.stocks.find(item => item.symbol === symbol);
    if (!stock) throw new Error("Unknown demo stock.");
    return stock;
  });
}

function formatChange(change) {
  const rounded = Math.round(change * 100) / 100;
  const cls = rounded > 0 ? "green" : rounded < 0 ? "red" : "neutral";
  const sign = rounded > 0 ? "+" : "";
  return { text: sign + rounded.toFixed(2), cls };
}

function formatEuro(cents) {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "EUR" });
}

function drawChart(canvas, points, currency) {
  const context = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const margin = { left: 66, right: 16, top: 16, bottom: 32 };
  const values = points.map(point => point.value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const spread = high - low || 1;
  const x = index => margin.left + index * (width - margin.left - margin.right) / (points.length - 1);
  const y = value => height - margin.bottom -
    (value - low) / spread * (height - margin.bottom - margin.top);

  context.clearRect(0, 0, width, height);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.font = "12px system-ui";
  context.fillStyle = "#525a62";
  context.strokeStyle = "#dce2e8";
  for (let i = 0; i <= 2; i++) {
    const value = low + spread * i / 2;
    const pos = y(value);
    context.beginPath();
    context.moveTo(margin.left, pos);
    context.lineTo(width - margin.right, pos);
    context.stroke();
    context.fillText(value.toFixed(2), 5, pos + 4);
  }
  context.fillText(currency, 5, 12);
  context.fillText(points[0].date, margin.left, height - 8);
  context.textAlign = "right";
  context.fillText(points[points.length - 1].date, width - margin.right, height - 8);
  context.textAlign = "left";
  context.strokeStyle = "#008cff";
  context.lineWidth = 2.5;
  context.beginPath();
  points.forEach((point, index) => {
    if (index === 0) context.moveTo(x(index), y(point.value));
    else context.lineTo(x(index), y(point.value));
  });
  context.stroke();
  context.lineWidth = 1;
}

if (typeof module !== "undefined") {
  module.exports = { stockSymbols, validateMarket, fetchMarket, fetchAllStocks, formatChange, formatEuro };
}
