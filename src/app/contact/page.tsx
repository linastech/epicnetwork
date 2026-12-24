export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  const { sent } = await searchParams;
  return (
    <div className="legal">
      <h3>Contact</h3>
      {sent && <div className="notice-ok">Message sent to staff.</div>}
      <p>Write to Epic Network staff. Reports also appear in the control panel.</p>
      <form className="form" action="/api/contact" method="post" style={{ maxWidth: 480 }}>
        <input name="subject" placeholder="Subject" required />
        <textarea name="message" placeholder="Message" required />
        <button className="btn" type="submit">
          Send
        </button>
      </form>
    </div>
  );
}
