import json
import logging
import traceback

root_logger = logging.getLogger()
root_logger.setLevel("INFO")

from algorithm_visualizer import Commander


def handler(event, context):
    """
    AWS Lambda handler function
    Processes user code and returns visualization commands
    """
    # Lambda関数の状態をクリア
    import sys

    if "algorithm_visualizer" in sys.modules:
        # モジュールを再ロードして状態をリセット
        import importlib

        importlib.reload(sys.modules["algorithm_visualizer"])

    # ユーザーコードの取得
    user_code = None

    if isinstance(event.get("body"), str):
        # Function URL / API Gateway 経由
        try:
            body = json.loads(event["body"])
            user_code = body.get("code")
        except json.JSONDecodeError:
            return {
                "statusCode": 400,
                "body": json.dumps(
                    {"success": False, "error": "Invalid JSON in request body"}
                ),
            }
    elif event.get("code"):
        # Lambda UI Test など直接渡された場合
        user_code = event["code"]

    # root_logger.info(f"userCode has been set: {user_code.replace(chr(10), '\\n')}")

    if not user_code:
        return {
            "statusCode": 400,
            "body": json.dumps({"success": False, "error": "No code provided"}),
        }

    try:
        # 状態を完全にリセット
        Commander.init()

        exec(user_code, globals())

        commands = Commander.toJson()
        # root_logger.info(f"successful result: {commands}")

        return {"statusCode": 200, "body": {"success": True, "result": commands}}
    except Exception as e:
        # エラーの詳細情報（行数を含む）を取得
        error_traceback = traceback.format_exc()
        error_message = f"Error: {str(e)}\n{error_traceback}"

        root_logger.error(f"error: {error_message}")
        return {"statusCode": 400, "body": {"success": False, "error": error_message}}
