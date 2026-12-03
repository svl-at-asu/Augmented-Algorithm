# import visualization libraries {
from algorithm_visualizer import (
    Tracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
    GraphTracer,
)

# }


class TreeNode:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right


# define tracer variables {
logger = LogTracer()
graph_tracer = GraphTracer()
Layout.setRoot(VerticalLayout([graph_tracer, logger]))
# }

# input {
# Create a random tree structure
tree_size = 7
random_data = Randomize.Array1D({"N": tree_size, "unique": True})
keys = random_data


# Build tree structure
def build_tree(sorted_keys):
    if not sorted_keys:
        return None

    mid = len(sorted_keys) // 2
    root = TreeNode(sorted_keys[mid])
    root.left = build_tree(sorted_keys[:mid])
    root.right = build_tree(sorted_keys[mid + 1 :])
    return root


root = build_tree(keys)
search_key = keys[len(keys) // 2 + 1] if len(keys) > 3 else keys[-1]
search_key_not_found = max(keys) + 5
# }


# set input data to tracers {
# Build adjacency matrix for tree visualization using node keys
def build_tree_graph(root):
    if not root:
        return {}, []

    nodes = {}
    edges = []
    node_list = []

    def traverse(node):
        if node:
            nodes[node.key] = len(node_list)
            node_list.append(node.key)
            if node.left:
                edges.append((node.key, node.left.key))
                traverse(node.left)
            if node.right:
                edges.append((node.key, node.right.key))
                traverse(node.right)

    traverse(root)

    # Create adjacency matrix
    n = len(node_list)
    adj_matrix = [[0] * n for _ in range(n)]

    for parent, child in edges:
        parent_idx = nodes[parent]
        child_idx = nodes[child]
        adj_matrix[parent_idx][child_idx] = 1

    return adj_matrix, node_list


adj_matrix, node_list = build_tree_graph(root)

graph_tracer.set(adj_matrix, node_list)
graph_tracer.directed(False)
graph_tracer.weighted(False)
graph_tracer.layoutTree(root.key, True)

logger.println(f"Binary search tree created with keys: {keys}")
logger.println(f"Searching for key: {search_key}")
Tracer.delay()
# }


# @line(0) TREE-SEARCH(x,k)
def tree_search(x, k):
    # {
    if x is not None:
        graph_tracer.visit(x.key)
        logger.println(
            f"@line(0) TREE-SEARCH(@pos(from=x, to={x.key}), @pos(from=k, to={k}))"
        )
        Tracer.delay()
    else:
        logger.println(
            f"@line(0) TREE-SEARCH(@pos(from=x, to=NIL), @pos(from=k, to={k}))"
        )
        Tracer.delay()
    # }

    # @line(1) if x = NIL or k = key[x]
    # {
    if x is None:
        logger.println(
            f"@line(1) if @pos(from=x, to=NIL) = NIL or @pos(from=k, to={k}) = key[x]"
        )
    else:
        graph_tracer.select(x.key)
        logger.println(
            f"@line(1) if @pos(from=x, to={x.key}) = NIL or @pos(from=k, to={k}) = key[@pos(from=x, to={x.key})]"
        )
    Tracer.delay()
    # }

    if x is None or k == x.key:
        # @line(2) then return x
        # {
        if x is None:
            logger.println(f"@line(2) then return @pos(from=x, to=NIL)")
        else:
            graph_tracer.select(x.key)
            logger.println(f"@line(2) then return @pos(from=x, to={x.key}) - Found!")
            Tracer.delay()
        # }
        return x

    # @line(3) if k < key[x]
    # {
    logger.println(f"@line(3) if @pos(from=k, to={k}) < key[@pos(from=x, to={x.key})]")
    Tracer.delay()
    # }

    if k < x.key:
        # @line(4) then return TREE-SEARCH(left[x],k)
        # {
        if x.left is not None:
            graph_tracer.visit(x.left.key, x.key)
        logger.println(
            f"@line(4) then return TREE-SEARCH(left[@pos(from=x, to={x.key})], @pos(from=k, to={k})) - Going left"
        )
        Tracer.delay()
        graph_tracer.deselect(x.key)
        # }
        return tree_search(x.left, k)
    # @line(5) else return TREE-SEARCH(right[x],k)
    else:
        # {
        if x.right is not None:
            graph_tracer.visit(x.right.key, x.key)
        logger.println(
            f"@line(5) else return TREE-SEARCH(right[@pos(from=x, to={x.key})], @pos(from=k, to={k})) - Going right"
        )
        Tracer.delay()
        graph_tracer.deselect(x.key)
        # }
        return tree_search(x.right, k)


result = tree_search(root, search_key)
if result:
    logger.println(f"Search completed: Found key {result.key}")
else:
    logger.println("Search completed: Key not found")

Tracer.delay()

# Search for a key that doesn't exist
logger.println(f"Now searching for key that doesn't exist: {search_key_not_found}")
Tracer.delay()

result = tree_search(root, search_key_not_found)
if result:
    logger.println(f"Search completed: Found key {result.key}")
else:
    logger.println("Search completed: Key not found")
