CREATE TABLE IF NOT EXISTS learningiot_projects (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
    author text NOT NULL CHECK (char_length(author) BETWEEN 2 AND 32),
    board text NOT NULL,
    notes text NOT NULL CHECK (char_length(notes) <= 200),
    part_count smallint NOT NULL,
    wire_count smallint NOT NULL,
    snapshot jsonb NOT NULL,
    saved_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS learningiot_projects_board_id
    ON learningiot_projects (board, id DESC);

CREATE TABLE IF NOT EXISTS learningiot_publish_quota (
    day date PRIMARY KEY,
    total integer NOT NULL,
    peers jsonb NOT NULL
);
