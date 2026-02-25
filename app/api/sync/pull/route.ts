import { NextRequest, NextResponse } from "next/server";
import { can } from "@/lib/rbac";
import { pullRecordsFromMock } from "@/lib/server/mock-backend";
import { AdminFilters, AppRole } from "@/lib/types";

export async function GET(request: NextRequest) {
  const role = (request.headers.get("x-saeg-role") as AppRole | null) ?? null;
  if (!role) {
    return NextResponse.json({ error: "Rôle manquant" }, { status: 401 });
  }
  if (!can({ role, action: "view" })) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const since = Number(searchParams.get("since") ?? "0");
  const filters: Partial<AdminFilters> = {
    marketId: searchParams.get("marketId") ?? undefined,
    module: (searchParams.get("module") as AdminFilters["module"]) ?? undefined,
    status: (searchParams.get("status") as AdminFilters["status"]) ?? undefined,
    service: (searchParams.get("service") as AdminFilters["service"]) ?? undefined
  };
  const rows = pullRecordsFromMock({ since, filters });
  return NextResponse.json({ mode: "mock_memory", records: rows });
}

