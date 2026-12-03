import json
from time import perf_counter
from analysis_metrics import Metrics, current, step, record_api
from sqlalchemy import text
import logging
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from langgraph.langgraph_graph import builder

from models import OCRResult
from database import get_db
import utils
from db_models import PseudocodeAnalysisResult

logger = logging.getLogger("uvicorn.error")

router = APIRouter(prefix="/llm", tags=["llm"])


class EditedVisualization(BaseModel):
    code: str


@router.patch("/results/{result_id}/edited-code")
def save_edited_visualization(result_id: int, request: EditedVisualization,
                              db: Session = Depends(get_db)):
    result = db.get(PseudocodeAnalysisResult, result_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Generation result not found")
    result.edited_vis_code = request.code
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save edited code")
    return {"id": result_id, "saved": True}


def get_persisted_layout_id(image_id: int) -> int | None:
    """
    自動検出領域はlayout_analysis_results.id、手動領域は負のクライアントID。
    手動領域はDB上のlayout_idを持たないためNULLで保存する。
    """
    return image_id if image_id > 0 else None


def create_pseudocode_analysis_result(
    db: Session,
    layout_id: int | None,
    client_image_id: int,
    language: str,
) -> int | None:
    """
    分析リクエスト受信時点のPseudocodeAnalysisResultを作成する
    """
    try:
        pseudocode_result = PseudocodeAnalysisResult(
            layout_id=layout_id,
            client_image_id=client_image_id,
            algorithm_name="",
            pseudocode="",
            executable_code="",
            executable_vis_code="",
            visualization_methods=[],
            time_complexity="",
            space_complexity="",
            language=language,
        )

        db.add(pseudocode_result)
        db.flush()
        pseudocode_result_id = pseudocode_result.id
        db.commit()

        logger.info(f"PseudocodeAnalysisResult started with ID: {pseudocode_result_id}")
        return pseudocode_result_id
    except SQLAlchemyError as e:
        logger.error(f"Error creating PseudocodeAnalysisResult: {str(e)}")
        db.rollback()
        return None
    except Exception as e:
        logger.error(f"Unexpected error creating PseudocodeAnalysisResult: {str(e)}")
        db.rollback()
        return None


def save_pseudocode_analysis_result(
    db: Session,
    pseudocode_result_id: int | None,
    layout_id: int | None,
    client_image_id: int,
    pseudocode: str,
    final_state: dict,
    language: str,
    ocr_result: dict,
    source_page_image_id: int | None,
    source_region: dict | None,
) -> bool:
    """
    PseudocodeAnalysisResultを更新する

    Args:
        db: データベースセッション
        pseudocode_result_id: リクエスト開始時に作成したPseudocodeAnalysisResultのID
        layout_id: LayoutAnalysisResultのID
        client_image_id: フロントエンドで扱う領域ID
        pseudocode: 疑似コード
        final_state: LangGraphの最終状態
        language: プログラミング言語

    Returns:
        bool: 保存成功時True、失敗時False
    """
    try:
        pseudocode_result = None
        if pseudocode_result_id is not None:
            pseudocode_result = (
                db.query(PseudocodeAnalysisResult)
                .filter(PseudocodeAnalysisResult.id == pseudocode_result_id)
                .first()
            )

        if pseudocode_result is None:
            logger.warning(
                "Started PseudocodeAnalysisResult not found; creating result at completion"
            )
            pseudocode_result = PseudocodeAnalysisResult(
                layout_id=layout_id,
                client_image_id=client_image_id,
            )
            db.add(pseudocode_result)

        pseudocode_result.layout_id = layout_id
        pseudocode_result.client_image_id = client_image_id
        pseudocode_result.algorithm_name = final_state.get("algo_name", "")
        pseudocode_result.pseudocode = pseudocode
        pseudocode_result.executable_code = final_state.get("executable_algo_code", "")
        pseudocode_result.executable_vis_code = final_state.get(
            "executable_vis_code", ""
        )
        pseudocode_result.visualization_methods = final_state.get("vis_methods", [])
        pseudocode_result.time_complexity = final_state.get("time_complexity", "")
        pseudocode_result.space_complexity = final_state.get("space_complexity", "")
        pseudocode_result.language = language
        pseudocode_result.ocr_result = ocr_result
        pseudocode_result.source_page_image_id = source_page_image_id
        pseudocode_result.source_region = source_region

        db.commit()
        db.refresh(pseudocode_result)

        logger.info(f"PseudocodeAnalysisResult updated with ID: {pseudocode_result.id}")
        return True

    except SQLAlchemyError as e:
        logger.error(f"Error updating PseudocodeAnalysisResult: {str(e)}")
        db.rollback()
        return False
    except Exception as e:
        logger.error(f"Unexpected error updating PseudocodeAnalysisResult: {str(e)}")
        db.rollback()
        return False


class GenerateCodeResponse(BaseModel):
    pseudocode_result_id: int | None = None
    request_id: str | None = None
    image_id: int
    code: str = Field(..., description="Code")
    algorithm_name: str = Field(..., description="Algorithm name")
    time_complexity: str = Field(..., description="Time complexity")
    space_complexity: str = Field(..., description="Space complexity")
    language: str = Field(..., description="Language")
    ocr_result: OCRResult = Field(..., description="OCR result")


class SourceRegion(BaseModel):
    x: float
    y: float
    width: float = Field(gt=0)
    height: float = Field(gt=0)


class GenerateCodeRequest(BaseModel):
    source_page_image_id: int | None = None
    source_region: SourceRegion | None = None
    image_id: int
    language: str = Field(..., description="Language")
    image_base64: str = Field(..., description="Base64 encoded image data")


@router.post("/generate-code", response_model=GenerateCodeResponse)
def generate_code(request: GenerateCodeRequest, db: Session = Depends(get_db)):
    metrics = Metrics()
    metrics.data.update(image_id=request.image_id, language=request.language)
    token = current.set(metrics)
    status, error = "failed", None
    try:
        result = _generate_code(request, db)
        status = "completed"
        result["request_id"] = metrics.data["request_id"]
        return result
    except Exception as exc:
        error = str(exc)
        raise
    finally:
        metrics.finish(status, error)
        current.reset(token)
        logger.info("Analysis metrics: %s", json.dumps(metrics.data, ensure_ascii=False))
        try:
            db.rollback()
            db.execute(text("INSERT INTO analysis_metrics (request_id, data) VALUES (:id, CAST(:data AS JSONB))"),
                       {"id": metrics.data["request_id"], "data": json.dumps(metrics.data)})
            db.commit()
        except Exception:
            db.rollback()
            logger.exception("Failed to persist analysis metrics; JSON remains in server log")


def _generate_code(request: GenerateCodeRequest, db: Session):
    base64_image = request.image_base64
    persisted_layout_id = get_persisted_layout_id(request.image_id)
    pseudocode_result_id = create_pseudocode_analysis_result(
        db=db,
        layout_id=persisted_layout_id,
        client_image_id=request.image_id,
        language=request.language,
    )

    current.get().data["pseudocode_result_id"] = pseudocode_result_id
    utils.validate_base64_image(base64_image)
    temp_file_path = utils.save_base64_image(base64_image)
    ocr_started = perf_counter()
    try:
        with step("ocr"):
            ocr_response = utils.get_ocr_response(temp_file_path)
        record_api("google", "text_detection", {"unit": 1}, perf_counter()-ocr_started)
    except Exception as exc:
        record_api("google", "text_detection", None, perf_counter()-ocr_started, "failed", str(exc))
        raise

    if not ocr_response.full_text_annotation:
        logger.warning(f"No text detected: image_id={request.image_id}")
        raise HTTPException(status_code=500, detail="No text detected.")

    char_size = utils.calc_average_char_size(ocr_response.full_text_annotation)
    text_lines = utils.get_text_lines(
        ocr_response.full_text_annotation,
        char_size["height"] * 2,
        char_size["height"] * 1,
        char_size["width"] * 0.8,
    )

    logger.debug(f"text_lines type: {type(text_lines)}")
    logger.debug(f"text_lines content: {text_lines}")

    pseudocode = ""
    for line in text_lines:
        pseudocode += line["text"] + "\n"

    # # 既存のPseudocodeAnalysisResultをチェック
    # existing_result = (
    #     db.query(PseudocodeAnalysisResult)
    #     .filter(
    #         PseudocodeAnalysisResult.layout_id == request.image_id,
    #         PseudocodeAnalysisResult.language == request.language,
    #     )
    #     .first()
    # )

    # if existing_result:
    #     logger.info(
    #         f"Found existing PseudocodeAnalysisResult for layout_id={request.image_id}, language={request.language}"
    #     )

    #     # 既存の結果を返す
    #     response_data = {
    #         "image_id": request.image_id,
    #         "code": existing_result.executable_vis_code,
    #         "algorithm_name": existing_result.algorithm_name,
    #         "time_complexity": existing_result.time_complexity,
    #         "space_complexity": existing_result.space_complexity,
    #         "language": existing_result.language,
    #         "ocr_result": OCRResult(
    #             width=ocr_response.full_text_annotation.pages[0].width,
    #             height=ocr_response.full_text_annotation.pages[0].height,
    #             text=ocr_response.text_annotations[0].description,
    #             structured_text_lines=text_lines,
    #         ),
    #     }

    #     logger.debug(f"Returning existing result: {response_data}")
    #     return response_data

    # 既存の結果がない場合のみLLM処理を実行
    graph = builder.compile()
    state = {
        "programming_language": request.language,
        "pseudocode": pseudocode,
        "messages": [],  # 初期メッセージリストを追加
    }

    logger.debug(f"/generate-code state: {state}")

    try:
        outputs = []
        for output in graph.stream(state):
            logger.info(f"output: {output}")
            outputs.append(output)

        # logger.info(f"outputs: {outputs}")

        # 最後の出力から必要な情報を抽出
        if outputs:
            # 最後の出力から最終的なstateを構築
            final_state = {}
            logger.debug("Building final state from outputs:")
            for i, output in enumerate(outputs):
                logger.debug(f"Output {i}: {output}")
                for node_name, node_output in output.items():
                    logger.debug(f"  Node {node_name}: {node_output}")
                    if isinstance(node_output, dict):
                        final_state.update(node_output)
                        logger.debug(f"  Updated final_state: {final_state}")

            logger.debug(f"Final constructed state: {final_state}")

            current.get().data["evaluation_passed"] = not (
                final_state.get("algo_error_message") or final_state.get("vis_error_message")
            )
            current.get().data["final_errors"] = {
                "algo": final_state.get("algo_error_message", ""),
                "vis": final_state.get("vis_error_message", ""),
            }
            response_data = {
                "pseudocode_result_id": pseudocode_result_id,
                "image_id": request.image_id,
                "code": final_state.get("executable_vis_code", ""),
                "algorithm_name": final_state.get("algo_name", ""),
                "time_complexity": final_state.get("time_complexity", ""),
                "space_complexity": final_state.get("space_complexity", ""),
                "language": request.language,
                "ocr_result": OCRResult(
                    width=ocr_response.full_text_annotation.pages[0].width,
                    height=ocr_response.full_text_annotation.pages[0].height,
                    text=ocr_response.text_annotations[0].description,
                    structured_text_lines=text_lines,
                ),
            }

            # データベースにPseudocodeAnalysisResultを保存
            save_success = save_pseudocode_analysis_result(
                db=db,
                pseudocode_result_id=pseudocode_result_id,
                layout_id=persisted_layout_id,
                client_image_id=request.image_id,
                pseudocode=pseudocode,
                ocr_result=response_data["ocr_result"].model_dump(),
                source_page_image_id=request.source_page_image_id,
                source_region=request.source_region.model_dump() if request.source_region else None,
                final_state=final_state,
                language=request.language,
            )

            if not save_success:
                raise HTTPException(status_code=500, detail="Failed to save analysis and OCR result")

            logger.debug(f"Response data: {response_data}")
            return response_data
        else:
            raise HTTPException(
                status_code=500, detail="No output generated from graph"
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in generate_code: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


class ClientTiming(BaseModel):
    seconds: float = Field(ge=0, le=86400)


@router.post("/metrics/{request_id}/client-time")
async def record_client_time(request_id: str, timing: ClientTiming, db: Session = Depends(get_db)):
    from uuid import UUID
    try:
        UUID(request_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid request ID")
    updated = db.execute(text("""
        UPDATE analysis_metrics SET data = jsonb_set(data, '{client_e2e_seconds}', CAST(:seconds AS JSONB))
        WHERE request_id = CAST(:id AS UUID)
    """), {"seconds": str(timing.seconds), "id": request_id})
    db.commit()
    if not updated.rowcount:
        raise HTTPException(status_code=404, detail="Metrics not found")
    logger.info("Analysis client timing: %s", json.dumps(dict(request_id=request_id, client_e2e_seconds=timing.seconds)))
    return {"success": True}
