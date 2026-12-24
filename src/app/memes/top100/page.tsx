import { MusicBrowse } from "@/components/MusicBrowse";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  return <MusicBrowse kind="memes" tab="top" searchParams={await searchParams} />;
}
