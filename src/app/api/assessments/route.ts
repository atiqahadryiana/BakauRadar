import { NextResponse } from "next/server";
import {
  computeRegistrySummary,
  exportRegistryToCsv,
  readAllAssessments,
} from "@/lib/mangrovecare/store";

export async function GET(req: Request) {
  try {
    const records = await readAllAssessments();
    const url = new URL(req.url);
    const format = url.searchParams.get("format");

    if (format === "csv") {
      const csv = exportRegistryToCsv(records);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="BakauRadar_Inspection_Registry.csv"',
        },
      });
    }

    return NextResponse.json({
      records,
      summary: computeRegistrySummary(records),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to read inspection registry.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
