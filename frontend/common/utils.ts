const getDistance = (
  a: { x: number; y: number },
  b: { x: number; y: number }
) => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const getExtension = (fileName: string) =>
  /(?:\.([^.]+))?$/.exec(fileName)?.[1];

const convertToString = (value: number) => {
  switch (typeof value) {
    case "number":
      return [
        Number.POSITIVE_INFINITY,
        Number.MAX_SAFE_INTEGER,
        0x7fffffff,
      ].includes(value)
        ? "∞"
        : [
            Number.NEGATIVE_INFINITY,
            Number.MIN_SAFE_INTEGER,
            -0x80000000,
          ].includes(value)
        ? "-∞"
        : Number.isInteger(value)
        ? value.toString()
        : value.toFixed(3);
    case "boolean":
      return value ? "T" : "F";
    default:
      return value;
  }
};

export { getDistance, getExtension, convertToString };
