import { Array2DTracer } from "@/components/visualizer/tracers";
import { ChartRenderer } from "@/components/visualizer/renderers";

class ChartTracer extends Array2DTracer {
  getRendererClass() {
    return ChartRenderer;
  }

  init() {
    // super.init();
  }

  set(array1d = []) {
    super.set([array1d]);
  }

  patch(x, v) {
    super.patch(0, x, v);
  }

  depatch(x) {
    super.depatch(0, x);
  }

  select(sx, ex = sx) {
    super.select(0, sx, 0, ex);
  }

  deselect(sx, ex = sx) {
    super.deselect(0, sx, 0, ex);
  }

  lock(sx, ex = sx) {
    super.lock(0, sx, 0, ex);
  }

  unlock(sx, ex = sx) {
    super.unlock(0, sx, 0, ex);
  }
}

export default ChartTracer;
