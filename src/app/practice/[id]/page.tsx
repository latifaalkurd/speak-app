import { notFound } from "next/navigation";
import Practice from "@/components/Practice";
import { getScenario } from "@/lib/scenarios";

export default async function PracticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getScenario(id);
  if (!s) notFound();
  return <Practice scenario={s} />;
}
