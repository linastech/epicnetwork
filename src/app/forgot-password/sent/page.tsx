import Link from "next/link";

export default async function ForgotSent({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  return (
    <div>
      <h4 style={{ fontWeight: 700, textAlign: "center", marginTop: 50 }}>
        Please check your email for confirmation link
      </h4>
      <p className="sample" style={{ textAlign: "center" }}>
        No mailer is configured. Sample reset link:
      </p>
      {t && (
        <p style={{ textAlign: "center" }}>
          <Link href={`/reset-password?t=${t}`}>Reset password</Link>
        </p>
      )}
    </div>
  );
}
