alter table users add column if not exists views integer not null default 0;
alter table users add column if not exists plays integer not null default 0;
alter table users add column if not exists last_activity timestamptz default now();
alter table users add column if not exists work_education text not null default '';
alter table users add column if not exists settings_header_show varchar(20) not null default 'memes';
alter table users add column if not exists settings_header_switch varchar(20) not null default 'random';
alter table users add column if not exists settings_header_top varchar(20) not null default 'tracks';

alter table tracks add column if not exists artist_name varchar(255) not null default '';
alter table tracks add column if not exists full_title varchar(255) not null default '';
alter table tracks add column if not exists buy_link text not null default '';
alter table tracks add column if not exists buy_title varchar(80) not null default '';
alter table tracks add column if not exists label_link text not null default '';

alter table playlists add column if not exists plays integer not null default 0;
alter table playlists add column if not exists dislikes integer not null default 0;
alter table playlists add column if not exists favorites integer not null default 0;
alter table playlists add column if not exists privacy varchar(40) not null default 'public';

alter table galleries add column if not exists dislikes integer not null default 0;
alter table galleries add column if not exists favorites integer not null default 0;
alter table galleries add column if not exists privacy varchar(40) not null default 'public';

alter table forum_threads add column if not exists description varchar(200) not null default '';

create table if not exists videos (
  id serial primary key,
  user_id integer not null references users(id),
  image text not null default '',
  file_path text not null default '',
  title varchar(255) not null,
  description text not null default '',
  tags text not null default '',
  category varchar(255) not null default 'Music video',
  privacy varchar(40) not null default 'public',
  views integer not null default 0,
  likes integer not null default 0,
  dislikes integer not null default 0,
  comments integer not null default 0,
  favorites integer not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id serial primary key,
  user_id integer references users(id),
  section varchar(40) not null,
  post_id integer not null,
  reason varchar(80) not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists site_notices (
  id serial primary key,
  slug varchar(80) not null unique,
  body text not null
);

create table if not exists artist_tags (
  track_id integer not null references tracks(id) on delete cascade,
  user_id integer not null references users(id) on delete cascade,
  name varchar(120) not null,
  primary key (track_id, name)
);

create index if not exists idx_tracks_cat on tracks(category);
create index if not exists idx_tracks_user on tracks(user_id);
create index if not exists idx_memes_user on memes(user_id);
create index if not exists idx_comments_post on comments(section, post_id);
create index if not exists idx_messages_to on messages(to_user, created_at desc);
create index if not exists idx_messages_from on messages(from_user, created_at desc);
create index if not exists idx_forum_threads_subject on forum_threads(subject_id, created_at desc);
create index if not exists idx_users_username on users(username);
create index if not exists idx_activities_user on activities(user_id, created_at desc);
