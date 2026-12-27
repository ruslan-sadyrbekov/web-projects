let stockData = [];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function updateStocks() {
  const container = document.getElementById("stockList");
  const status = document.getElementById("marketStatus");
  const retry = document.getElementById("retryMarket");
  container.replaceChildren();
  status.textContent = "Loading demo prices...";
  retry.disabled = true;

  try {
    stockData = await fetchAllStocks(stockSymbols);
    for (const data of stockData) {
      const row = element("button", "stock-item", undefined);
      row.type = "button";
      row.dataset.symbol = data.symbol;
      const nameBlock = element("span", "name-block");
      nameBlock.append(element("span", "symbol", data.symbol), element("span", "currency", data.name));
      const priceBlock = element("span", "price-block");
      const change = formatChange(data.close - data.open);
      priceBlock.append(
        element("span", "price", data.close.toFixed(2) + " USD"),
        element("span", "change " + change.cls, change.text + " USD")
      );
      row.append(nameBlock, priceBlock);
      row.addEventListener("click", () => openModal(data.symbol));
      container.append(row);
    }
    status.textContent = "3 stocks · Synthetic prices";
  } catch (error) {
    stockData = [];
    status.textContent = "Unable to load demo prices. " + error.message;
  } finally {
    retry.disabled = false;
  }
}

function openModal(symbol) {
  const data = stockData.find(stock => stock.symbol === symbol);
  if (!data) return;
  const modal = document.getElementById("stockModal");
  const title = document.getElementById("modalTitle");
  const infoBox = document.getElementById("modalCompanyInfo");
  const chart = document.getElementById("chartContainer");
  title.textContent = symbol + " Stock Chart";
  const points = data.history.map(point => ({ date: point.date, value: point.close }));
  infoBox.replaceChildren(
    element("h4", "", data.name),
    element("p", "", "Industry: " + data.industry),
    element("p", "", data.description),
    element("p", "", "Sample close: " + data.close.toFixed(2) + " USD · Change: " +
      formatChange(data.close - data.open).text + " USD")
  );
  modal.showModal();
  drawChart(chart, points, "USD");
}

function closeModal() {
  document.getElementById("stockModal").close();
}

document.getElementById("retryMarket").addEventListener("click", updateStocks);
document.getElementById("closeModal").addEventListener("click", closeModal);
updateStocks();
