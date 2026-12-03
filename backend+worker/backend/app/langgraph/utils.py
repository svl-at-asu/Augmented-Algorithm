from time import perf_counter
from analysis_metrics import record_api
import json
import logging
import os

import anthropic
from langchain_core.messages import AIMessage
from typing import Literal
import requests

from models import ProgrammingLanguage


def call_anthropic_api(
    system_prompt: str,
    model: str | None = None,
    max_tokens: int = 8000,
    logger_name: str = "uvicorn.error",
) -> dict:
    """
    Anthropic APIを呼び出してレスポンスを取得する汎用関数

    Args:
        system_prompt: システムプロンプトの内容
        model: 使用するモデル名（省略時はANTHROPIC_MODEL、未設定時はSonnet 5.5）
        max_tokens: 最大トークン数
        logger_name: ロガー名

    Returns:
        dict: レスポンス内容とメッセージを含む辞書
        - actual_content: レスポンスのコンテンツ部分
        - messages: AIMessageのリスト
    """
    logger_instance = logging.getLogger(logger_name)

    try:
        client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY"),
        )
        anthropic_messages = [{"role": "user", "content": system_prompt.strip()}]

        logger_instance.debug(f"Anthropic messages: {anthropic_messages}")

        selected_model = model or os.getenv("ANTHROPIC_MODEL", "").strip() or "claude-sonnet-5-5"
        # Keep the existing text-only generation budget on Sonnet 5.5.
        # extra_body supports the new API fields with the currently pinned SDK.
        options = {}
        if selected_model == "claude-sonnet-5-5":
            options["extra_body"] = {
                "thinking": {"type": "between_tools"},
                "output_config": {"effort": "high"},
            }
        api_started = perf_counter()
        response = client.messages.create(
            model=selected_model,
            max_tokens=max_tokens,
            messages=anthropic_messages,
            **options,
        )

        usage = response.usage
        record_api("anthropic", selected_model, dict(
            input=usage.input_tokens, output=usage.output_tokens,
            cache_read=getattr(usage, "cache_read_input_tokens", 0) or 0,
            cache_write=getattr(usage, "cache_creation_input_tokens", 0) or 0,
        ), perf_counter()-api_started)
        logger_instance.info(f"Anthropic API response: {response.content}")

        if hasattr(response, "usage"):
            logger_instance.info(f"Input tokens: {response.usage.input_tokens}")
            logger_instance.info(f"Output tokens: {response.usage.output_tokens}")

        if response.stop_reason == "max_tokens":
            raise RuntimeError("Claude output exceeded max_tokens; generated code is incomplete")
        actual_content = "".join(
            block.text for block in response.content
            if getattr(block, "type", None) == "text"
        )
        if not actual_content.strip():
            raise RuntimeError("Claude returned no text content")
        return {
            "actual_content": actual_content,
            "messages": [AIMessage(content=actual_content)],
        }

    except Exception as exc:
        if "response" not in locals() and "api_started" in locals():
            record_api("anthropic", selected_model, None, perf_counter()-api_started, "failed", str(exc))
        logger_instance.exception("Anthropic API call failed")
        raise


def build_code(language: ProgrammingLanguage, executable_code: str) -> dict:
    lang_to_endpoint = {
        "Python": os.getenv("PYTHON_WORKER_ENDPOINT", ""),
        "JavaScript": os.getenv("JAVASCRIPT_WORKER_ENDPOINT", ""),
    }

    endpoint = lang_to_endpoint[language]

    try:
        response = requests.post(
            endpoint,
            headers={
                "Content-Type": "application/json",
            },
            json={
                "code": executable_code,
                "language": language,
            },
            timeout=5,
        )

        data = response.json()

        # The Lambda runtime itself failed (timeout, out of memory, crash) before the
        # handler could return: the response is {errorMessage, errorType}.
        if isinstance(data, dict) and isinstance(data.get("errorMessage"), str):
            error_type = data.get("errorType")
            prefix = f"Worker error ({error_type})" if error_type else "Worker error"
            return {"success": False, "error": f"{prefix}: {data['errorMessage']}"}

        # Local Lambda emulator returns the raw handler output ({statusCode, body});
        # a deployed Lambda (Function URL) returns the body itself.
        payload = data.get("body", data)
        if isinstance(payload, str):
            payload = json.loads(payload)

        if not payload["success"]:
            return {"success": False, "error": payload["error"]}

        return {"success": True, "result": payload["result"]}

    except requests.exceptions.RequestException as e:
        return {"success": False, "error": f"{str(e)}"}
    except Exception as e:
        return {"success": False, "error": f"{str(e)}"}
