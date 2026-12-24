create table if not exists captchas (
  id varchar(64) primary key,
  code varchar(8) not null,
  expires_at timestamptz not null
);
