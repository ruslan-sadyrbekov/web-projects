async function loadPreview() {
  const list = document.getElementById("homeQuotes");
  try {
    const stocks = await fetchAllStocks(stockSymbols);
    list.replaceChildren();
    for (const stock of stocks) {
      const row = document.createElement("li");
      row.textContent = stock.symbol + "  " + stock.close.toFixed(2) + " USD";
      list.append(row);
    }
    drawChart(document.getElementById("previewChart"),
      stocks[0].history.map(point => ({ date: point.date, value: point.close })), "USD");
  } catch (error) {
    list.textContent = "Demo prices unavailable. Open Market to retry.";
  }
}
loadPreview();
