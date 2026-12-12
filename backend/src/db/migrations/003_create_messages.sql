CREATE TABLE messages (
    id         BIGSERIAL PRIMARY KEY,
    room_id    BIGINT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    sender_id  UUID   NOT NULL REFERENCES users(id),
    client_id  UUID   NOT NULL,
    text       TEXT,
    image_url  TEXT,
    video_url  TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (sender_id, client_id),
    CHECK (text IS NOT NULL OR image_url IS NOT NULL OR video_url IS NOT NULL)
);

CREATE INDEX idx_messages_room_id_id ON messages (room_id, id DESC);