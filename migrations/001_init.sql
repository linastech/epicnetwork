create table if not exists users (
  id serial primary key,
  email varchar(254) not null unique,
  first_name varchar(255) not null default '',
  last_name varchar(255) not null default '',
  username varchar(64) not null unique,
  page_link varchar(200) not null unique,
  password varchar(255) not null,
  logins integer not null default 0,
  last_login timestamptz,
  profile_picture text not null default '',
  user_type integer not null default 1,
  images_count integer not null default 0,
  tracks_count integer not null default 0,
  videos_count integer not null default 0,
  followers integer not null default 0,
  following integer not null default 0,
  friends integer not null default 0,
  is_page boolean not null default false,
  profile_category varchar(255) not null default 'User',
  page_name varchar(200) not null default '',
  phone varchar(50) not null default '',
  hometown varchar(254) not null default '',
  location varchar(300) not null default '',
  birthday date,
  gender varchar(100) not null default '',
  orientation varchar(200) not null default '',
  relationship varchar(200) not null default '',
  description text not null default '',
  newsletter boolean not null default false,
  email_confirmed boolean not null default true,
  hidden boolean not null default false,
  is_staff boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists user_tokens (
  id serial primary key,
  user_id integer not null references users(id) on delete cascade,
  token varchar(80) not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists password_resets (
  id serial primary key,
  user_id integer not null references users(id) on delete cascade,
  token varchar(80) not null unique,
  expires_at timestamptz not null
);

create table if not exists user_settings (
  user_id integer primary key references users(id) on delete cascade,
  notifications jsonb not null default '{}'::jsonb,
  board jsonb not null default '{}'::jsonb,
  email jsonb not null default '{}'::jsonb,
  privacy jsonb not null default '{}'::jsonb,
  sharing jsonb not null default '{}'::jsonb,
  conversation_look integer not null default 1,
  interests text not null default ''
);

create table if not exists tracks (
  id serial primary key,
  user_id integer not null references users(id),
  image text not null default '',
  wave text not null default '',
  length varchar(10) not null default '0:00',
  file_path text not null default '',
  title varchar(255) not null,
  description text not null default '',
  tags text not null default '',
  category varchar(255) not null default 'Electronic',
  sub_category varchar(255) not null default '',
  location varchar(255) not null default '',
  label varchar(255) not null default '',
  privacy varchar(40) not null default 'public',
  downloadable boolean not null default false,
  show_comments boolean not null default true,
  key varchar(20) not null default 'A',
  bpm integer,
  views integer not null default 0,
  likes integer not null default 0,
  dislikes integer not null default 0,
  shares integer not null default 0,
  downloads integer not null default 0,
  comments integer not null default 0,
  favorites integer not null default 0,
  plays integer not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists memes (
  id serial primary key,
  user_id integer not null references users(id),
  image text not null default '',
  title varchar(255) not null,
  description text not null default '',
  tags text not null default '',
  category varchar(255) not null default 'Funny',
  privacy varchar(40) not null default 'public',
  downloadable boolean not null default false,
  views integer not null default 0,
  likes integer not null default 0,
  dislikes integer not null default 0,
  shares integer not null default 0,
  comments integer not null default 0,
  favorites integer not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists comments (
  id serial primary key,
  user_id integer not null references users(id),
  section varchar(40) not null,
  post_id integer not null,
  parent_id integer not null default 0,
  message text not null,
  image text not null default '',
  likes integer not null default 0,
  dislikes integer not null default 0,
  deleted boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists reactions (
  id serial primary key,
  user_id integer not null references users(id),
  section varchar(40) not null,
  post_id integer not null,
  kind varchar(20) not null,
  created_at timestamptz not null default now(),
  unique (user_id, section, post_id, kind)
);

create table if not exists messages (
  id serial primary key,
  from_user integer not null references users(id),
  to_user integer not null references users(id),
  message text not null,
  status varchar(20) not null default 'unread',
  deleted_by integer[] not null default '{}',
  spam boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id serial primary key,
  type integer not null default 2,
  action varchar(300) not null,
  user_id integer not null references users(id),
  actor_id integer references users(id),
  source_id integer not null default 0,
  section varchar(100) not null default '',
  body text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists relations (
  id serial primary key,
  related_to integer not null references users(id),
  user_id integer not null references users(id),
  type varchar(40) not null,
  status integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id serial primary key,
  user_id integer not null references users(id),
  kind varchar(40) not null default 'blog',
  title varchar(255) not null default '',
  message text not null,
  source varchar(255) not null default '',
  likes integer not null default 0,
  comments integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists playlists (
  id serial primary key,
  user_id integer not null references users(id),
  title varchar(250) not null,
  description text not null default '',
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists playlist_tracks (
  playlist_id integer not null references playlists(id) on delete cascade,
  track_id integer not null references tracks(id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, track_id)
);

create table if not exists galleries (
  id serial primary key,
  user_id integer not null references users(id),
  title varchar(250) not null,
  description text not null default '',
  likes integer not null default 0,
  views integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists gallery_memes (
  gallery_id integer not null references galleries(id) on delete cascade,
  meme_id integer not null references memes(id) on delete cascade,
  position integer not null default 0,
  primary key (gallery_id, meme_id)
);

create table if not exists groups (
  id serial primary key,
  user_id integer not null references users(id),
  title varchar(200) not null,
  description text not null default '',
  members integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists group_members (
  group_id integer not null references groups(id) on delete cascade,
  user_id integer not null references users(id) on delete cascade,
  primary key (group_id, user_id)
);

create table if not exists forum_categories (
  id serial primary key,
  title varchar(20) not null,
  row_order integer not null default 0
);

create table if not exists forum_subjects (
  id serial primary key,
  category_id integer not null references forum_categories(id) on delete cascade,
  title varchar(40) not null,
  description varchar(90) not null default '',
  featured boolean not null default true,
  threads integer not null default 0,
  comments integer not null default 0
);

create table if not exists forum_threads (
  id serial primary key,
  subject_id integer not null references forum_subjects(id) on delete cascade,
  user_id integer not null references users(id),
  title varchar(90) not null,
  body text not null,
  views integer not null default 0,
  likes integer not null default 0,
  comments integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists forum_replies (
  id serial primary key,
  thread_id integer not null references forum_threads(id) on delete cascade,
  user_id integer not null references users(id),
  parent_id integer not null default 0,
  body text not null,
  likes integer not null default 0,
  dislikes integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists banners (
  id serial primary key,
  title varchar(60) not null,
  image text not null default '',
  video text not null default '',
  link text not null default '',
  duration_seconds integer not null default 5,
  privacy varchar(20) not null default 'public',
  position integer not null default 1,
  scheduled_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists activities (
  id serial primary key,
  user_id integer not null references users(id),
  actor_id integer not null references users(id),
  action varchar(80) not null,
  section varchar(40) not null default '',
  source_id integer not null default 0,
  body text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists view_log (
  id serial primary key,
  section varchar(40) not null,
  post_id integer not null,
  viewer_key varchar(80) not null,
  created_at timestamptz not null default now()
);

create table if not exists blocks (
  user_id integer not null references users(id) on delete cascade,
  blocked_id integer not null references users(id) on delete cascade,
  primary key (user_id, blocked_id)
);
