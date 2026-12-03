# import visualization libraries {
from algorithm_visualizer import (
    Tracer,
    LogTracer,
    Layout,
    VerticalLayout,
    Randomize,
    LinkedListTracer,
)

# }


class ListNode:
    def __init__(self, key):
        self.key = key
        self.next = None
        self.prev = None  # 双方向リンクリスト用のprevポインタ


class LinkedList:
    def __init__(self):
        self.head = None


# define tracer variables {
logger = LogTracer()
linked_list_tracer = LinkedListTracer()
Layout.setRoot(VerticalLayout([linked_list_tracer, logger]))
# }

# input {
input_data = [7, 3, 5, 2, 1, 8, 10]
search_key = 1
#  }

# set input data to tracers {
linked_list_tracer.set(input_data, True)
logger.println(f"original data: {input_data}")
logger.println(f"searching for key: {search_key}")
Tracer.delay()
# }


# Create linked list from input data
def create_linked_list(data):
    if not data:
        return LinkedList()

    linked_list = LinkedList()
    linked_list.head = ListNode(data[0])
    current = linked_list.head
    current.prev = None

    for i in range(1, len(data)):
        new_node = ListNode(data[i])
        new_node.prev = current
        current.next = new_node
        current = new_node

    return linked_list


# @line(0) LIST-SEARCH(L,k)
def list_search(L, k):
    # {
    logger.println(
        f"@line(0) LIST-SEARCH(L, k) @pos(from=L, to={[node.key for node in get_all_nodes(L)]}) @pos(from=k, to={k})"
    )
    Tracer.delay()
    # }

    # @line(1) x = L.head
    # {
    logger.println(
        f"@line(1) x = L.head @pos(from=L.head, to={L.head.key if L.head else None})"
    )
    if L.head:
        linked_list_tracer.select(L.head.key)
    Tracer.delay()
    # }
    x = L.head

    # @line(2) while x ≠ NIL and x.key ≠ k
    while x is not None and x.key != k:
        # {
        logger.println(
            f"@line(2) while x ≠ NIL and x.key ≠ k @pos(from=x, to={x.key if x else None}) @pos(from=x.key, to={x.key if x else None}) @pos(from=k, to={k})"
        )
        linked_list_tracer.visit(x.key, x.prev.key if x.prev else None)
        Tracer.delay()
        # }

        # @line(3) x = x.next
        # {
        logger.println(
            f"@line(3) x = x.next @pos(from=x.next, to={x.next.key if x.next else None})"
        )
        if x:
            linked_list_tracer.deselect(x.key)
        if x and x.next:
            linked_list_tracer.select(x.next.key)
        Tracer.delay()
        # }
        x = x.next

    # {
    if x is not None:
        logger.println(
            f"@line(2) condition check: x ≠ NIL and x.key ≠ k @pos(from=x, to={x.key}) @pos(from=x.key, to={x.key}) @pos(from=k, to={k}) - Found match!"
        )
        linked_list_tracer.deselect(x.key)
        linked_list_tracer.visit(x.key, x.prev.key)
    else:
        logger.println(f"@line(2) condition check: x ≠ NIL - Reached end of list")
    Tracer.delay()
    # }

    # @line(4) return x
    # {
    logger.println(f"@line(4) return x @pos(from=x, to={x.key if x else None})")
    if x is not None:
        logger.println(f"Found node with key {x.key}")
    else:
        logger.println("Key not found in list")
    Tracer.delay()
    # }
    return x


def get_all_nodes(L):
    nodes = []
    current = L.head
    while current:
        nodes.append(current)
        current = current.next
    return nodes


# Create and search linked list
L = create_linked_list(input_data)
result = list_search(L, search_key)
