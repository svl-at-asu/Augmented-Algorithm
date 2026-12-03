import { NextRequest, NextResponse } from "next/server";
import { getExtensionFromLanguage } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, language, imageId, sourcePageImageId, sourceRegion } = body;
    const fastApiEndpoint = process.env.FASTAPI_ENDPOINT ?? "";
    // remove data url prefix
    const imageBase64 = imageUrl.split(",")[1];

    const ocrUrl = `${fastApiEndpoint}/llm/generate-code`;

    const genCodeResponse = await fetch(ocrUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_id: imageId,
        source_page_image_id: sourcePageImageId,
        source_region: sourceRegion,
        language,
        image_base64: imageBase64,
      }),
    });

    const generatedCodeData = await genCodeResponse.json();

    if (!genCodeResponse.ok) {
      throw new Error(
        `HTTP error! status: ${genCodeResponse.status}, ${
          generatedCodeData.detail || generatedCodeData.error || genCodeResponse.statusText
        }`,
      );
    }

    if (generatedCodeData.statusCode === 400) {
      throw new Error(
        `HTTP error! status: ${generatedCodeData.statusCode}, ${generatedCodeData.body.error}`,
      );
    }

    const {
      code,
      algorithm_name,
      time_complexity,
      space_complexity,
      ocr_result,
    } = generatedCodeData;

    const response = {
      requestId: generatedCodeData.request_id,
      resultId: generatedCodeData.pseudocode_result_id,
      content: code,
      name:
        algorithm_name.toLowerCase() +
        "_" +
        imageId +
        "." +
        getExtensionFromLanguage(language),
      imageId,
      key: uuidv4(),
      ocr: ocr_result.structured_text_lines,
      complexity: {
        time: time_complexity,
        space: space_complexity,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
