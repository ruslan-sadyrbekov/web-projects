let marketData = null;
let cash;
let storage = null;
let pointCount = 6;
try {
  storage = window.localStorage;
} catch {
  // Storage is optional for the local demo.
}
cash = readCash(storage);

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function signedEuro(value) {
  return (value > 0 ? "+" : "") + formatEuro(value);
}

function setCashControls(enabled) {
  document.querySelectorAll("#cashActions button, #cashAmount").forEach(control => {
    control.disabled = !enabled;
  });
}

function renderPortfolio() {
  const result = calculatePortfolio(marketData, cash);
  setText("totalValue", formatEuro(result.total));
  setText("profitValue", signedEuro(result.profit));
  setText("profitPercent", (result.profitPercent > 0 ? "+" : "") + result.profitPercent.toFixed(2) + "%");
  setText("cashTotal", formatEuro(result.cash));
  setText("mainCash", formatEuro(cash.main));
  setText("spendingCash", formatEuro(cash.spending));
  setText("investmentTotal", formatEuro(result.invested));
  const profit = document.getElementById("profitValue");
  profit.classList.toggle("negative", result.profit < 0);

  const list = document.getElementById("investmentList");
  list.replaceChildren();
  for (const position of result.positions) {
    const row = document.createElement("li");
    row.className = "investment-item";
    const name = document.createElement("div");
    name.className = "investment-name";
    name.textContent = position.symbol + " · " + position.quantity + " shares";
    const values = document.createElement("div");
    values.className = "investment-value";
    values.textContent = formatEuro(position.value);
    const change = document.createElement("small");
    change.className = position.profit < 0 ? "negative" : "positive";
    change.textContent = signedEuro(position.profit);
    values.append(change);
    row.append(name, values);
    list.append(row);
  }

  const history = portfolioHistory(marketData).slice(-pointCount);
  drawChart(document.getElementById("portfolioChart"), history, "EUR");
  setText("chartCaption", "Sample holdings value · " + history.length + " points · FX " + marketData.usdToEur.toFixed(2) + " EUR/USD");
  document.querySelectorAll("[data-points]").forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.points) === pointCount));
  });
}

async function loadPortfolio() {
  const retry = document.getElementById("retryPortfolio");
  retry.disabled = true;
  setCashControls(false);
  setText("portfolioStatus", "Loading demo holdings...");
  try {
    marketData = await fetchMarket();
    renderPortfolio();
    setText("portfolioStatus", "Synthetic holdings and fixed sample conversion rate.");
    setCashControls(true);
  } catch (error) {
    marketData = null;
    for (const id of ["totalValue", "profitValue", "profitPercent", "cashTotal", "mainCash", "spendingCash", "investmentTotal"]) {
      setText(id, "—");
    }
    document.getElementById("investmentList").replaceChildren();
    const chart = document.getElementById("portfolioChart");
    chart.getContext("2d").clearRect(0, 0, chart.width, chart.height);
    setText("chartCaption", "Sample holdings history");
    setText("portfolioStatus", "Unable to load demo portfolio. " + error.message);
  } finally {
    retry.disabled = false;
  }
}

document.getElementById("retryPortfolio").addEventListener("click", loadPortfolio);
document.querySelectorAll("[data-points]").forEach(button => {
  button.addEventListener("click", () => {
    pointCount = Number(button.dataset.points);
    if (marketData) renderPortfolio();
  });
});

document.querySelectorAll("[data-action]").forEach(button => {
  button.addEventListener("click", () => {
    if (!marketData) return;
    try {
      cash = applyCashAction(cash, button.dataset.action, document.getElementById("cashAmount").value);
      const saved = saveCash(storage, cash);
      renderPortfolio();
      document.getElementById("cashAmount").value = "";
      setText("cashStatus", saved ? "Demo balance updated." : "Demo balance updated for this page only.");
    } catch (error) {
      setText("cashStatus", error.message);
    }
  });
});

document.getElementById("resetCash").addEventListener("click", () => {
  if (!marketData) return;
  cash = { ...defaultCash };
  const saved = saveCash(storage, cash);
  renderPortfolio();
  setText("cashStatus", saved ? "Demo balances reset." : "Demo balances reset for this page only.");
});
loadPortfolio();
