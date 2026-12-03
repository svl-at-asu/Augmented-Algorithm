const pythonSkeleton = `# import libraries {
from algorithm_visualizer import (
    Tracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
    Array1DTracer,
    ChartTracer,
)
# }

# define tracer variables {
logger = LogTracer()
array_tracer = Array1DTracer("Array")
chart_tracer = ChartTracer("Chart")
Layout.setRoot(VerticalLayout([array_tracer, chart_tracer, logger]))
# }

# input {
input_data = Randomize.Array1D({"N": 6})
#  }

# set input data to tracers {
array_tracer.set(input_data)
array_tracer.chart(chart_tracer)
logger.println(f"original data: {input_data}")
Tracer.delay()
# }


# @line(0) BUBBLESORT(A)
def bubble_sort(A):
    # {
    logger.println(f"@line(0) BUBBLESORT(@pos(from=A, to={A}))")
    # }

    # @line(1) for i = 1 to A.length - 1
    for i in range(len(A)):
        # {
        logger.println(
            f"@line(1) for i = @pos(from=1, to=0) to @pos(from=A.length - 1, to={len(A) - 1})"
        )
        # }

        # @line(2) for j = A.length downto i + 1
        for j in range(len(A) - 1, i, -1):
            # {
            logger.println(
                f"@line(2) for j = @pos(from=A.length, to={len(A) - 1}) downto @pos(from=i + 1, to={i})"
            )
            # }

            # First, select the elements we're comparing
            # {
            array_tracer.select(j)
            array_tracer.select(j - 1)
            Tracer.delay()
            # }

            # @line(3) if A[j] < A[j - 1]
            if A[j] < A[j - 1]:
                # {
                logger.println(
                    f"@line(3) if @pos(from=A[j], to={A[j]}) < @pos(from=A[j - 1], to={A[j - 1]})"
                )
                Tracer.delay()
                # }

                # @line(4) exchange A[j] with A[j - 1]
                # {
                logger.println(
                    f"@line(4) exchange @pos(from=A[j], to={A[j]}) with @pos(from=A[j - 1], to={A[j - 1]})"
                )

                # Deselect before patching
                array_tracer.deselect(j)
                array_tracer.deselect(j - 1)

                # Patch to show the upcoming swap
                array_tracer.patch(j, A[j - 1])
                array_tracer.patch(j - 1, A[j])
                Tracer.delay()
                # }

                A[j], A[j - 1] = A[j - 1], A[j]

                # {
                # Depatch after the swap is complete
                array_tracer.depatch(j)
                array_tracer.depatch(j - 1)
                Tracer.delay()
                # }
            else:
                # {
                # Deselect if no swap is needed
                array_tracer.deselect(j)
                array_tracer.deselect(j - 1)
                Tracer.delay()
                # }

        # {
        # After each pass of the outer loop, one more element is in its final position
        # For bubble sort, the element at position i is now sorted
        array_tracer.lock(i)
        Tracer.delay()
        # }

    # {
    # The last element is automatically in the right place after all other elements are sorted
    array_tracer.lock(len(A) - 1)
    logger.println("Array is sorted!")
    Tracer.delay()
    # }


# Run the algorithm with our input data
bubble_sort(input_data)
`;

const jsSkeleton = `// define tracer variables {
const logger = new LogTracer();
const array_tracer = new Array1DTracer("Array");
const chart_tracer = new ChartTracer("Chart");
Layout.setRoot(new VerticalLayout([array_tracer, chart_tracer, logger]));
// }

// input {
const input_data = Randomize.Array1D({ N: 6 });
// }

// set input data to tracers {
array_tracer.set(input_data);
array_tracer.chart(chart_tracer);
logger.println(\`original data: \${input_data}\`);
Tracer.delay();
// }

// @line(0) BUBBLESORT(A)
function bubbleSort(A) {
  // {
  logger.println(\`@line(0) BUBBLESORT(@pos(from=A, to=\${A}))\`);
  // }

  // @line(1) for i = 1 to A.length - 1
  for (let i = 0; i < A.length; i++) {
    // {
    logger.println(
      \`@line(1) for i = @pos(from=1, to=0) to @pos(from=A.length-1, to=\${
        A.length - 1
      })\`
    );
    // }

    // @line(2) for j = A.length downto i + 1
    for (let j = A.length - 1; j > i; j--) {
      // {
      logger.println(
        \`@line(2) for j = @pos(from=A.length, to=\${
          A.length - 1
        }) downto @pos(from=i+1, to=\${i})\`
      );
      // }

      // First, select the elements we're comparing
      // {
      array_tracer.select(j);
      array_tracer.select(j - 1);
      Tracer.delay();
      // }

      // @line(3) if A[j] < A[j - 1]
      if (A[j] < A[j - 1]) {
        // {
        logger.println(
          \`@line(3) if @pos(from=A[j], to=\${A[j]}) < @pos(from=A[j-1], to=\${
            A[j - 1]
          })\`
        );
        Tracer.delay();
        // }

        // @line(4) exchange A[j] with A[j - 1]
        // {
        logger.println(
          \`@line(4) exchange @pos(from=A[j], to=\${A[j]}) with @pos(from=A[j-1], to=\${A[j - 1]})\`
        );

        // Deselect before patching
        array_tracer.deselect(j);
        array_tracer.deselect(j - 1);

        // Patch to show the upcoming swap
        array_tracer.patch(j, A[j - 1]);
        array_tracer.patch(j - 1, A[j]);
        Tracer.delay();
        // }

        // JavaScript equivalent of Python's tuple assignment: A[j], A[j - 1] = A[j - 1], A[j]
        const temp = A[j];
        A[j] = A[j - 1];
        A[j - 1] = temp;

        // {
        // Depatch after the swap is complete
        array_tracer.depatch(j);
        array_tracer.depatch(j - 1);
        Tracer.delay();
        // }
      } else {
        // {
        // Deselect if no swap is needed
        array_tracer.deselect(j);
        array_tracer.deselect(j - 1);
        Tracer.delay();
        // }
      }
    }

    // {
    // After each pass of the outer loop, one more element is in its final position
    // For bubble sort, the element at position i is now sorted
    array_tracer.lock(i);
    Tracer.delay();
    // }
  }

  // {
  // The last element is automatically in the right place after all other elements are sorted
  array_tracer.lock(A.length - 1);
  logger.println("Array is sorted!");
  Tracer.delay();
  // }
}

// Run the algorithm with our input data
bubbleSort(input_data);

// export {
module.exports = JSON.stringify(Commander.commands);
// }
`;

const complexity = {
  time: "O(N^2)",
  space: "O(1)",
};

const bubbleSortData = {
  algorithmName: "bubblesort",
  code: {
    Python: pythonSkeleton,
    JavaScript: jsSkeleton,
  },
  complexity,
};

export default bubbleSortData;
