"""LangGraph single-node graph template.

Returns a predefined response. Replace logic and configuration as needed.
"""

from typing import Sequence, TypedDict, Annotated, Literal
from dotenv import load_dotenv
import logging
import os
from datetime import datetime, timezone

from pydantic import BaseModel, Field
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, AIMessage

from langgraph.prompts.tracer_cheat_sheet import get_cheat_sheet_summary
from langgraph.prompts.template_code import TEMPLATE_CODE
from langgraph.utils import call_anthropic_api, build_code

from analysis_metrics import measured_node, invoke_structured
from models import ProgrammingLanguage

load_dotenv()


logger = logging.getLogger("uvicorn.error")

# =========================
# State and Config Schema
# =========================
TIME_SPACE_COMPLEXITY_OPTIONS = [
    "O(1)",
    "O(N)",
    "O(N^2)",
    "O(logN)",
    "O(NlogN)",
    "O(2^N)",
    "O(N!)",
]

TimeSpaceComplexity = Literal[
    "O(1)",
    "O(N)",
    "O(N^2)",
    "O(logN)",
    "O(NlogN)",
    "O(2^N)",
    "O(N!)",
]

VISUALIZATION_METHODS = [
    "1D Array",
    "Linked List",
    "Bar Chart",
    "Graph",
]

VisualizationMethod = Literal[
    "1D Array",
    "Linked List",
    "Bar Chart",
    "Graph",
]

VisualizationMethodToTracer = {
    "1D Array": "Array1DTracer",
    "Linked List": "LinkedListTracer",
    "Bar Chart": "ChartTracer",
    "Graph": "GraphTracer",
}

FIX_COUNT_LIMIT = 3


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]
    programming_language: ProgrammingLanguage
    pseudocode: str
    algo_name: str
    args: list[str]
    time_complexity: TimeSpaceComplexity
    space_complexity: TimeSpaceComplexity
    vis_methods: list[VisualizationMethod]
    executable_algo_code: str
    executable_vis_code: str
    algo_error_message: str
    algo_fix_count: int
    vis_error_message: str
    vis_fix_count: int


def log_graph_step_start(node_name: str, state: AgentState) -> None:
    logger.info(
        "LangGraph step start: node=%s started_at_utc=%s language=%s algo_fix_count=%s vis_fix_count=%s",
        node_name,
        datetime.now(timezone.utc).isoformat(),
        state.get("programming_language", "unknown"),
        state.get("algo_fix_count", 0),
        state.get("vis_fix_count", 0),
    )


class PseudocodeOCRResult(BaseModel):
    algo_name: str = Field(..., description="The name of the algorithm")
    args: list[str] = Field(..., description="The arguments of the algorithm")
    time_complexity: TimeSpaceComplexity = Field(
        ..., description="The time complexity of the algorithm"
    )
    space_complexity: TimeSpaceComplexity = Field(
        ..., description="The space complexity of the algorithm"
    )

    def to_message(self) -> AIMessage:
        """Convert to an AIMessage for LangGraph compatibility."""
        return AIMessage(
            content=f"Algorithm: {self.algo_name}, Arguments: {self.args}, Time Complexity: {self.time_complexity}, Space Complexity: {self.space_complexity}"
        )


class VisualizationMethodResult(BaseModel):
    vis_methods: list[VisualizationMethod] = Field(
        ..., description="The visualization methods of the algorithm"
    )

    def to_message(self) -> AIMessage:
        """Convert to an AIMessage for LangGraph compatibility."""
        return AIMessage(
            content=f"Visualization Methods: {', '.join(self.vis_methods)}"
        )


# =========================
# LLM and Tool Setup
# =========================
# === Node: Analyze OCR result ===
def extract_algorithm_info_from_ocr_result_node(state: AgentState) -> AgentState:
    log_graph_step_start("analyze_ocr_result_agent", state)

    system_prompt = SystemMessage(
        content=f"""
        You are an expert in data structures and algorithms.

        # Task
        Analyze the algorithm name, input arguments, worst-case time complexity, and space complexity from the pseudocode.
        
        # Input
        OCR result of pseudocode: {state["pseudocode"]}

        # Output
        Concise and structured output containing:
        - Algorithm name
        - Input arguments
        - Worst-case Time complexity: Choose from {TIME_SPACE_COMPLEXITY_OPTIONS}
        - Space complexity: Choose from {TIME_SPACE_COMPLEXITY_OPTIONS}
        """
    )

    messages = [system_prompt] + state["messages"]

    llm = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL", "").strip() or "gpt-5.4-nano",
        temperature=0,
    )
    response = invoke_structured(llm, PseudocodeOCRResult, messages)
    logger.debug(f"extract_algorithm_info_from_ocr_result_node: {response}")

    return {
        "algo_name": response.algo_name,
        "args": response.args,
        "time_complexity": response.time_complexity,
        "space_complexity": response.space_complexity,
        "messages": [response.to_message()],
    }


# === Node: Generate Executable Code ===
def generate_algo_code(state: AgentState) -> AgentState:
    log_graph_step_start("generate_algo_code_agent", state)

    system_prompt = SystemMessage(
        content=f"""
    You are an expert in {state["programming_language"]} code generation.

    # Task
    Generate clean, idiomatic, and **fully executable** {state["programming_language"]} code from the pseudocode.

    # Input
    Pseudocode: {state["pseudocode"]}

    # Output
    Raw text of the translated code.

    ## Example:
    ---
    # @line(0) BUBBLESORT(A)
    def bubble_sort(A):
        # @line(1) for i = 0 to A.length - 1
        for i in range(len(A)):
            ...
    
    if __name__ == "__main__":
        bubble_sort([5, 3, 8, 4, 2])
    ---

    ## Strict Formatting Rules:
    - Output ONLY the raw code text; do NOT include markdown blocks or explanations.
    - Each pseudocode line that is translated must have an `@line(x)` comment immediately before the corresponding code, where `x` is the zero-based index of the line in the original pseudocode (including comments and non-code lines).
    - Include all function definitions and ensure the program is complete (imports + main/test code).
    - Maintain the logic of the original pseudocode exactly.
    - Use clear and idiomatic {state["programming_language"]} conventions.
    - Include example usage such as `if __name__ == "__main__"` or sample input/output.
    """
    )

    response = call_anthropic_api(
        system_prompt=system_prompt.content,
        max_tokens=8000,
        logger_name="uvicorn.error",
    )

    return {
        "executable_algo_code": response["actual_content"],
        "messages": response["messages"],
    }


# === Node: Fix Executable Code ===
def fix_algo_code(state: AgentState) -> AgentState:
    log_graph_step_start("fix_algo_code_agent", state)

    system_prompt = SystemMessage(
        content=f"""
    You are an expert in {state["programming_language"]} code generation.

    # Task
    Fix the executable algorithm code to make it run successfully.

    # Input
    - Executable algorithm code: {state["executable_algo_code"]}
    - Error message: {state["algo_error_message"]}

    # Output
    Raw text of the fixed algorithm executable code

    ## Strict Formatting Rules:
    - Output ONLY the raw code text; do NOT include markdown blocks or explanations.
    """
    )

    response = call_anthropic_api(
        system_prompt=system_prompt.content,
        max_tokens=8000,
        logger_name="uvicorn.error",
    )

    return {
        "executable_algo_code": response["actual_content"],  # update executable code
        "messages": response["messages"],
        "algo_fix_count": state.get("algo_fix_count", 0) + 1,
    }


# === Node: Evaluate Executable Code ===
def evaluate_algo_code(state: AgentState) -> AgentState:
    log_graph_step_start("evaluate_algo_code_agent", state)

    build_result = build_code(
        state["programming_language"], state["executable_algo_code"]
    )

    algo_error_message = build_result["error"] if not build_result["success"] else ""

    return {"algo_error_message": algo_error_message}


# === Node: Select Visualization Method ===
def select_vis_method(state: AgentState) -> AgentState:
    log_graph_step_start("select_vis_method_agent", state)

    system_prompt = SystemMessage(
        content=f"""
    You are an expert in algorithm visualization.

    # Task
    Analyze the pseudocode and executable algorithm code, and select the most appropriate visualization method(s) from the list provided. You must consider the characteristics of the algorithm (e.g., data structure used, traversal style, state changes) and the logic shown in the pseudocode.

    # Input
    - Pseudocode: {state["pseudocode"]}
    - Executable algorithm code: {state["executable_algo_code"]}

    # Output
    Concise and structured output containing:
    - Selected Visualization Method(s): List the most suitable visualization methods from {VISUALIZATION_METHODS} (you may choose multiple).
    """
    )

    messages = [system_prompt]

    llm = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL", "").strip() or "gpt-5.4-nano",
        temperature=0,
    )

    response = invoke_structured(llm, VisualizationMethodResult, messages)
    logger.debug(f"select_vis_method: {response}")

    return {
        "vis_methods": response.vis_methods,
        "messages": [response.to_message()],
    }


# === Node: Add Visualization Code ===
def add_vis_code(state: AgentState) -> AgentState:
    log_graph_step_start("add_vis_code_agent", state)

    required_vis_classes = [
        VisualizationMethodToTracer[method] for method in state["vis_methods"]
    ]

    vis_lib_cheat_sheet = get_cheat_sheet_summary(required_vis_classes)

    visualization_mapping_string = "\n    - ".join(
        f"{method}: {VisualizationMethodToTracer[method]}"
        for method in state["vis_methods"]
    )

    system_prompt = SystemMessage(
        content=f"""
    You are an expert in {state["programming_language"]} code generation.

    # Task
    Fill in the `<imports>` and `<stub>` sections of {TEMPLATE_CODE[state["programming_language"]]} and generate clean, idiomatic, and **fully executable** {state["programming_language"]} code to visualize interesting events of a given algorithm.

    # Input
    - Executable algorithm code: {state["executable_algo_code"]}
    - Available visualization classes and methods: {visualization_mapping_string}
    - API cheat sheet: {vis_lib_cheat_sheet}
    
    # Output
    Raw text of the generated algorithm visualization code.

    ## Strict Formatting Rules:
    - Output ONLY the raw code text; do NOT include markdown blocks or explanations.
    - EVERY `@line` comment from the original algorithm code MUST be immediately followed by a structural `logger.println()` call, as detailed in Section 3. Traceability Logging.
    - The main algorithm function must be called directly at the end of the script. DO NOT use an `if __name__ == '__main__':` block.
    - Your final output must exactly match this structure, 
    - You MUST NOT alter the logic of the provided algorithm code in any way.
    - Enclose all added code (visualization, highlighting, traceability logging, delay) within `# {{` and `# }}` comments. This is mandatory for parsing.

    ## Implementation Guide:

    ### 1. Input Data Generation
    - Input data MUST be dynamically created using the `Randomize` class. Do not use static examples.
    - Using the generated input data, provide one most important scenario for the algorithm. This should be a single, meaningful input that showcases the algorithm's behavior effectively.

    ### 2. Visualization & Highlighting
    - **Drawing:** Use the specified visualization classes and methods to render the data structures.
    - **Chart Sync:** If using both `ChartTracer` and `Array1DTracer`, you MUST call `Array1DTracer.chart()` to sync them. Do not use `ChartTracer.set()` in this scenario.
    - **Highlighting States (Mutually Exclusive):**
        - `select`: Use when **comparing** elements.
        - `patch`: Use **just before** an element's value is changed or swapped.
        - `lock`: Use when an element becomes part of the **final, sorted partition** of the array.
    - **Logic for Applying `lock`:**
        - **Distinguish Sorted from Finalized:** A sorted prefix or subarray does not necessarily contain elements in their final positions.
        - **Determine Finality:** Apply `lock` only when the algorithm guarantees that the element will not move in any subsequent step. Do not assume that each outer-loop pass finalizes one element.
        - **Algorithm-Specific Application:** Lock only the indices whose positions are finalized. For insertion sort, do not lock elements after individual insertion passes; lock the array only after sorting is complete.
    - **State Management:** Before applying a new state (`select`, `patch`, `lock`), you MUST clear any pre-existing state from the element (e.g., call `deselect()` before `patch()`).
    - **Pausing:** Call `Tracer.delay()` after each logical step to create a visual pause.
    - **Example (Swapping two elements):
        ** When swapping `A[j]` and `A[j-1]`, you must call `patch` for **both** elements with their **new, future values** before the actual swap.
        ---
        # @line(4) exchange A[j] with A[j - 1]
        # {{
        logger.println(f"@line(4) exchange A[{{j}}] @pos(from=A[j], to={{A[j]}}) with A[{{j - 1}}] @pos(from=A[j-1], to={{A[j - 1]}})")
        # }}
        # 1. Announce the upcoming changes with patch()
        array_tracer.patch(j, A[j - 1]); # Announce that A[j] will become the value of A[j-1]
        array_tracer.patch(j - 1, A[j]); # Announce that A[j-1] will become the value of A[j]
        Tracer.delay();

        # 2. Perform the actual swap
        const temp = A[j];
        A[j] = A[j - 1];
        A[j - 1] = temp;
        
        # 3. Optional: Clear the patch highlight after the swap is done
        array_tracer.depatch(j);
        array_tracer.depatch(j-1);
        ---

    ### 3. Traceability Logging
    - **Core Principle:** The goal is a **one-to-one mapping**. Each pseudocode function arguments, variable, value, or expression MUST have its own, separate `@pos` token.
    - **Crucial Rule:** **NEVER group multiple mappings into a single `@pos` token**, especially for ranges (like `start..end`).
    - **Format:** Use `@pos(from=<pseudo_value>, to=<impl_value>)` for **each individual mapping**.
    - **Example (Handling Ranges):**
        - **Pseudocode Line:** `# @line(2) for j = A.length downto i + 1`
        - **INCORRECT (Grouping values):**
        logger.println(f"... @pos(from=A.length..i+1, to={{len(A)-1}}..{{i+1}})")
        - **CORRECT (Separate tokens for each value):**
        logger.println(f"... @pos(from=A.length, to={{len(A)-1}}) downto ... @pos(from=i+1, to={{i+1}})")
        - **Explanation:** Notice how `A.length` and `i + 1` each have their own independent `@pos` token in the correct version. This is mandatory.
    """
    )

    response = call_anthropic_api(
        system_prompt=system_prompt.content,
        max_tokens=8000,
        logger_name="uvicorn.error",
    )

    return {
        "executable_vis_code": response["actual_content"],
        "messages": response["messages"],
    }


# === Node: Evaluate Visualization Code ===
def evaluate_vis_code(state: AgentState) -> AgentState:
    log_graph_step_start("evaluate_vis_code_agent", state)

    build_result = build_code(
        state["programming_language"], state["executable_vis_code"]
    )

    vis_error_message = build_result["error"] if not build_result["success"] else ""

    return {"vis_error_message": vis_error_message}


# === Node: Fix Visualization Code ===
def fix_vis_code(state: AgentState) -> AgentState:
    log_graph_step_start("fix_vis_code_agent", state)

    system_prompt = SystemMessage(
        content=f"""
    You are an expert in {state["programming_language"]} code generation.

    # Task
    Fix the algorithm visualization code to make it run successfully.

    # Input
    - Algorithm visualization code: {state["executable_vis_code"]}
    - Error message: {state["vis_error_message"]}

    # Output
    Raw text of the fixed algorithm visualization code

    ## Strict Formatting Rules:
    - Output ONLY the raw code text; do NOT include markdown blocks or explanations.
    """
    )

    response = call_anthropic_api(
        system_prompt=system_prompt.content,
        max_tokens=8000,
        logger_name="uvicorn.error",
    )

    return {
        "executable_vis_code": response["actual_content"],  # update executable vis code
        "messages": response["messages"],
        "vis_fix_count": state.get("vis_fix_count", 0) + 1,
    }


# === Conditional Edge: Should Continue Algorithm Fix ===
def should_continue_algo_fix(state: AgentState) -> AgentState:
    if (
        not state["algo_error_message"]
        or state.get("algo_fix_count", 0) >= FIX_COUNT_LIMIT
    ):
        return "end"
    else:
        return "continue"


# === Conditional Edge: Should Continue Visualization Fix ===
def should_continue_vis_fix(state: AgentState) -> AgentState:
    if (
        not state["vis_error_message"]
        or state.get("vis_fix_count", 0) >= FIX_COUNT_LIMIT
    ):
        return "end"
    else:
        return "continue"


# Define the graph
builder = (
    StateGraph(AgentState)
    .add_node(
        "analyze_ocr_result_agent",
        measured_node(
            "analyze_ocr_result_agent", extract_algorithm_info_from_ocr_result_node
        ),
    )
    .add_node(
        "generate_algo_code_agent",
        measured_node("generate_algo_code_agent", generate_algo_code),
    )
    .add_node(
        "evaluate_algo_code_agent",
        measured_node("evaluate_algo_code_agent", evaluate_algo_code),
    )
    .add_node(
        "fix_algo_code_agent", measured_node("fix_algo_code_agent", fix_algo_code)
    )
    .add_node(
        "select_vis_method_agent",
        measured_node("select_vis_method_agent", select_vis_method),
    )
    .add_node("add_vis_code_agent", measured_node("add_vis_code_agent", add_vis_code))
    .add_node(
        "evaluate_vis_code_agent",
        measured_node("evaluate_vis_code_agent", evaluate_vis_code),
    )
    .add_node("fix_vis_code_agent", measured_node("fix_vis_code_agent", fix_vis_code))
    .add_edge(START, "analyze_ocr_result_agent")
    .add_edge("analyze_ocr_result_agent", "generate_algo_code_agent")
    .add_edge("generate_algo_code_agent", "evaluate_algo_code_agent")
    .add_conditional_edges(
        "evaluate_algo_code_agent",
        should_continue_algo_fix,
        {
            "continue": "fix_algo_code_agent",
            "end": "select_vis_method_agent",
        },
    )
    .add_edge("fix_algo_code_agent", "evaluate_algo_code_agent")
    .add_edge("select_vis_method_agent", "add_vis_code_agent")
    .add_edge("add_vis_code_agent", "evaluate_vis_code_agent")
    .add_conditional_edges(
        "evaluate_vis_code_agent",
        should_continue_vis_fix,
        {"continue": "fix_vis_code_agent", "end": END},
    )
    .add_edge("fix_vis_code_agent", "evaluate_vis_code_agent")
)
