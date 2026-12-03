import { NextRequest, NextResponse } from "next/server";

const lang_to_endpoint = {
  javascript: process.env.JAVASCRIPT_WORKER_ENDPOINT,
  python: process.env.PYTHON_WORKER_ENDPOINT,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, language } = body;

    if (!code) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    const lines = code.split("\n").map((line: string, i: number) => {
      const match = line.match(/(\.\s*delay\s*)\(\s*\)/g);
      if (match) {
        return line.replace(match[0], `.delay(${i})`);
      }
      return line;
    });
    const newCode = lines.join("\n");

    const response = await fetch(
      lang_to_endpoint[language as keyof typeof lang_to_endpoint] ?? "",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: newCode,
          language: language,
        }),
      },
    );

    const data = await response.json();

    // The Lambda runtime itself failed (timeout, out of memory, crash) before the
    // handler could return: the response is { errorMessage, errorType }.
    if (typeof data?.errorMessage === "string") {
      throw new Error(
        `Worker error${data.errorType ? ` (${data.errorType})` : ""}: ${data.errorMessage}`,
      );
    }

    // Local Lambda emulator returns the raw handler output ({ statusCode, body });
    // a deployed Lambda (Function URL) returns the body itself.
    const payload =
      typeof data?.body === "string"
        ? JSON.parse(data.body)
        : (data?.body ?? data);
    const status = data?.statusCode ?? response.status;

    if (!response.ok || status >= 400) {
      throw new Error(`HTTP error! status: ${status}, ${payload?.error}`);
    }

    const rawResult = payload?.result;

    if (typeof rawResult !== "string") {
      throw new Error("Result is not a string");
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(rawResult);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      throw new Error("Failed to parse result as JSON");
    }

    // パース結果が配列かチェック
    if (!Array.isArray(parsedResult)) {
      throw new Error("Parsed result is not an array");
    }

    return NextResponse.json({
      commands: parsedResult,
    });
  } catch (error: unknown) {
    console.error("Build API Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      {
        error: errorMessage,
      },
      { status: 500 },
    );
  }
}
