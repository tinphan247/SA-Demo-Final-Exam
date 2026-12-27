CREATE TABLE IF NOT EXISTS events (
  id          BIGSERIAL PRIMARY KEY,
  stream_id   VARCHAR(64) NOT NULL,
  version     INT NOT NULL,
  event_type  VARCHAR(64) NOT NULL,
  payload     JSONB NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (stream_id, version)
);

CREATE TABLE IF NOT EXISTS snapshots (
  stream_id   VARCHAR(64) NOT NULL,
  version     INT NOT NULL,
  state_json  JSONB NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (stream_id, version)
);
