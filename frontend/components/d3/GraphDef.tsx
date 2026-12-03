export default function GraphDef() {
  return (
    <defs>
      <marker
        id="markerArrow"
        markerWidth="4"
        markerHeight="4"
        refX="2"
        refY="2"
        orient="auto"
      >
        <path
          d="M0,0 L0,4 L4,2 L0,0"
          fill="#6B7280"
          className="transition-colors duration-150"
        />
      </marker>
      <marker
        id="markerArrowSelected"
        markerWidth="4"
        markerHeight="4"
        refX="2"
        refY="2"
        orient="auto"
      >
        <path
          d="M0,0 L0,4 L4,2 L0,0"
          fill="#3B82F6"
          className="transition-colors duration-150"
        />
      </marker>
      <marker
        id="markerArrowVisited"
        markerWidth="4"
        markerHeight="4"
        refX="2"
        refY="2"
        orient="auto"
      >
        <path
          d="M0,0 L0,4 L4,2 L0,0"
          fill="#059669"
          className="transition-colors duration-150"
        />
      </marker>
    </defs>
  );
}
