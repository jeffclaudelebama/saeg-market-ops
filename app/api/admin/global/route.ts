import { NextRequest, NextResponse } from "next/server";
import { can } from "@/lib/rbac";
import { buildAdminSummaryFromMock } from "@/lib/server/mock-backend";
import { AdminFilters, AppRole } from "@/lib/types";

export async function GET(request: NextRequest) {
  const role = (request.headers.get("x-saeg-role") as AppRole | null) ?? null;
  if (!can({ role, action: "viewAdminDashboard" })) {
    return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const filters: Partial<AdminFilters> = {
    marketId: searchParams.get("marketId") ?? undefined,
    date: searchParams.get("date") ?? undefined,
    service: (searchParams.get("service") as AdminFilters["service"]) ?? undefined,
    module: (searchParams.get("module") as AdminFilters["module"]) ?? undefined,
    status: (searchParams.get("status") as AdminFilters["status"]) ?? undefined
  };

  return NextResponse.json(buildAdminSummaryFromMock(filters));
}

