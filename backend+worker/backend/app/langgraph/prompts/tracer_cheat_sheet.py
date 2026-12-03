legend = """
# Legend

- In this document, any parameter name that ends with an asterisk (*) is a **required parameter**.
- In this document, any parameter name including "start" (e.g., startIndex, startX, startRow) must be less than or equal to the corresponding parameter name including "end" (e.g., endIndex, endX, endRow)."""


randomize = """
# Data Generation (`Randomize`)

Use these functions to create random data inputs for your algorithms.

- `Randomize.Array1D(options)`: Creates a 1D array.
    - options: `{ N: number, unique: boolean }`

- `Randomize.Array2D(options)`: Creates a 2D array (matrix).
    - options: `{ N: number, M: number, unique: boolean }`"""

randomize2 = """
# Data Generation (`Randomize`)

Use these functions to create random data inputs for your algorithms.

- `Randomize.Array1D(options)`: Creates a 1D array.
    - options: `{ N: number, unique: boolean }`

- `Randomize.Array2D(options)`: Creates a 2D array (matrix).
    - options: `{ N: number, M: number, unique: boolean }`

- `Randomize.Graph(options)`: Creates a graph represented as an adjacency matrix.
    - options: `{ N: number, ratio: number, directed: boolean, weighted: boolean }`"""

array1d = """
## For 1D Arrays (`Array1DTracer` and `ChartTracer`)

Used for visualizing single-dimension arrays and bar charts.

- `set(array1d*)`: Sets the initial array data to visualize.

- `select(startIndex*, endIndex)`: Highlights an index or a range for comparison.

- `patch(index*, updatedValue*)`: Notifies that the value at `index` is about to be updated to `updatedValue`. **The `updatedValue` parameter is mandatory.**

- `lock(startIndex*, endIndex)`: Marks an index or range as finalized (e.g., sorted).

- `chart(chartTracer*)`: Synchronizes the array's values with a `ChartTracer`.

- `deselect(startIndex*, endIndex)`: Clears a select highlight.

- `depatch(index*)`: Clears a `patch` notification.

- `unlock(startIndex*, endIndex)`: Clears a `lock`."""

array2d = """
## For 2D Arrays (`Array2DTracer` and `ScatterTracer`)

Used for visualizing grids, matrices, or scatter plots. Operations can target cells, rows, or columns.

- `set(array2d*)`: Sets the initial 2D array data to visualize.

### Cell Operations
- `select(startX*, startY*, endX, endY)`: Highlights a cell or a rectangular region.

- `patch(x*, y*, updatedValue*)`: Notifies that the value at cell (x, y) is about to be updated to `updatedValue`. **The `updatedValue` parameter is mandatory.**

- `lock(startX*, startY*, endX, endY)`: Marks a cell or a rectangular region as finalized.

- `deselect(startX*, startY*, endX, endY)`: Clears a cell or a rectangular region select highlight.

- `depatch(x*, y*)`: Clears a cell patch notification.

- `unlock(startX*, startY*, endX, endY)`: Clears a cell or a rectangular region lock.

### Row & Column Operations
- `selectRow(rowIndex*, startCol*, endCol*)`: Highlights a portion of a row.

- `selectCol(colIndex*, startRow*, endRow*)`: Highlights a portion of a column.

- (Corresponding `deselectRow`, `deselectCol`, `lockRow`, `lockCol`, etc., also exist.)"""

graph = """
## For Graphs (`GraphTracer`)

Used for visualizing nodes and edges in graphs.

- `set(adjacencyMatrix*, uniqueValues)`: Sets the graph from an adjacency matrix. `uniqueValues` is an optional parameter that can be used as the node values.

- `directed(isDirected*)`: Sets the graph to be directed or undirected.

- `weighted(isWeighted*)`: Sets the graph to be weighted or unweighted.

- `layoutCircle()`: Sets the graph to be laid out in a circle layout.

- `layoutTree(rootValue*)`: Sets the graph to be laid out in a tree layout.

- `layoutRandom()`: Sets the graph to be laid out randomly.

- `addNode(uniqueValue*, weight, x, y, visitedCount, selectedCount)`: Adds a node with an unique value and optional weight/position/visitedCount/selectedCount.

- `updateNode(uniqueValue*, weight, x, y, visitedCount, selectedCount)`: Updates a node's weight/position/visitedCount/selectedCount.

- `removeNode(id*)`: Removes a node from the graph.

- `addEdge(sourceValue*, targetValue*, weight, visitedCount, selectedCount)`: Adds an edge between two nodes with optional weight/visitedCount/selectedCount.

- `updateEdge(sourceValue*, targetValue*, weight, visitedCount, selectedCount)`: Updates an edge's weight/visitedCount/selectedCount.

- `removeEdge(sourceValue*, targetValue*)`: Removes an edge between two nodes.

- `visit(targetValue*, sourceValue, weight)`: Highlights a node as "visited," showing the path from a source node, updating the visitedCount if needed.

- `leave(targetValue*, sourceValue, weight)`: Clears a visited highlight from a node, updating its weight if needed.

- `select(targetValue*, sourceValue)`: Highlights a node as "selected," showing the path from a source node.

- `deselect(targetValue*, sourceValue)`: Clears a select highlight from a node.

- `log(logTracer*)`: Synchronizes the graph's values with a `LogTracer`."""

linked_list = """
## For Linked Lists (`LinkedListTracer`)

Used for visualizing nodes and edges in graphs.

- `set(uniqueValues*, bidirectional*)`: Sets the linked list from an unique values 1d array and `bidirectional` flag.

- `addNode(uniqueValue*, visitedCount, selectedCount)`: Adds a node with an unique value and optional visitedCount/selectedCount.

- `updateNode(uniqueValue*, visitedCount, selectedCount)`: Updates a node's visitedCount/selectedCount.

- `removeNode(uniqueValue*)`: Removes a node from the graph.

- `addEdge(sourceValue*, targetValue*, visitedCount, selectedCount)`: Adds an edge between two nodes with optional visitedCount/selectedCount.

- `updateEdge(sourceValue*, targetValue*, visitedCount, selectedCount)`: Updates an edge's visitedCount/selectedCount.

- `removeEdge(sourceValue*, targetValue*)`: Removes an edge between two nodes.

- `visit(targetValue*, sourceValue)`: Highlights a node as "visited," showing the path from a source node, updating the visitedCount if needed.

- `leave(targetValue*, sourceValue)`: Clears a visited highlight from a node.

- `select(targetValue*, sourceValue)`: Highlights a node as "selected," showing the path from a source node.

- `deselect(targetValue*, sourceValue)`: Clears a select highlight from a node.

- `log(logTracer*)`: Synchronizes the linked list's values with a `LogTracer`."""

log = """
# Visualization Tracers

## For Logging (`LogTracer`)

Used to display text output and messages.

- `println(message*)`: Prints a message to the log, followed by a new line."""

layout = """
## Layout Management (`VerticalLayout`)

Used to arrange multiple tracers on the screen.

- `new VerticalLayout([tracer1, tracer2, ...])`: Creates a layout that stacks tracers vertically.

- `setRoot(layout*)`: Sets a layout as the main view for the visualization."""


def get_cheat_sheet_summary(required_classes):
    """
    必要なクラスのリストに応じたチートシートの要約を生成する

    Args:
        required_classes (list): 必要なクラス名のリスト

    Returns:
        str: 必要なクラスの説明のみを含むチートシート
    """
    # クラス名とセクション内容のマッピング
    class_sections = {
        "Array1DTracer": array1d,
        "ChartTracer": array1d,
        "Array2DTracer": array2d,
        "ScatterTracer": array2d,
        "GraphTracer": graph,
        "LinkedListTracer": linked_list,
    }

    sections = [legend, randomize, log, layout]

    # 必要なクラスに応じてセクションを追加
    added_sections = set()

    for cls in required_classes:
        if cls in class_sections and class_sections[cls] not in added_sections:
            sections.append(class_sections[cls])
            added_sections.add(class_sections[cls])

    return "\n---\n".join(sections)
