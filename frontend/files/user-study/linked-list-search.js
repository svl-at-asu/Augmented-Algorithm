// define tracer variables {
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
logger.println(`original data: ${input_data}`);
logger.println(`searching for key: ${search_key}`);
Tracer.delay();
// }

class ListNode {
  constructor(key) {
    this.key = key;
    this.next = null;
    this.prev = null; // 双方向リンクリスト用のprevポインタ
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
    `@line(0) LIST-SEARCH(L, k) @pos(from=L, to=${getAllNodes(L).map(
      (node) => node.key
    )}) @pos(from=k, to=${k})`
  );
  Tracer.delay();
  // }

  // @line(1) x = L.head
  // {
  logger.println(
    `@line(1) x = L.head @pos(from=L.head, to=${L.head ? L.head.key : null})`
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
      `@line(2) while x ≠ NIL and x.key ≠ k @pos(from=x, to=${
        x ? x.key : null
      }) @pos(from=x.key, to=${x ? x.key : null}) @pos(from=k, to=${k})`
    );
    linked_list_tracer.visit(x.key, x.prev ? x.prev.key : null);
    Tracer.delay();
    // }

    // @line(3) x = x.next
    // {
    logger.println(
      `@line(3) x = x.next @pos(from=x.next, to=${x.next ? x.next.key : null})`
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
      `@line(2) condition check: x ≠ NIL and x.key ≠ k @pos(from=x, to=${x.key}) @pos(from=x.key, to=${x.key}) @pos(from=k, to=${k}) - Found match!`
    );
    linked_list_tracer.deselect(x.key);
    linked_list_tracer.visit(x.key, x.prev ? x.prev.key : null);
  } else {
    logger.println(`@line(2) condition check: x ≠ NIL - Reached end of list`);
  }
  Tracer.delay();
  // }

  // @line(4) return x
  // {
  logger.println(`@line(4) return x @pos(from=x, to=${x ? x.key : null})`);
  if (x !== null) {
    logger.println(`Found node with key ${x.key}`);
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
  logger.println(`Search completed. Found node with key: ${result.key}`);
} else {
  logger.println("Search completed. Key not found.");
}
Tracer.delay();

// export {
module.exports = JSON.stringify(Commander.commands);
// }
