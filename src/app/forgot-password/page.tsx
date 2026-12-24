import Link from "next/link";

export default async function ForgotPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const q = await searchParams;
  return (
    <form className="form" action="/api/auth/forgot" method="post" style={{ maxWidth: 360 }}>
      <h3>Forgot your password?</h3>
      {q.e === "expired" && <p className="hint bad">That reset link has expired.</p>}
      <p>Enter your username or email. If you are signed in, change your password from Settings instead.</p>
      <input name="email" placeholder="Username or email" required />
      <button className="btn" type="submit">
        Send
      </button>
      <p>
        <Link href="/settings/overview">Settings</Link>
      </p>
    </form>
  );
}
