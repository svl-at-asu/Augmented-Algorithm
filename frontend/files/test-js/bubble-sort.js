// define tracer variables {
const chart = new ChartTracer();
const tracer = new Array1DTracer();
const logger = new LogTracer();
Layout.setRoot(new VerticalLayout([chart, tracer, logger]));
// }
// input {
const D = Randomize.Array1D({ n: 5 });
// }
// set tracer {
tracer.set(D);
tracer.chart(chart);
Tracer.delay();
// }

// logger {
logger.println(`original array = [${D.join(", ")}]`);
// }

const N = D.length;

// @line(1) for i = 1 to A.length - 1
logger.println(`@line(1) for i = 1 @pos(1) to ${N - 1} @pos(A.length-1)`);
for (let i = 0; i < N - 1; i++) {
  // @line(2) for j = A.length downto i + 1
  logger.println(
    `@line(2) for j = ${N - 1} @pos(A.length) downto ${i} @pos(A+1)`
  );
  for (let j = N - 1; j > i; j--) {
    tracer.select(j);
    Tracer.delay();

    // @line(3) if A[j] < A[j-1]
    logger.println(`@line(3) if ${D[j]} @pos(A[j]) < ${D[j - 1]} @pos(A[j-1])`);
    if (D[j] < D[j - 1]) {
      // @line(4) exchange A[j] with A[j-1]
      logger.println(
        `@line(4) exchange ${D[j]} @pos(A[j]) with ${D[j - 1]} @pos(A[j-1])`
      );
      [D[j - 1], D[j]] = [D[j], D[j - 1]];
      // visualize {
      tracer.patch(j - 1, D[j - 1]);
      tracer.patch(j, D[j]);
      Tracer.delay();
      tracer.depatch(j - 1);
      tracer.depatch(j);
      // }
    }
    // visualize {
    tracer.deselect(j);
    // }
  }

  // visualize {
  tracer.lock(i);
  // }
}

// logger {
logger.println(`sorted array = [${D.join(", ")}]`);
// }

// export {
module.exports = JSON.stringify(Commander.commands);
// }
