import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h3>404</h3>
      <p>That page does not exist.</p>
      <Link href="/">Home</Link>
    </div>
  );
}
