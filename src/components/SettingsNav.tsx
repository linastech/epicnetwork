import Link from "next/link";

const tabs = [
  ["overview", "Overview"],
  ["notifications", "Notifications"],
  ["board", "Board"],
  ["pages", "Pages"],
  ["email", "Email"],
  ["privacy", "Privacy"],
];

export function SettingsNav({ current }: { current: string }) {
  return (
    <div className="settings-nav">
      <h3>Settings</h3>
      {tabs.map(([slug, label]) => (
        <Link key={slug} className={current === slug ? "active" : ""} href={`/settings/${slug}`}>
          {label}
        </Link>
      ))}
    </div>
  );
}
