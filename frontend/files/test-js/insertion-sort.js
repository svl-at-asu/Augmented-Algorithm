// define tracer variables {
const chart = new ChartTracer();
const tracer = new Array1DTracer();
const logger = new LogTracer();
Layout.setRoot(new VerticalLayout([chart, tracer, logger]));
// }

// input {
const A = [5, 2, 4, 6, 1, 3];
// }
// visualize {
tracer.set(A);
tracer.chart(chart);
Tracer.delay();
// }

// logger {
logger.println(`original array = ${A}`);
// }

// @line(1) for j = 2 to A.length
logger.println(`@line(1) for j = 1 @pos(2) to ${A.length - 1} @pos(A.length)`);
for (let j = 1; j < A.length; j++) {
  // @line(2) key = A[j]
  logger.println(`@line(2) key = ${A[j]} @pos(A[j])`);
  const key = A[j];

  // @line(3) Insert A[j] into the sorted A sequence A[1 .. j - 1].
  logger.println(
    `@line(3) // Insert ${
      A[j]
    } @pos(A[j]) into the sorted A sequence A[0 @pos(1) .. ${
      j - 1
    } @pos(j - 1)].`
  );
  // visualize {
  tracer.select(j);
  Tracer.delay();
  // }
  // @line(4) i = j - 1
  logger.println(`@line(4) i = ${j - 1} @pos(j - 1)`);
  let i = j - 1;

  // @line(5) while i > 0 and A[i] > key
  logger.println(
    `@line(5) while i > 0 and ${A[i]} @pos(A[i]) > ${key} @pos(key)`
  );
  while (i >= 0 && A[i] > key) {
    // @line(6) A[i + 1] = A[i]
    logger.println(`@line(6) A[${i + 1} @pos(i + 1)] = ${A[i]} @pos(A[i])`);
    A[i + 1] = A[i];
    // visualize {
    tracer.patch(i + 1, A[i]);
    Tracer.delay();
    tracer.depatch(i + 1);
    // @line(7) i = i - 1
    logger.println(`@line(7) i = ${i - 1} @pos(i - 1)`);
    i = i - 1;
    // }
  }
  // @line(8) A[i + 1] = key
  A[i + 1] = key;

  // visualize {
  tracer.patch(i + 1, key);
  Tracer.delay();
  tracer.depatch(i + 1);
  tracer.deselect(j);
  // }
}

tracer.lock(0, A.length - 1);
// logger {
logger.println(`sorted array = ${A}`);
// }

// export {
module.exports = JSON.stringify(Commander.commands);
// }
