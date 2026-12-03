import { sprintf } from "sprintf-js";
import { Tracer } from "@/components/visualizer/tracers";
import { LogRenderer } from "@/components/visualizer/renderers";

class LogTracer extends Tracer {
  getRendererClass() {
    return LogRenderer;
  }

  set(log = "") {
    this.data = log;
    super.set();
  }

  print(message) {
    this.data += message;
  }

  println(message) {
    this.print(message + "\n");
  }

  printf(format, ...args) {
    this.print(sprintf(format, ...args));
  }
}

export default LogTracer;
