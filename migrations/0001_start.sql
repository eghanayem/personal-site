-- Small saved values: last song, last film, spotify sign-in
CREATE TABLE store (key TEXT PRIMARY KEY, value TEXT NOT NULL, saved INTEGER NOT NULL);
-- One row per game of dodger, so a score can be checked against how long the game really took
CREATE TABLE runs (id TEXT PRIMARY KEY, started INTEGER NOT NULL);
CREATE TABLE scores (id INTEGER PRIMARY KEY, name TEXT NOT NULL, score INTEGER NOT NULL, made INTEGER NOT NULL);
CREATE INDEX scores_best ON scores (score DESC, made);
