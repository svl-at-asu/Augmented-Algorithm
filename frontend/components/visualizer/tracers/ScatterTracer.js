import { Array2DTracer } from "@/components/visualizer/tracers";
import { ScatterRenderer } from "@/components/visualizer/renderers";

class ScatterTracer extends Array2DTracer {
  getRendererClass() {
    return ScatterRenderer;
  }
}

export default ScatterTracer;
