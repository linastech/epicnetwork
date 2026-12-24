import Link from "next/link";

export function Pager({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (p: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <div className="pager" style={{ marginTop: 16 }}>
      <span>
        {page} out of {pages}
      </span>
      {page > 1 && <Link href={href(page - 1)}>‹</Link>}
      {page < pages && <Link href={href(page + 1)}>›</Link>}
    </div>
  );
}
