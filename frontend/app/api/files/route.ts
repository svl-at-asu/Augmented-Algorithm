import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    const fastApiEndpoint = process.env.FASTAPI_ENDPOINT ?? "";
    const uploadUrl = `${fastApiEndpoint}/file-analysis/upload`;

    const response = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        `HTTP error! status: ${response.status}, ${
          data.error || response.statusText
        }`
      );
    }

    if (data.statusCode === 400) {
      throw new Error(
        `HTTP error! status: ${data.statusCode}, ${data.body.error}`
      );
    }

    return NextResponse.json({
      id: data.file_id,
      filename: data.file_name ?? data.filename,
      uploaded_at: data.created_at,
    });
  } catch (error) {
    console.error("Error processing file:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
