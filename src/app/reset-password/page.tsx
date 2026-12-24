export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; e?: string }>;
}) {
  const { t, e } = await searchParams;
  return (
    <form className="form" action="/api/auth/reset" method="post" style={{ maxWidth: 360 }}>
      <h3>Choose a new password</h3>
      {e && <p className="hint bad">Password must have 6 letters and 1 number</p>}
      <input type="hidden" name="token" value={t || ""} />
      <input name="password" type="password" placeholder="New password" required />
      <button className="btn" type="submit">
        Save
      </button>
    </form>
  );
}
