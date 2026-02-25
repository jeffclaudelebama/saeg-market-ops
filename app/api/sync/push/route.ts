import { NextRequest, NextResponse } from "next/server";
import { can } from "@/lib/rbac";
import { pushRecordsToMock } from "@/lib/server/mock-backend";
import { UnifiedRecord } from "@/lib/types";

type PushBody = {
  deviceId: string;
  userId?: string;
  role?: UnifiedRecord["serviceRole"];
  records: Array<UnifiedRecord & { pk: string }>;
  templates?: Array<{ id: string; marketId: string; name: string; updatedAt: number; sections: unknown }>;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as PushBody;
  const role = body.role ?? (request.headers.get("x-saeg-role") as UnifiedRecord["serviceRole"] | null) ?? null;

  if (!Array.isArray(body.records)) {
    return NextResponse.json({ error: "Payload records invalide" }, { status: 400 });
  }

  const filtered = body.records.filter((record) =>
    can({
      role,
      action: record.status === "DRAFT" ? "createDraft" : "view",
      module: record.module
    }) || can({ role, action: "viewAdminDashboard" })
  );

  const result = pushRecordsToMock(filtered);
  return NextResponse.json({
    mode: "mock_memory",
    okIds: result.okIds,
    errors: result.errors,
    skipped: body.records.length - filtered.length
  });
}

