// define tracer variables {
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
logger.println(`original data: ${input_data}`);
Tracer.delay();
// }

// @line(0) INSERTION-SORT(A)
function insertionSort(A) {
  // {
  logger.println(`@line(0) INSERTION-SORT(@pos(from=A, to=${A}))`);
  // }

  // @line(1) for j = 2 to A.length
  for (let j = 1; j < A.length; j++) {
    // {
    logger.println(
      `@line(1) for j = @pos(from=2, to=1) to @pos(from=A.length, to=${
        A.length - 1
      })`
    );
    array_tracer.select(j);
    Tracer.delay();
    // }

    // @line(2) key = A[j]
    let key = A[j];
    // {
    logger.println(`@line(2) key = @pos(from=A[j], to=${key})`);
    Tracer.delay();
    // }

    // @line(4) i = j − 1
    let i = j - 1;
    // {
    logger.println(`@line(4) i = @pos(from=j − 1, to=${i})`);
    if (i >= 0) {
      array_tracer.select(i);
    }
    Tracer.delay();
    // }

    // @line(5) while i > 0 and A[i] > key
    while (i >= 0 && A[i] > key) {
      // {
      logger.println(
        `@line(5) while i @pos(from=i, to=${i}) > -1 @pos(from=0, to=-1) and @pos(from=A[i], to=${A[i]}) > key @pos(from=key, to=${key})`
      );
      Tracer.delay();
      // }

      // @line(6) A[i + 1] = A[i]
      // {
      logger.println(
        `@line(6) A[i + 1 @pos(from=i+1, to=${i + 1})] = @pos(from=A[i], to=${
          A[i]
        })`
      );
      array_tracer.deselect(i, i + 1);
      array_tracer.patch(i + 1, A[i]);
      Tracer.delay();
      // }
      A[i + 1] = A[i];

      // @line(7) i = i - 1
      i = i - 1;
      // {
      logger.println(`@line(7) i = @pos(from=i - 1, to=${i})`);
      array_tracer.depatch(i + 2);
      if (i >= 0) {
        array_tracer.select(i);
      }
      Tracer.delay();
      // }
    }

    // @line(8) A[i + 1] = key
    // {
    logger.println(
      `@line(8) A[i + 1 @pos(from=i+1, to=${
        i + 1
      })] = @pos(from=key, to=${key})`
    );
    if (i >= 0) {
      array_tracer.deselect(i);
    }
    array_tracer.patch(i + 1, key);
    Tracer.delay();
    // }
    A[i + 1] = key;

    // {
    array_tracer.depatch(i + 1);
    array_tracer.deselect(j);
    Tracer.delay();
    // }
  }

  // {
  // Lock the last element after all iterations
  array_tracer.lock(0, A.length - 1);
  logger.println("Insertion Sort completed!");
  // }
}

// Call the insertion sort function
insertionSort(input_data);

// export {
module.exports = JSON.stringify(Commander.commands);
// }
