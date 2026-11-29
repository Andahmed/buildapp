import { NextRequest, NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/seed";
import { startTeam, TEAMS } from "@/lib/team";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const { mission, employeeIds } = await req.json();
  if (!mission?.trim() || !Array.isArray(employeeIds) || employeeIds.length === 0) {
    return NextResponse.json({ error: "mission and employeeIds required" }, { status: 400 });
  }
  const teamId = await startTeam(mission.trim(), employeeIds.slice(0, 5));
  return NextResponse.json({ teamId });
}

export async function GET(req: NextRequest) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const t = TEAMS.get(id);
  if (!t) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ team: t });
}
