import { NextRequest, NextResponse } from "next/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9][0-9]*$/.test(id)) return NextResponse.json({ error: "Invalid result ID" }, { status: 400 });
  const endpoint = process.env.FASTAPI_ENDPOINT;
  if (!endpoint) return NextResponse.json({ error: "FASTAPI_ENDPOINT is not configured" }, { status: 500 });
  try {
    const body = await request.json();
    if (typeof body.code !== "string") return NextResponse.json({ error: "Code must be a string" }, { status: 400 });
    const response = await fetch(`${endpoint}/llm/results/${id}/edited-code`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: body.code }),
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: "Failed to save edited code" }, { status: 502 });
  }
}
