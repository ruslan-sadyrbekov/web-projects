# Movie picker

Pick an unwatched movie and save watch history in SQLite.

I replaced the original catalogue with four fictional films and ratings. The Flask app creates a database on first use. Each browser has its own selection and the watch history is shared by the local app.

## Run

Use Python 3.13 in a fresh environment. Run these commands from this folder.

~~~
python -m pip install -r requirements.txt
python -m unittest -v
python server.py
~~~

Open http://127.0.0.1:5051 to select a film. The test checks request tokens, separate browser sessions and an exhausted watchlist.
