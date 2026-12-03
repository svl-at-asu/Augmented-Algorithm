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


# define tree node class
class TreeNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


# define tracer variables {
logger = LogTracer()
graph_tracer = GraphTracer("Binary Search Tree")
Layout.setRoot(VerticalLayout([graph_tracer, logger]))
# }

# input {
node_list = [15, 6, 18, 3, 7, 17, 20, 2, 4, 13, 9]
search_key = 4
#  }


# Create tree from node list {
def createTreeFromList(node_list):
    if not node_list:
        return None

    root = TreeNode(node_list[0])

    for i in range(1, len(node_list)):
        insertNode(root, node_list[i])

    return root


def insertNode(root, key):
    if root is None:
        return TreeNode(key)

    if key < root.key:
        root.left = insertNode(root.left, key)
    else:
        root.right = insertNode(root.right, key)

    return root


# }

root = createTreeFromList(node_list)


# helper function to build adjacency matrix from tree {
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


# }

# set input data to tracers {
adj_matrix, node_list = build_tree_graph(root)
graph_tracer.set(adj_matrix, node_list)
graph_tracer.directed(False).weighted(False)
graph_tracer.layoutTree(root.key, True)
logger.println(f"original tree nodes: {node_list}")
logger.println(f"searching for key: {search_key}")
Tracer.delay()
# }


# @line(0) TREE-SEARCH(x,k)
def tree_search(x, k):
    # {
    if x is not None:
        logger.println(
            f"@line(0) TREE-SEARCH(@pos(from=x, to={x.key}), @pos(from=k, to={k}))"
        )
        graph_tracer.visit(x.key)
        Tracer.delay()
    else:
        logger.println(
            f"@line(0) TREE-SEARCH(@pos(from=x, to=NIL), @pos(from=k, to={k}))"
        )
        Tracer.delay()
    # }

    # @line(1) if x == NIL or k == x.key
    if x is None or k == x.key:
        # {
        if x is None:
            logger.println(
                f"@line(1) if @pos(from=x, to=NIL) == NIL or @pos(from=k, to={k}) == @pos(from=x.key, to=NIL)"
            )
        else:
            logger.println(
                f"@line(1) if @pos(from=x, to={x.key}) == NIL or @pos(from=k, to={k}) == @pos(from=x.key, to={x.key})"
            )
            graph_tracer.select(x.key)
        Tracer.delay()
        # }

        # @line(2) return x
        # {
        if x is None:
            logger.println(f"@line(2) return @pos(from=x, to=NIL)")
        else:
            logger.println(f"@line(2) return @pos(from=x, to={x.key})")
        Tracer.delay()
        # }
        return x

    # @line(3) if k < x.key
    if k < x.key:
        # {
        logger.println(
            f"@line(3) if @pos(from=k, to={k}) < @pos(from=x.key, to={x.key})"
        )
        Tracer.delay()
        # }

        # @line(4) return TREE-SEARCH(x.left,k)
        # {
        if x.left is not None:
            logger.println(
                f"@line(4) return TREE-SEARCH(@pos(from=x.left, to={x.left.key}), @pos(from=k, to={k}))"
            )
        else:
            logger.println(
                f"@line(4) return TREE-SEARCH(@pos(from=x.left, to=NIL), @pos(from=k, to={k}))"
            )
        graph_tracer.leave(x.key)
        Tracer.delay()
        # }
        return tree_search(x.left, k)

    # @line(5) else return TREE-SEARCH(x.right,k)
    else:
        # {
        if x.right is not None:
            logger.println(
                f"@line(5) else return TREE-SEARCH(@pos(from=x.right, to={x.right.key}), @pos(from=k, to={k}))"
            )
        else:
            logger.println(
                f"@line(5) else return TREE-SEARCH(@pos(from=x.right, to=NIL), @pos(from=k, to={k}))"
            )
        graph_tracer.leave(x.key)
        Tracer.delay()
        # }
        return tree_search(x.right, k)


result = tree_search(root, search_key)
if result:
    logger.println(f"Found node with key {search_key}")
else:
    logger.println(f"Key {search_key} not found in tree")
