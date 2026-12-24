import { RegisterForm } from "@/components/RegisterForm";

const errors: Record<string, string> = {
  name: "Name is required",
  user: "Username is required",
  user_taken: "Username already taken",
  link: "Page link is required",
  link_taken: "Link is already taken",
  email: "The email address you have entered is invalid",
  email_taken: "Sorry, this email is already taken",
  pass: "Password must have 6 letters and 1 number",
  match: "Passwords don’t match",
  gender: "Select your gender",
  terms: "You must agree to the terms",
  captcha: "Invalid code",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const { e } = await searchParams;
  const code = String(Math.floor(1000 + Math.random() * 9000));
  return (
    <div className="split">
      <div className="promo">
        {[
          ["Discover", "#ff5a1f", "⌕"],
          ["Play", "#2d7bff", "🔊"],
          ["Share", "#2bb36b", "📢"],
          ["Upload", "#6a3cff", "🔊"],
          ["Interact", "#2bb36b", "📢"],
          ["Chat", "#6a3cff", "🔊"],
        ].map(([t, c, i]) => (
          <div className="promo-row" key={t}>
            <div className="tile" style={{ background: c as string }}>
              {i}
            </div>
            <div>
              <h3 style={{ marginBottom: 4 }}>{t}</h3>
              <p>
                A man must be big enough to admit his mistakes, smart enough to profit from them, and strong
                enough to correct them.
              </p>
            </div>
          </div>
        ))}
      </div>
      <div>
        {e && <p className="hint bad">{errors[e] || "Please check the form"}</p>}
        <RegisterForm captcha={code} />
      </div>
    </div>
  );
}
