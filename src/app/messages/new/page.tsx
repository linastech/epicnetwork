import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

export default async function NewMessage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; e?: string }>;
}) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const { to, e } = await searchParams;
  return (
    <form className="form" action="/api/messages" method="post" style={{ maxWidth: 520 }}>
      <div className="forum-head">
        <h3>New Message</h3>
        <div className="tabs">
          <Link href="/messages/inbox">Inbox</Link>
          <Link href="/messages/sent">Sent</Link>
          <Link href="/messages/deleted">Deleted</Link>
        </div>
      </div>
      {e === "missing" && <p className="hint bad">User not found</p>}
      {e === "blocked" && <p className="hint bad">You cannot message this user</p>}
      <input name="to" defaultValue={to} placeholder="Username" required />
      <textarea name="message" placeholder="Type your message here" required />
      <div className="row2">
        <button className="btn" type="submit">
          Send
        </button>
        <Link className="btn grey" href="/messages/inbox" style={{ display: "grid", placeItems: "center" }}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
