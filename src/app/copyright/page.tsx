export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  const { sent } = await searchParams;
  return (
    <div className="legal">
      <h3>Copyright</h3>
      {sent && <div className="notice-ok">Report received.</div>}
      <p>
        If you believe content on Epic Network infringes your copyright, use Report on the track or meme page, or send
        the form below. Staff see reports in the control panel.
      </p>
      <form className="form" action="/api/report" method="post" style={{ maxWidth: 480 }}>
        <input type="hidden" name="section" value="copyright" />
        <input type="hidden" name="post_id" value="0" />
        <select name="reason">
          <option>This is my work</option>
          <option>Has no permission</option>
          <option>Other</option>
        </select>
        <textarea name="details" placeholder="Links, titles, and more information" required />
        <button className="btn" type="submit">
          Submit
        </button>
      </form>
    </div>
  );
}
