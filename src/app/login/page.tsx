import Link from "next/link";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const { e } = await searchParams;
  return (
    <div className="split">
      <div>
        <h3>Sign in to epicnetwork!</h3>
        <p>Upload and share your tracks and memes!</p>
        <p>Listen to music from various record labels and artists</p>
        <p>Chat with friends and follow other people.</p>
        <p>Discover new music and art!</p>
        <p className="sample">Create your own account to use the control panel, or sign in if you already have one.</p>
      </div>
      <form className="form" action="/api/auth/login" method="post">
        <h3>Sign In</h3>
        <input name="username" placeholder="Username" required />
        <input name="password" type="password" placeholder="Password" required />
        {e && <p className="hint bad">The username or password you typed in is incorrect</p>}
        <button className="btn grey" type="submit" style={{ justifySelf: "end" }}>
          Sign In
        </button>
        <p>
          <Link href="/forgot-password">Forgot your password?</Link>
          <br />
          New to epicnetwork? <Link href="/register">Create account</Link>
        </p>
      </form>
    </div>
  );
}
