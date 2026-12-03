# define tracer variables {
from algorithm_visualizer import (
    Tracer,
    Array1DTracer,
    ChartTracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
)
chart = ChartTracer()
tracer = Array1DTracer()
logger = LogTracer()
Layout.setRoot(VerticalLayout([chart, tracer, logger]))
# }
# input {
D = Randomize.Array1D({"n": 5})
# }
# set tracer {
tracer.set(D)
tracer.chart(chart)
Tracer.delay()
# }

# logger {
logger.println(f"original array = [{', '.join(map(str, D))}]")
# }

N = len(D)
swapped = False

# @line(1) for i = 1 to A.length - 1
logger.println(f"@line(1) for i = 1 @pos(1) to {N-1} @pos(A.length-1)")
for i in range(N-1):
    # @line(2) for j = A.length downto i + 1
    logger.println(f"@line(2) for j = {N-1} @pos(A.length) downto {i} @pos(A+1)")
    for j in range(N-1, i, -1):
        tracer.select(j)
        Tracer.delay()

        # @line(3) if A[j] < A[j-1]
        logger.println(f"@line(3) if {D[j]} @pos(A[j]) < {D[j-1]} @pos(A[j-1])")
        if D[j] < D[j-1]: 
            # @line(4) exchange A[j] with A[j-1]
            logger.println(f"@line(4) exchange {D[j]} @pos(A[j]) with {D[j-1]} @pos(A[j-1])")
            D[j-1], D[j] = D[j], D[j-1]
            # visualize {
            tracer.patch(j-1, D[j-1])
            tracer.patch(j, D[j])
            Tracer.delay()
            tracer.depatch(j-1)
            tracer.depatch(j)
            # }
        # visualize {
        tracer.deselect(j)
        # }

    # visualize {
    tracer.lock(i)
    # }

# logger {
logger.println(f"sorted array = [{', '.join(map(str, D))}]")
# }