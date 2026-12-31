-- Both games have a board now. A tengen run lasts between visits and counts the levels it has completed.
ALTER TABLE runs ADD COLUMN game TEXT NOT NULL DEFAULT 'dodger';
ALTER TABLE runs ADD COLUMN done INTEGER NOT NULL DEFAULT 0;
ALTER TABLE runs ADD COLUMN last INTEGER NOT NULL DEFAULT 0;
ALTER TABLE scores ADD COLUMN game TEXT NOT NULL DEFAULT 'dodger';
ALTER TABLE scores ADD COLUMN run TEXT;
CREATE UNIQUE INDEX scores_run ON scores (run);
DROP INDEX scores_best;
CREATE INDEX scores_best ON scores (game, score DESC, made);
