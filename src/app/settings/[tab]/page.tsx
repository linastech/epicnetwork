import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { COUNTRIES } from "@/lib/site";
import { SettingsNav } from "@/components/SettingsNav";
import { AccountDanger, SettingsOverview } from "@/components/SettingsOverview";

const tabs = ["overview", "notifications", "board", "pages", "email", "privacy"];

export default async function SettingsTab({
  params,
  searchParams,
}: {
  params: Promise<{ tab: string }>;
  searchParams: Promise<{ e?: string; ok?: string }>;
}) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const { tab } = await params;
  if (!tabs.includes(tab)) redirect("/settings/overview");
  const { e, ok } = await searchParams;
  const settings = await sql<{
    notifications: unknown;
    board: unknown;
    email: unknown;
    privacy: unknown;
    sharing: unknown;
    interests: string;
  }>("select notifications, board, email, privacy, sharing, interests from user_settings where user_id = $1", [me.id]);
  const s = settings[0];
  const json = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, string>) : {});

  return (
    <div>
      <SettingsNav current={tab} />
      {ok && <div className="notice-ok">Saved</div>}
      {e === "link" && <p className="hint bad">Link is already taken</p>}
      {e === "email" && <p className="hint bad">Sorry, this email is already taken</p>}
      {e === "pass" && <p className="hint bad">Password must have 6 letters and 1 number</p>}
      {e === "current" && <p className="hint bad">Current password is incorrect</p>}
      {e === "type" && <p className="hint bad">That image type is not allowed</p>}
      {e === "size" && <p className="hint bad">That image is too large</p>}
      {tab === "overview" && (
        <>
          <SettingsOverview me={me} interests={s?.interests || ""} countries={COUNTRIES} />
          <AccountDanger />
        </>
      )}
      {tab === "notifications" && (
        <CheckForm tab="notifications" fields={["messages", "likes", "comments", "follows", "friends", "uploads"]} data={json(s?.notifications)} />
      )}
      {tab === "board" && (
        <CheckForm tab="board" fields={["show_memes", "show_tracks", "show_comments", "allow_posts"]} data={json(s?.board)} />
      )}
      {tab === "pages" && (
        <CheckForm tab="pages" fields={["show_on_people", "index_profile", "share_tracks"]} data={json(s?.sharing)} />
      )}
      {tab === "email" && (
        <CheckForm tab="email" fields={["newsletter", "digest", "message_mail", "friend_mail"]} data={json(s?.email)} />
      )}
      {tab === "privacy" && (
        <CheckForm
          tab="privacy"
          fields={["profile_public", "hide_online", "friends_only_messages", "show_activity"]}
          data={json(s?.privacy)}
        />
      )}
    </div>
  );
}

function CheckForm({
  tab,
  fields,
  data,
}: {
  tab: string;
  fields: string[];
  data: Record<string, string>;
}) {
  return (
    <form className="form" action="/api/settings" method="post" style={{ maxWidth: 420 }}>
      <input type="hidden" name="tab" value={tab} />
      {fields.map((f) => (
        <label className="check" key={f}>
          <input type="checkbox" name={f} defaultChecked={data[f] !== "off"} /> {f.replace(/_/g, " ")}
        </label>
      ))}
      <button className="btn" type="submit">
        Save
      </button>
    </form>
  );
}
