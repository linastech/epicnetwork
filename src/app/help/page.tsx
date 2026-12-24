import Link from "next/link";

export default function Page() {
  return (
    <div className="legal">
      <h3>Help</h3>
      <p>Sample login: demo / epic2012. Staff: shinigami / epic2012.</p>
      <ul>
        <li>
          <Link href="/register">Create Account</Link>
        </li>
        <li>
          <Link href="/upload">Upload music or memes</Link>
        </li>
        <li>
          <Link href="/forum">Forum</Link>
        </li>
        <li>
          <Link href="/messages/inbox">Messages</Link>
        </li>
        <li>
          <Link href="/settings">Settings</Link>
        </li>
        <li>
          <Link href="/contact">Contact</Link>
        </li>
      </ul>
    </div>
  );
}
