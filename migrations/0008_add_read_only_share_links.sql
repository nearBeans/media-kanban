-- 読み出し専用の共有リンク。URLを知っている人だけが、そのボードを閲覧できる。
CREATE TABLE share_tokens (
    token TEXT NOT NULL PRIMARY KEY CHECK (length(token) = 32 AND lower(token) = token),
    board_id TEXT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX share_tokens_board_id_idx ON share_tokens(board_id);
