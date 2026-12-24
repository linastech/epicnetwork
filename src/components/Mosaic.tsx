import Link from "next/link";

export function Mosaic({
  items,
}: {
  items: { href: string; image: string; title: string }[];
}) {
  const padded = [...items];
  while (padded.length < 10) padded.push({ href: "#", image: "", title: "" });
  return (
    <div className="mosaic">
      {padded.slice(0, 10).map((it, i) =>
        it.image ? (
          <Link href={it.href} key={i} title={it.title}>
            <img src={it.image} alt={it.title} />
          </Link>
        ) : (
          <div key={i} />
        ),
      )}
    </div>
  );
}
