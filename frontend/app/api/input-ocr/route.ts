import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl } = body;

    // Convert data URL to buffer
    const imageBase64 = imageUrl.split(",")[1];

    const fastApiEndpoint = process.env.FASTAPI_ENDPOINT ?? "";
    const argsOcrUrl = `${fastApiEndpoint}/ocr/upload-args`;

    const argsOcrResponse = await fetch(argsOcrUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image_base64: imageBase64 }),
    });

    const argsOcrData = await argsOcrResponse.json();

    console.log("argsOcrData: ", argsOcrData);

    if (!argsOcrResponse.ok) {
      throw new Error(
        `HTTP error! status: ${argsOcrResponse.status}, ${argsOcrData.error}`
      );
    }

    if (argsOcrData.statusCode === 400) {
      throw new Error(
        `HTTP error! status: ${argsOcrData.statusCode}, ${argsOcrData.body.error}`
      );
    }

    return NextResponse.json({
      text: argsOcrData.text,
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
