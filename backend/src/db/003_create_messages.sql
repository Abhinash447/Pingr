
-- CREATE TABLE messages (
--   id         BIGSERIAL PRIMARY KEY,
--   room_id    BIGINT NOT NULL REFERENCES rooms(id),
--   sender_id  BIGINT NOT NULL REFERENCES users(id),
--   content    TEXT NOT NULL,
--   client_id  UUID NOT NULL,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   UNIQUE (sender_id, client_id)
-- );