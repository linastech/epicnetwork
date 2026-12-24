import { headers } from "next/headers";
import { getIdentity, type IdentityRequest } from "../../cursor/identity";
import { sql } from "./db";

export async function viewerIsOwner(source?: IdentityRequest): Promise<boolean> {
  const identity = await getIdentity(source ?? (await headers()));
  if (!identity.verified || identity.kind !== "person") return false;
  await sql(`
    create table if not exists site_owner (
      id integer primary key check (id = 1),
      cursor_sub text not null unique
    )
  `);
  await sql("insert into site_owner (id, cursor_sub) values (1, $1) on conflict (id) do nothing", [
    identity.sub,
  ]);
  const rows = await sql<{ cursor_sub: string }>("select cursor_sub from site_owner where id = 1");
  return rows[0]?.cursor_sub === identity.sub;
}
