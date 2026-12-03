import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { requestId, seconds } = await request.json();
    if (typeof requestId !== "string" || !/^[0-9a-f-]{36}$/i.test(requestId) ||
        typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0 || seconds > 86400) {
      return NextResponse.json({ error: "Invalid timing" }, { status: 400 });
    }
    const response = await fetch(`${process.env.FASTAPI_ENDPOINT}/llm/metrics/${requestId}/client-time`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seconds }), cache: "no-store",
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: "Failed to record timing" }, { status: 500 });
  }
}
