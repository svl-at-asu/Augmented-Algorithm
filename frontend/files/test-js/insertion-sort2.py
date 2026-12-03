from algorithm_visualizer import (
    Tracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
    Array1DTracer,
    ChartTracer,
)
import copy

# define tracer variables {
logger = LogTracer()
array_tracer = Array1DTracer("Array")
chart_tracer = ChartTracer("Chart")
new_array_tracer = Array1DTracer("Sorted Array")
new_chart_tracer = ChartTracer("Sorted Chart")
Layout.setRoot(
    VerticalLayout(
        [array_tracer, chart_tracer, new_array_tracer, new_chart_tracer, logger]
    )
)

# }

# input {
input_data = [5, 4, 3, 2, 1]
original_data = copy.deepcopy(input_data)
#  }
newArr = []

# set input data to tracers {
array_tracer.set(input_data)
array_tracer.chart(chart_tracer)
new_array_tracer.set(newArr)
new_array_tracer.chart(new_chart_tracer)
logger.println(f"original data: {input_data}")
Tracer.delay()
# }


def findSmallest(arr):
    # {
    logger.println(f"@line(0) def findSmallest(arr) @pos(from=arr, to={arr})")
    # }
    smallest = arr[0]
    # {
    logger.println(
        f"@line(1) smallest = arr[0] @pos(from=smallest, to={smallest}) @pos(from=arr[0], to={arr[0]})"
    )
    array_tracer.select(0)
    Tracer.delay()
    # }
    smallest_index = 0
    # {
    logger.println(
        f"@line(2) smallest_index = 0 @pos(from=smallest_index, to={smallest_index})"
    )
    # }
    for i in range(1, len(arr)):
        # {
        logger.println(
            f"@line(3) for i in range(1, len(arr)) @pos(from=i, to={i}) @pos(from=len(arr), to={len(arr)})"
        )
        array_tracer.select(i)
        Tracer.delay()
        # }
        if arr[i] < smallest:
            # {
            logger.println(
                f"@line(4) if arr[i] < smallest @pos(from=arr[i], to={arr[i]}) @pos(from=smallest, to={smallest})"
            )
            # }
            smallest = arr[i]
            # {
            logger.println(
                f"@line(5) smallest = arr[i] @pos(from=smallest, to={smallest}) @pos(from=arr[i], to={arr[i]})"
            )
            array_tracer.deselect(smallest_index)
            # }
            smallest_index = i
            # {
            logger.println(
                f"@line(6) smallest_index = i @pos(from=smallest_index, to={smallest_index}) @pos(from=i, to={i})"
            )
            # }
        # {
        else:
            array_tracer.deselect(i)
        # }
    # {
    array_tracer.deselect(smallest_index)
    # }
    # {
    logger.println(
        f"@line(7) return smallest_index @pos(from=smallest_index, to={smallest_index})"
    )
    # }
    return smallest_index


def selectionSort(arr):
    # {
    logger.println(f"@line(9) def selectionSort(arr) @pos(from=arr, to={arr})")
    # }

    # {
    logger.println(f"@line(10) newArr = [] @pos(from=newArr, to={newArr})")

    Tracer.delay()
    # }
    for i in range(len(original_data)):
        # {
        logger.println(
            f"@line(11) for i in range(len(arr)) @pos(from=i, to={i}) @pos(from=len(arr), to={len(arr)})"
        )
        # }
        smallest = findSmallest(arr)
        # {
        logger.println(
            f"@line(12) smallest = findSmallest(arr) @pos(from=smallest, to={smallest}) @pos(from=findSmallest(arr), to={smallest})"
        )
        array_tracer.select(smallest)
        Tracer.delay()
        # }
        # {
        # newArr.append(arr[smallest])
        new_array_tracer.set(newArr)
        Tracer.delay()
        # }
        newArr.append(arr.pop(smallest))
        # {
        logger.println(
            f"@line(13) newArr.append(arr.pop(smallest)) @pos(from=newArr, to={newArr}) @pos(from=arr.pop(smallest), to={newArr[-1]})"
        )
        array_tracer.set(arr)
        new_array_tracer.set(newArr)
        new_array_tracer.lock(len(newArr) - 1)
        Tracer.delay()
        # }
    # {
    logger.println(f"@line(14) return newArr @pos(from=newArr, to={newArr})")
    # }
    return newArr


result = selectionSort(input_data)
# {
logger.println(f"Sorted array: {result}")
# }
