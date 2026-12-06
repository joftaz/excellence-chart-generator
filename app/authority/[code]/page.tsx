import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorityView } from "@/components/authority/AuthorityView";
import { getAuthorityData } from "@/lib/data/queries";

// Rendered on first request and cached; the database is only needed at runtime (not at image build time).
export const revalidate = 3600;

type Props = { params: Promise<{ code: string }> };

const parseCode = (code: string) => (/^\d+$/.test(code) ? Number(code) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = parseCode((await params).code);
  const data = code === null ? null : await getAuthorityData(code);
  return { title: data ? `${data.authority.name} - מדד בגרות הייטק` : "מדד בגרות הייטק" };
}

export default async function AuthorityPage({ params }: Props) {
  const code = parseCode((await params).code);
  const data = code === null ? null : await getAuthorityData(code);
  if (!data) notFound();
  return <AuthorityView data={data} />;
}
