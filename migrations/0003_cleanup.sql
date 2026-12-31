-- Starting a game clears out abandoned runs. With this it goes straight to the old ones instead of reading them all.
CREATE INDEX runs_old ON runs (game, last);
