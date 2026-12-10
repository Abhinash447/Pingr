-- powers keyset pagination and "messages since last seen"
CREATE INDEX idx_messages_room_id_id ON messages (room_id, id DESC);