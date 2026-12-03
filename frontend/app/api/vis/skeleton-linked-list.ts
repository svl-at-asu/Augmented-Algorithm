const pythonSkeleton = `# import libraries {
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
        self.prev = None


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
`;

const jsSkeleton = `// define tracer variables {
const logger = new LogTracer();
const linked_list_tracer = new LinkedListTracer();
Layout.setRoot(new VerticalLayout([linked_list_tracer, logger]));
// }

// input {
const input_data = [7, 3, 5, 2, 1, 8, 10];
const search_key = 1;
// }

// set input data to tracers {
linked_list_tracer.set(input_data, true);
logger.println(\`original data: \${input_data}\`);
logger.println(\`searching for key: \${search_key}\`);
Tracer.delay();
// }

class ListNode {
  constructor(key) {
    this.key = key;
    this.next = null;
    this.prev = null;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
  }
}

// Create linked list from input data
function createLinkedList(data) {
  if (!data || data.length === 0) {
    return new LinkedList();
  }

  const linkedList = new LinkedList();
  linkedList.head = new ListNode(data[0]);
  let current = linkedList.head;
  current.prev = null;

  for (let i = 1; i < data.length; i++) {
    const newNode = new ListNode(data[i]);
    newNode.prev = current;
    current.next = newNode;
    current = newNode;
  }

  return linkedList;
}

// @line(0) LIST-SEARCH(L,k)
function listSearch(L, k) {
  // {
  logger.println(
    \`@line(0) LIST-SEARCH(L, k) @pos(from=L, to=\${getAllNodes(L).map(
      (node) => node.key
    )}) @pos(from=k, to=\${k})\`
  );
  Tracer.delay();
  // }

  // @line(1) x = L.head
  // {
  logger.println(
    \`@line(1) x = L.head @pos(from=L.head, to=\${L.head ? L.head.key : null})\`
  );
  if (L.head) {
    linked_list_tracer.select(L.head.key);
  }
  Tracer.delay();
  // }
  let x = L.head;

  // @line(2) while x ≠ NIL and x.key ≠ k
  while (x !== null && x.key !== k) {
    // {
    logger.println(
      \`@line(2) while x ≠ NIL and x.key ≠ k @pos(from=x, to=\${
        x ? x.key : null
      }) @pos(from=x.key, to=\${x ? x.key : null}) @pos(from=k, to=\${k})\`
    );
    linked_list_tracer.visit(x.key, x.prev ? x.prev.key : null);
    Tracer.delay();
    // }

    // @line(3) x = x.next
    // {
    logger.println(
      \`@line(3) x = x.next @pos(from=x.next, to=\${x.next ? x.next.key : null})\`
    );
    if (x) {
      linked_list_tracer.deselect(x.key);
    }
    if (x && x.next) {
      linked_list_tracer.select(x.next.key);
    }
    Tracer.delay();
    // }
    x = x.next;
  }

  // {
  if (x !== null) {
    logger.println(
      \`@line(2) condition check: x ≠ NIL and x.key ≠ k @pos(from=x, to=\${x.key}) @pos(from=x.key, to=\${x.key}) @pos(from=k, to=\${k}) - Found match!\`
    );
    linked_list_tracer.deselect(x.key);
    linked_list_tracer.visit(x.key, x.prev ? x.prev.key : null);
  } else {
    logger.println(\`@line(2) condition check: x ≠ NIL - Reached end of list\`);
  }
  Tracer.delay();
  // }

  // @line(4) return x
  // {
  logger.println(\`@line(4) return x @pos(from=x, to=\${x ? x.key : null})\`);
  if (x !== null) {
    logger.println(\`Found node with key \${x.key}\`);
  } else {
    logger.println("Key not found in list");
  }
  Tracer.delay();
  // }
  return x;
}

function getAllNodes(L) {
  const nodes = [];
  let current = L.head;
  while (current) {
    nodes.push(current);
    current = current.next;
  }
  return nodes;
}

// Create and search linked list
const L = createLinkedList(input_data);
const result = listSearch(L, search_key);

// Log the result
if (result) {
  logger.println(\`Search completed. Found node with key: \${result.key}\`);
} else {
  logger.println("Search completed. Key not found.");
}
Tracer.delay();

// export {
module.exports = JSON.stringify(Commander.commands);
// }
`;

const complexity = {
  time: "O(N)",
  space: "O(1)",
};

const linkedListData = {
  algorithmName: "linkedlist",
  code: {
    Python: pythonSkeleton,
    JavaScript: jsSkeleton,
  },
  complexity,
};

export default linkedListData;
