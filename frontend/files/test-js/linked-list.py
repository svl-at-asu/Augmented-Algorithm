# define tracer variables {
from algorithm_visualizer import (
    Tracer,
    Array1DTracer,
    ChartTracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
    LinkedListTracer,
)

tracer = LinkedListTracer()
Layout.setRoot(VerticalLayout([tracer]))

tracer.set([[0, 1, 0], [0, 0, 1], [0, 0, 0]])
Tracer.delay()
# }


tracer.addNode(3)
tracer.addEdge(2, 3)
Tracer.delay()

tracer.visit(2, 1)
