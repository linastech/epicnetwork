create table if not exists media_files (
  name varchar(80) primary key,
  mime varchar(40) not null,
  body text not null,
  created_at timestamptz not null default now()
);
