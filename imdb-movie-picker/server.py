"""Local demo. Each browser keeps its selected film; writes are committed."""
from pathlib import Path
from datetime import datetime, timezone
from contextlib import contextmanager
import os, secrets, sqlite3
from flask import Flask, render_template, session, redirect, request, abort
BASE=Path(__file__).resolve().parent

def create_app(database=None):
    app=Flask(__name__,template_folder=str(BASE/'templates'))
    app.secret_key=os.environ.get('SECRET_KEY') or secrets.token_hex(32)
    app.config.update(SESSION_COOKIE_HTTPONLY=True,SESSION_COOKIE_SAMESITE='Lax')
    db=Path(database) if database else BASE/'instance/movies.db'
    if not db.exists():
        db.parent.mkdir(parents=True,exist_ok=True)
        con = sqlite3.connect(db)
        try:
            with con:
                con.execute("CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT, year INTEGER, rating REAL, watched INTEGER DEFAULT 0, watched_date TEXT)")
                con.executemany("INSERT INTO movies (title, year, rating) VALUES (?, ?, ?)", [
                    ("Fog Over the Footbridge", 2018, 7.1),
                    ("Second Train North", 2021, 7.4),
                    ("The Yellow Ticket", 1999, 6.8),
                    ("A Small Observatory", 2012, 8.0)
                ])
        finally:
            con.close()
    @contextmanager
    def connect():
        con=sqlite3.connect(db)
        try:
            with con:yield con
        finally:con.close()
    @app.before_request
    def csrf():
        session.setdefault('csrf',secrets.token_urlsafe(24))
        if request.method=='POST' and not secrets.compare_digest(request.form.get('csrf',''),session['csrf']):abort(400)
    @app.get('/')
    def index():
        with connect() as con:
            movie=con.execute('SELECT * FROM movies WHERE id=?',(session.get('movie_id',-1),)).fetchone()
            history=con.execute('SELECT * FROM movies WHERE watched=1 ORDER BY watched_date DESC').fetchall()
        return render_template('portfolio.html',movie=movie,history=history)
    @app.post('/next')
    def next_movie():
        with connect() as con:row=con.execute('SELECT id FROM movies WHERE COALESCE(watched,0)=0 ORDER BY RANDOM() LIMIT 1').fetchone()
        if row:session['movie_id']=row[0]
        else:session.pop('movie_id',None)
        return redirect('/')
    @app.post('/watched')
    def watched():
        if 'movie_id' not in session:abort(400,'Select a movie first.')
        with connect() as con:con.execute('UPDATE movies SET watched=1,watched_date=? WHERE id=?',(datetime.now(timezone.utc).isoformat(timespec='seconds'),session['movie_id']))
        session.pop('movie_id',None)
        return redirect('/')
    return app

if __name__=='__main__':create_app().run(host='127.0.0.1',port=5051,debug=False)
