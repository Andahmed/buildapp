import { notFound } from "next/navigation";
import { isGameKitEnabled } from "@/lib/games/kit";
import KitBuilder from "./builder";

export const metadata = { title: "اعمل لعبتك" };
export const dynamic = "force-dynamic";

export default function KitPage() {
  if (!isGameKitEnabled()) notFound();
  return <KitBuilder />;
}
