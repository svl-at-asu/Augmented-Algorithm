import { GraphTracer } from "@/components/visualizer/tracers";
import { LinkedListRenderer } from "@/components/visualizer/renderers";

class LinkedListTracer extends GraphTracer {
  getRendererClass() {
    return LinkedListRenderer;
  }

  init() {
    super.init();
    this.data.callLayout = { method: this.layoutLinkedList, args: [] };
    this.data.isDirected = true;
    this.data.isWeighted = false;
  }

  layoutLinkedList() {
    this.data.callLayout = { method: this.layoutLinkedList, args: arguments };
    const rect = this.getRect();

    if (this.data.nodes.length === 0) return;

    const nodeSpacing = this.data.dimensions.nodeRadius * 2 + 50;

    this.data.nodes.forEach((node, index) => {
      node.x =
        rect.left + index * nodeSpacing + this.data.dimensions.nodeRadius;
      node.y = (rect.top + rect.bottom) / 2;
    });

    this.data.dimensions.baseWidth = Math.max(
      800,
      this.data.nodes.length * nodeSpacing + 100
    );
    this.data.dimensions.baseHeight = 400;
  }

  // Note: ノードを追加して、接続するエッジを追加すると、ノードの順番が逆順になってしまう
  // エッジの関係を考慮してノードの順序を決定
  _getNodeOrder() {
    if (this.data.nodes.length === 0) return [];

    const visited = new Set();
    const order = [];

    // 入次数が0のノード（開始ノード）を探す
    const inDegree = {};
    this.data.nodes.forEach((node) => {
      inDegree[node.id] = 0;
    });

    this.data.edges.forEach((edge) => {
      if (inDegree[edge.target] !== undefined) {
        inDegree[edge.target]++;
      }
    });

    // 入次数が0のノードから開始
    const startNodes = this.data.nodes.filter(
      (node) => inDegree[node.id] === 0
    );

    if (startNodes.length === 0) {
      // 開始ノードが見つからない場合は、最初のノードから開始
      startNodes.push(this.data.nodes[0]);
    }

    // トポロジカルソートで順序を決定
    const dfs = (nodeId) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);
      order.push(nodeId);

      // 次のノードを探す
      this.data.edges.forEach((edge) => {
        if (edge.source === nodeId && !visited.has(edge.target)) {
          dfs(edge.target);
        }
      });
    };

    startNodes.forEach((startNode) => {
      dfs(startNode.id);
    });

    // 訪問されていないノードがあれば追加
    this.data.nodes.forEach((node) => {
      if (!visited.has(node.id)) {
        order.push(node.id);
      }
    });

    return order;
  }

  // ノードの順序に基づいて配列を並び替え
  _reorderNodes() {
    const order = this._getNodeOrder();
    if (order.length === 0) return;

    // 順序に基づいてノードを並び替え
    const orderedNodes = [];
    order.forEach((nodeId) => {
      const node = this.data.nodes.find((n) => n.id === nodeId);
      if (node) {
        orderedNodes.push(node);
      }
    });

    this.data.nodes = orderedNodes;
  }

  set(ids = [], bidirectional = true) {
    // 連続する要素がリンクで繋がっているadjacency matrixを生成
    const array2d = ids.map((id, index) => {
      return ids.map((id2, index2) => {
        // 連続する要素（隣接する要素）の場合のみ1を設定
        if (index === index2) {
          return 0; // 自己ループは0
        } else if (index === index2 - 1 || index === index2 + 1) {
          // 隣接する要素の場合
          if (bidirectional) {
            // 双方向の場合、両方向にリンク
            return 1;
          } else {
            // 片方向の場合、前から後ろへのリンクのみ
            return index === index2 - 1 ? 1 : 0;
          }
        } else {
          return 0; // 隣接していない要素は0
        }
      });
    });

    super.set(array2d, ids);
  }

  addNode(id, visitedCount = 0, selectedCount = 0) {
    super.addNode(id, null, 0, 0, visitedCount, selectedCount);
    this._reorderNodes();
    this.layout();
  }

  updateNode(id, visitedCount, selectedCount) {
    super.updateNode(id, null, 0, 0, visitedCount, selectedCount);
  }

  removeNode(id) {
    super.removeNode(id);
    this._reorderNodes();
    this.layout();
  }

  addEdge(source, target, visitedCount = 0, selectedCount = 0) {
    super.addEdge(source, target, null, visitedCount, selectedCount);
    this._reorderNodes();
    this.layout();
  }

  updateEdge(source, target, visitedCount, selectedCount) {
    super.updateEdge(source, target, null, visitedCount, selectedCount);
  }

  removeEdge(source, target) {
    super.removeEdge(source, target);
    this._reorderNodes();
    this.layout();
  }

  visit(target, source) {
    super.visit(target, source, null);
  }

  leave(target, source) {
    super.leave(target, source, null);
  }

  select(target, source) {
    super.select(target, source);
  }

  deselect(target, source) {
    super.deselect(target, source);
  }

  log(key) {
    this.data.logTracer = key ? this.getObject(key) : null;
  }
}

export default LinkedListTracer;
