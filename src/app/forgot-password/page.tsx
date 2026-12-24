export default async function ForgotPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; e?: string }>;
}) {
  const q = await searchParams;
  return (
    <form className="form" action="/api/auth/forgot" method="post" style={{ maxWidth: 360 }}>
      <h3>Forgot your password?</h3>
      {q.e === "expired" && <p className="hint bad">That reset link has expired.</p>}
      <p>Enter your username or email. There is no mailer in this revival, so the next screen shows the reset link.</p>
      <input name="email" placeholder="Username or email" required />
      <button className="btn" type="submit">
        Send
      </button>
    </form>
  );
}
