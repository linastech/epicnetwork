import { sql } from "./db";

export async function conversationPartners(meId: number) {
  return sql<{
    other: number;
    username: string;
    page_link: string;
    profile_picture: string;
    last_message: string;
    last_at: string;
    unread: string;
  }>(
    `select u.id as other, u.username, u.page_link, u.profile_picture,
            m.message as last_message, m.created_at::text as last_at,
            (select count(*)::text from messages m2
              where ((m2.from_user = u.id and m2.to_user = $1) or (m2.from_user = $1 and m2.to_user = u.id))
                and m2.to_user = $1 and m2.status = 'unread'
                and not ($1 = any(m2.deleted_by))) as unread
     from users u
     join lateral (
       select message, created_at from messages
       where ((from_user = $1 and to_user = u.id) or (from_user = u.id and to_user = $1))
         and not ($1 = any(deleted_by))
       order by created_at desc limit 1
     ) m on true
     where u.id <> $1
     order by m.created_at desc`,
    [meId],
  );
}
