import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fileId = Number(id);

    if (!Number.isInteger(fileId) || fileId <= 0) {
      return NextResponse.json({ error: "Invalid file ID" }, { status: 400 });
    }

    const fastApiEndpoint = process.env.FASTAPI_ENDPOINT ?? "";
    if (!fastApiEndpoint) {
      return NextResponse.json(
        { error: "FASTAPI_ENDPOINT is not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(`${fastApiEndpoint}/file-analysis/${fileId}`, {
      method: "DELETE",
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.detail ?? data?.error ?? "Failed to delete file" },
        { status: response.status }
      );
    }

    return NextResponse.json(data ?? { success: true, file_id: fileId });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
