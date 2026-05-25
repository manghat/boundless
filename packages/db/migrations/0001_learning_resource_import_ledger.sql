create table if not exists learning_events (
  event_id text primary key,
  name text not null,
  workspace_id text not null,
  learner_id text not null,
  session_id text not null,
  actor_type text not null,
  aggregate_id text not null,
  occurred_at timestamptz not null,
  payload jsonb not null
);

create index if not exists learning_events_workspace_occurred_at_idx
  on learning_events (workspace_id, occurred_at);

create index if not exists learning_events_aggregate_idx
  on learning_events (workspace_id, aggregate_id);

create table if not exists learning_resource_projections (
  resource_id text not null,
  workspace_id text not null,
  learner_id text not null,
  projection_version integer not null,
  title text not null,
  url text not null,
  channel_name text not null,
  transcript_available boolean not null,
  imported_at timestamptz not null,
  resource jsonb not null,
  updated_at timestamptz not null default now(),
  constraint learning_resource_projections_pk primary key (workspace_id, resource_id)
);

create index if not exists learning_resource_projections_workspace_updated_at_idx
  on learning_resource_projections (workspace_id, updated_at);

create table if not exists outbox_records (
  outbox_id text primary key,
  event_id text not null references learning_events(event_id) on delete cascade,
  event_name text not null,
  workspace_id text not null,
  status text not null default 'pending',
  attempts integer not null default 0,
  created_at timestamptz not null,
  available_at timestamptz not null,
  payload jsonb not null
);

create index if not exists outbox_records_pending_idx
  on outbox_records (status, available_at);

create index if not exists outbox_records_workspace_idx
  on outbox_records (workspace_id);
