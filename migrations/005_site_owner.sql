create table if not exists site_owner (
  id integer primary key check (id = 1),
  cursor_sub text not null unique
);
