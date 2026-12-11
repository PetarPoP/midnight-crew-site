-- "Tvoj auto? Javi se" requests from the garage page.
CREATE TABLE IF NOT EXISTS join_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  ip_hash TEXT NOT NULL,
  name TEXT,
  instagram TEXT,
  car TEXT,
  message TEXT
);
