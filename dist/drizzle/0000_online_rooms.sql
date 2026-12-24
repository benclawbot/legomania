CREATE TABLE lm_rooms (
 code TEXT PRIMARY KEY,
 track_id TEXT NOT NULL,
 laps INTEGER NOT NULL CHECK (laps IN (1,3,5)),
 mode TEXT NOT NULL CHECK (mode IN ('race','roam')),
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 start_at INTEGER,
 closed_at INTEGER
);
--> statement-breakpoint
CREATE INDEX lm_rooms_expiry ON lm_rooms(expires_at);
--> statement-breakpoint
CREATE TABLE lm_seats (
 code TEXT NOT NULL REFERENCES lm_rooms(code) ON DELETE CASCADE,
 seat INTEGER NOT NULL CHECK (seat BETWEEN 0 AND 3),
 token_hash TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 ready INTEGER NOT NULL DEFAULT 0,
 last_seen INTEGER NOT NULL,
 left_at INTEGER,
 seq INTEGER NOT NULL DEFAULT 0,
 pose TEXT,
 finish_time REAL,
 PRIMARY KEY (code,seat)
);
--> statement-breakpoint
CREATE TABLE lm_prisms (
 code TEXT NOT NULL REFERENCES lm_rooms(code) ON DELETE CASCADE,
 prism TEXT NOT NULL,
 seat INTEGER NOT NULL,
 collected_at INTEGER NOT NULL,
 PRIMARY KEY(code,prism)
);
