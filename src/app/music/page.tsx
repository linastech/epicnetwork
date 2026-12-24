import { MusicBrowse } from "@/components/MusicBrowse";

export default async function MusicPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  return <MusicBrowse kind="tracks" tab="overview" searchParams={await searchParams} />;
}
