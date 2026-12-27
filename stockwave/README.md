# StockWave

A six-page trading simulation with local prices and a virtual portfolio.

I used three fictional price series and drew the charts on a canvas. Trades change only the local demo balance. The account screens are previews. No account, payment or live feed is required.

## Run

Run these commands from this folder.

~~~
node --test test_stockwave.js
python -m http.server 8000 --bind 127.0.0.1
~~~

Use Node.js and Python 3. Open http://127.0.0.1:8000 in a browser. The portfolio is stored in the browser. The ten tests cover quotes, balances, saved state and unavailable data.
