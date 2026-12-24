import Link from "next/link";

export default function ForgotSent() {
  return (
    <div>
      <h4 style={{ fontWeight: 700, textAlign: "center", marginTop: 50 }}>
        Please check your email for confirmation link
      </h4>
      <p className="sample" style={{ textAlign: "center" }}>
        If you are signed in, change your password from Settings.
      </p>
      <p style={{ textAlign: "center" }}>
        <Link href="/settings/overview">Settings</Link>
      </p>
    </div>
  );
}
