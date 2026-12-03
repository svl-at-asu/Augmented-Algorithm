var Randomize;
(function (Randomize) {
  /**
   * Generate a random integer.
   *
   * @param options The options to generate a random integer.
   */
  function Integer(options) {
    var _a = options || {},
      _b = _a.min,
      min = _b === void 0 ? 1 : _b,
      _c = _a.max,
      max = _c === void 0 ? 9 : _c;
    return (Math.random() * (max - min + 1) + min) | 0;
  }
  Randomize.Integer = Integer;
  /**
   * Generate a random double.
   *
   * @param options The options to generate a random double.
   */
  function Double(options) {
    var _a = options || {},
      _b = _a.min,
      min = _b === void 0 ? 0 : _b,
      _c = _a.max,
      max = _c === void 0 ? 1 : _c;
    return Math.random() * (max - min) + min;
  }
  Randomize.Double = Double;
  /**
   * Generate a random string.
   *
   * @param options The options to generate a random string.
   */
  function String(options) {
    var _a = options || {},
      _b = _a.length,
      length = _b === void 0 ? 16 : _b,
      _c = _a.letters,
      letters = _c === void 0 ? "abcdefghijklmnopqrstuvwxyz" : _c;
    var text = "";
    for (var i = 0; i < length; i++) {
      text += letters[Integer({ min: 0, max: letters.length - 1 })];
    }
    return text;
  }
  Randomize.String = String;
  /**
   * Generate a random two-dimensional array.
   *
   * @param options The options to generate a random two-dimensional array.
   */
  function Array2D(options) {
    var _a = options || {},
      _b = _a.N,
      N = _b === void 0 ? 10 : _b,
      _c = _a.M,
      M = _c === void 0 ? 10 : _c,
      _d = _a.value,
      value =
        _d === void 0
          ? function () {
              return Integer();
            }
          : _d,
      _e = _a.sorted,
      sorted = _e === void 0 ? false : _e,
      _f = _a.unique,
      unique = _f === void 0 ? false : _f;
    var D = [];
    for (var i = 0; i < N; i++) {
      D.push([]);
      if (unique) {
        // 一意な値を生成するためのセット
        var usedValues = new Set();
        var maxAttempts = 100; // 無限ループ防止のための最大試行回数
        for (var j = 0; j < M; j++) {
          var attempts = 0;
          // 一意な値が見つかるまで繰り返し（最大試行回数制限付き）
          while (attempts < maxAttempts) {
            var newValue = value(i, j);
            if (!usedValues.has(newValue)) {
              usedValues.add(newValue);
              D[i].push(newValue);
              break;
            }
            attempts++;
          }
          // 最大試行回数に達した場合、重複を許可
          if (attempts >= maxAttempts) {
            D[i].push(value(i, j));
          }
        }
      } else {
        for (var j = 0; j < M; j++) {
          D[i].push(value(i, j));
        }
      }
      if (sorted)
        D[i].sort(function (a, b) {
          return a - b;
        });
    }
    return D;
  }
  Randomize.Array2D = Array2D;
  /**
   * Generate a random one-dimensional array.
   *
   * @param options The options to generate a random one-dimensional array.
   */
  function Array1D(options) {
    var _a = options || {},
      _b = _a.N,
      N = _b === void 0 ? 10 : _b,
      _c = _a.value,
      value =
        _c === void 0
          ? function () {
              return Integer();
            }
          : _c,
      _d = _a.sorted,
      sorted = _d === void 0 ? false : _d,
      _e = _a.unique,
      unique = _e === void 0 ? false : _e;
    return Array2D({
      N: 1,
      M: N,
      value:
        value &&
        function (i, j) {
          return value(j);
        },
      sorted: sorted,
      unique: unique,
    })[0];
  }
  Randomize.Array1D = Array1D;
  /**
   * Generate a random graph.
   *
   * @param options The options to generate a random graph.
   */
  function Graph(options) {
    var _a = options || {},
      _b = _a.N,
      N = _b === void 0 ? 5 : _b,
      _c = _a.ratio,
      ratio = _c === void 0 ? 0.3 : _c,
      _d = _a.value,
      value =
        _d === void 0
          ? function () {
              return Integer();
            }
          : _d,
      _e = _a.directed,
      directed = _e === void 0 ? true : _e,
      _f = _a.weighted,
      weighted = _f === void 0 ? false : _f;
    var G = new Array(N);
    for (var i = 0; i < N; i++) {
      G[i] = new Array(N);
    }
    for (var i = 0; i < N; i++) {
      for (var j = 0; j < N; j++) {
        if (i === j) {
          G[i][j] = 0;
        } else if (directed || i < j) {
          G[i][j] = Math.random() < ratio ? (weighted ? value(i, j) : 1) : 0;
        } else {
          G[i][j] = G[j][i];
        }
      }
    }
    return G;
  }
  Randomize.Graph = Graph;
})(Randomize || (Randomize = {}));
var Randomize$1 = Randomize;

var MAX_COMMANDS = 1000000;
var MAX_OBJECTS = 100;
var Commander = /** @class */ (function () {
  function Commander(iArguments) {
    Commander.objectCount++;
    var className = this.constructor.name;
    this.key = Commander.randomizeKey();
    this.command(className, iArguments);
  }
  /**
   * @ignore
   */
  Commander.init = function () {
    this.commands = [];
    this.objectCount = 0;
  };
  Commander.command = function (key, method, iArguments) {
    var args = Array.from(iArguments);
    this.commands.push({
      key: key,
      method: method,
      args: JSON.parse(JSON.stringify(args, function (_key, value) {
        if (typeof value !== "number" || Number.isFinite(value)) return value;
        if (Number.isNaN(value)) return "NaN";
        return value < 0 ? "−∞" : "∞";
      })),
    });
    if (this.commands.length > MAX_COMMANDS)
      throw new Error("Too Many Commands");
    if (this.objectCount > MAX_OBJECTS) throw new Error("Too Many Objects");
  };
  Commander.randomizeKey = function () {
    return Randomize$1.String({
      length: 8,
      letters: "abcdefghijklmnopqrstuvwxyz0123456789",
    });
  };
  /**
   * Remove the tracer.
   */
  Commander.prototype.destroy = function () {
    Commander.objectCount--;
    this.command("destroy", arguments);
  };
  Commander.prototype.command = function (method, iArguments) {
    Commander.command(this.key, method, iArguments);
  };
  Commander.prototype.toJSON = function () {
    return this.key;
  };
  /**
   * @ignore
   */
  Commander.commands = [];
  Commander.objectCount = 0;
  return Commander;
})();

/*! *****************************************************************************
Copyright (c) Microsoft Corporation. All rights reserved.
Licensed under the Apache License, Version 2.0 (the "License"); you may not use
this file except in compliance with the License. You may obtain a copy of the
License at http://www.apache.org/licenses/LICENSE-2.0

THIS CODE IS PROVIDED ON AN *AS IS* BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, EITHER EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION ANY IMPLIED
WARRANTIES OR CONDITIONS OF TITLE, FITNESS FOR A PARTICULAR PURPOSE,
MERCHANTABLITY OR NON-INFRINGEMENT.

See the Apache Version 2.0 License for specific language governing permissions
and limitations under the License.
***************************************************************************** */
/* global Reflect, Promise */

var extendStatics = function (d, b) {
  extendStatics =
    Object.setPrototypeOf ||
    ({ __proto__: [] } instanceof Array &&
      function (d, b) {
        d.__proto__ = b;
      }) ||
    function (d, b) {
      for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p];
    };
  return extendStatics(d, b);
};

function __extends(d, b) {
  extendStatics(d, b);
  function __() {
    this.constructor = d;
  }
  d.prototype =
    b === null ? Object.create(b) : ((__.prototype = b.prototype), new __());
}

var Layout = /** @class */ (function (_super) {
  __extends(Layout, _super);
  /**
   * Create a layout.
   *
   * @param children The child views to contain.
   */
  function Layout(children) {
    return _super.call(this, arguments) || this;
  }
  /**
   * Set a view as the root view.
   *
   * @param root
   */
  Layout.setRoot = function (root) {
    this.command(null, "setRoot", arguments);
  };
  /**
   * Add a child to the layout.
   *
   * @param child
   * @param index The index to add the child to.
   */
  Layout.prototype.add = function (child, index) {
    this.command("add", arguments);
  };
  /**
   * Remove a child from the layout.
   *
   * @param child
   */
  Layout.prototype.remove = function (child) {
    this.command("remove", arguments);
  };
  /**
   * Remove all the child views from the layout.
   */
  Layout.prototype.removeAll = function () {
    this.command("removeAll", arguments);
  };
  return Layout;
})(Commander);

var VerticalLayout = /** @class */ (function (_super) {
  __extends(VerticalLayout, _super);
  function VerticalLayout() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  return VerticalLayout;
})(Layout);

var HorizontalLayout = /** @class */ (function (_super) {
  __extends(HorizontalLayout, _super);
  function HorizontalLayout() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  return HorizontalLayout;
})(Layout);

var Tracer = /** @class */ (function (_super) {
  __extends(Tracer, _super);
  /**
   * Create a tracer.
   *
   * @param title
   */
  function Tracer(title) {
    return _super.call(this, arguments) || this;
  }
  /**
   * Pause to show changes in all tracers.
   *
   * @param lineNumber The line number to indicate when paused. If omitted, the line calling this method will be indicated.
   */
  Tracer.delay = function (lineNumber) {
    this.command(null, "delay", arguments);
  };
  /**
   * Reset the tracer.
   */
  Tracer.prototype.reset = function () {
    this.command("reset", arguments);
  };
  return Tracer;
})(Commander);

var LogTracer = /** @class */ (function (_super) {
  __extends(LogTracer, _super);
  function LogTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  /**
   * Set initial log to show.
   *
   * @param log The initial log to show.
   */
  LogTracer.prototype.set = function (log) {
    this.command("set", arguments);
  };
  /**
   * Print log.
   *
   * @param message The message to print.
   */
  LogTracer.prototype.print = function (message) {
    this.command("print", arguments);
  };
  /**
   * Print log and put a line break.
   *
   * @param message The message to print.
   */
  LogTracer.prototype.println = function (message) {
    this.command("println", arguments);
  };
  /**
   * Print formatted log.
   *
   * @param format Refer to [sprintf-js](https://github.com/alexei/sprintf.js#format-specification).
   * @param args The arguments to format.
   */
  LogTracer.prototype.printf = function (format) {
    var args = [];
    for (var _i = 1; _i < arguments.length; _i++) {
      args[_i - 1] = arguments[_i];
    }
    this.command("printf", arguments);
  };
  return LogTracer;
})(Tracer);

var Array2DTracer = /** @class */ (function (_super) {
  __extends(Array2DTracer, _super);
  function Array2DTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  /**
   * Set a two-dimensional array to visualize.
   *
   * @param array2d The two-dimensional array to visualize.
   */
  Array2DTracer.prototype.set = function (array2d) {
    this.command("set", arguments);
  };
  /**
   * Notify that a value has been changed.
   *
   * @param x The row index of the array.
   * @param y The column index of the array.
   * @param v The new value to change to.
   */
  Array2DTracer.prototype.patch = function (x, y, v) {
    this.command("patch", arguments);
  };
  /**
   * Stop notifying that a value has been changed.
   *
   * @param x The row index of the array.
   * @param y The column index of the array.
   */
  Array2DTracer.prototype.depatch = function (x, y) {
    this.command("depatch", arguments);
  };
  /**
   * Select indices of the array.
   *
   * @param sx The row index to select inclusively from.
   * @param sy The column index to select inclusively from.
   * @param ex The row index to select inclusively to. If omitted, it will only select index `sx`.
   * @param ey The column index to select inclusively to. If omitted, it will only select index `sy`.
   */
  Array2DTracer.prototype.select = function (sx, sy, ex, ey) {
    this.command("select", arguments);
  };
  /**
   * Select indices of a row of the array.
   *
   * @param x The row index to select.
   * @param sy The column index to select inclusively from.
   * @param ey The column index to select inclusively to.
   */
  Array2DTracer.prototype.selectRow = function (x, sy, ey) {
    this.command("selectRow", arguments);
  };
  /**
   * Select indices of a column of the array.
   *
   * @param y The column index to select.
   * @param sx The row index to select inclusively from.
   * @param ex The row index to select inclusively to.
   */
  Array2DTracer.prototype.selectCol = function (y, sx, ex) {
    this.command("selectCol", arguments);
  };
  /**
   * Stop selecting indices of the array.
   *
   * @param sx The row index to stop selecting inclusively from.
   * @param sy The column index to stop selecting inclusively from.
   * @param ex The row index to stop selecting inclusively to. If omitted, it will only stop selecting index `sx`.
   * @param ey The column index to stop selecting inclusively to. If omitted, it will only stop selecting index `sy`.
   */
  Array2DTracer.prototype.deselect = function (sx, sy, ex, ey) {
    this.command("deselect", arguments);
  };
  /**
   * Stop selecting indices of a row of the array.
   *
   * @param x The row index to stop selecting.
   * @param sy The column index to stop selecting inclusively from.
   * @param ey The column index to stop selecting inclusively to.
   */
  Array2DTracer.prototype.deselectRow = function (x, sy, ey) {
    this.command("deselectRow", arguments);
  };
  /**
   * Stop selecting indices of a column of the array.
   *
   * @param y The column index to stop selecting.
   * @param sx The row index to stop selecting inclusively from.
   * @param ex The row index to stop selecting inclusively to.
   */
  Array2DTracer.prototype.deselectCol = function (y, sx, ex) {
    this.command("deselectCol", arguments);
  };
  /**
   * Lock indices of the array.
   *
   * @param sx The row index to lock inclusively from.
   * @param sy The column index to lock inclusively from.
   * @param ex The row index to lock inclusively to. If omitted, it will only lock index `sx`.
   * @param ey The column index to lock inclusively to. If omitted, it will only lock index `sy`.
   */
  Array2DTracer.prototype.lock = function (sx, sy, ex, ey) {
    this.command("lock", arguments);
  };
  /**
   * Lock indices of a row of the array.
   *
   * @param x The row index to lock.
   * @param sy The column index to lock inclusively from.
   * @param ey The column index to lock inclusively to.
   */
  Array2DTracer.prototype.lockRow = function (x, sy, ey) {
    this.command("lockRow", arguments);
  };
  /**
   * Lock indices of a column of the array.
   *
   * @param y The column index to lock.
   * @param sx The row index to lock inclusively from.
   * @param ex The row index to lock inclusively to.
   */
  Array2DTracer.prototype.lockCol = function (y, sx, ex) {
    this.command("lockCol", arguments);
  };
  /**
   * Unlock indices of the array.
   *
   * @param sx The row index to unlock inclusively from.
   * @param sy The column index to unlock inclusively from.
   * @param ex The row index to unlock inclusively to. If omitted, it will only unlock index `sx`.
   * @param ey The column index to unlock inclusively to. If omitted, it will only unlock index `sy`.
   */
  Array2DTracer.prototype.unlock = function (sx, sy, ex, ey) {
    this.command("unlock", arguments);
  };
  /**
   * Unlock indices of a row of the array.
   *
   * @param x The row index to unlock.
   * @param sy The column index to unlock inclusively from.
   * @param ey The column index to unlock inclusively to.
   */
  Array2DTracer.prototype.unlockRow = function (x, sy, ey) {
    this.command("unlockRow", arguments);
  };
  /**
   * Unlock indices of a column of the array.
   *
   * @param y The column index to unlock.
   * @param sx The row index to unlock inclusively from.
   * @param ex The row index to unlock inclusively to.
   */
  Array2DTracer.prototype.unlockCol = function (y, sx, ex) {
    this.command("unlockCol", arguments);
  };
  return Array2DTracer;
})(Tracer);

var Array1DTracer = /** @class */ (function (_super) {
  __extends(Array1DTracer, _super);
  function Array1DTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  /**
   * Set an array to visualize.
   *
   * @param array1d The one-dimensional array to visualize.
   */
  Array1DTracer.prototype.set = function (array1d) {
    this.command("set", arguments);
  };
  /**
   * Notify that a value has been changed.
   *
   * @param x The index of the array.
   * @param v The new value to change to.
   */
  Array1DTracer.prototype.patch = function (x, v) {
    this.command("patch", arguments);
  };
  /**
   * Stop notifying that a value has been changed.
   *
   * @param x The index of the array.
   */
  Array1DTracer.prototype.depatch = function (x) {
    this.command("depatch", arguments);
  };
  /**
   * Select indices of the array.
   *
   * @param sx The index to select inclusively from.
   * @param ex The index to select inclusively to. If omitted, it will only select index `sx`.
   */
  Array1DTracer.prototype.select = function (sx, ex) {
    this.command("select", arguments);
  };
  /**
   * Stop selecting indices of the array.
   *
   * @param sx The index to stop selecting inclusively from.
   * @param ex The index to stop selecting inclusively to. If omitted, it will only stop selecting index `sx`.
   */
  Array1DTracer.prototype.deselect = function (sx, ex) {
    this.command("deselect", arguments);
  };
  /**
   * Lock indices of the array.
   *
   * @param sx The index to lock inclusively from.
   * @param ex The index to lock inclusively to. If omitted, it will only lock index `sx`.
   */
  Array1DTracer.prototype.lock = function (sx, ex) {
    this.command("lock", arguments);
  };
  /**
   * Unlock indices of the array.
   *
   * @param sx The index to unlock inclusively from.
   * @param ex The index to unlock inclusively to. If omitted, it will only unlock index `sx`.
   */
  Array1DTracer.prototype.unlock = function (sx, ex) {
    this.command("unlock", arguments);
  };
  /**
   * Synchronize with a chart tracer.
   *
   * @param chartTracer The chart tracer to synchronize with.
   */
  Array1DTracer.prototype.chart = function (chartTracer) {
    this.command("chart", arguments);
  };
  return Array1DTracer;
})(Tracer);

var ChartTracer = /** @class */ (function (_super) {
  __extends(ChartTracer, _super);
  function ChartTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  return ChartTracer;
})(Array1DTracer);

var GraphTracer = /** @class */ (function (_super) {
  __extends(GraphTracer, _super);
  function GraphTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  /**
   * Set an adjacency matrix to visualize.
   *
   * @param array2d The adjacency matrix to visualize.
   * @param ids The ids of the nodes to visualize.
   */
  GraphTracer.prototype.set = function (array2d, ids) {
    this.command("set", arguments);
  };
  /**
   * Make the graph directed.
   *
   * @param isDirected Whether to make the graph directed.
   */
  GraphTracer.prototype.directed = function (isDirected) {
    this.command("directed", arguments);
    return this;
  };
  /**
   * Make the graph weighted.
   *
   * @param isWeighted Whether to make the graph weighted.
   */
  GraphTracer.prototype.weighted = function (isWeighted) {
    this.command("weighted", arguments);
    return this;
  };
  /**
   * Arrange nodes on a circular layout.
   */
  GraphTracer.prototype.layoutCircle = function () {
    this.command("layoutCircle", arguments);
    return this;
  };
  /**
   * Arrange nodes on a tree layout.
   *
   * @param root The id of a root node.
   * @param sorted Whether to sort sibling nodes.
   */
  GraphTracer.prototype.layoutTree = function (root, sorted) {
    this.command("layoutTree", arguments);
    return this;
  };
  /**
   * Arrange nodes randomly.
   */
  GraphTracer.prototype.layoutRandom = function () {
    this.command("layoutRandom", arguments);
    return this;
  };
  /**
   * Add a node.
   *
   * @param id The id of the node to add.
   * @param weight The weight of the node.
   * @param x The x position between `-160` and `+160`.
   * @param y The y position between `-160` and `+160`.
   * @param visitedCount The number of times the node has been visited.
   * @param selectedCount The number of times the node has been selected.
   */
  GraphTracer.prototype.addNode = function (
    id,
    weight,
    x,
    y,
    visitedCount,
    selectedCount
  ) {
    this.command("addNode", arguments);
  };
  /**
   * Update a node.
   *
   * @param id The id of the node to update.
   * @param weight The weight of the node.
   * @param x The x position between `-160` and `+160`.
   * @param y The y position between `-160` and `+160`.
   * @param visitedCount The number of times the node has been visited.
   * @param selectedCount The number of times the node has been selected.
   */
  GraphTracer.prototype.updateNode = function (
    id,
    weight,
    x,
    y,
    visitedCount,
    selectedCount
  ) {
    this.command("updateNode", arguments);
  };
  /**
   * Remove a node.
   *
   * @param id The id of the node to remove.
   */
  GraphTracer.prototype.removeNode = function (id) {
    this.command("removeNode", arguments);
  };
  /**
   * Add an edge.
   *
   * @param source The id of the node where the edge starts.
   * @param target The id of the node where the edge ends.
   * @param weight The weight of the edge.
   * @param visitedCount The number of times the edge has been visited.
   * @param selectedCount The number of times the edge has been selected.
   */
  GraphTracer.prototype.addEdge = function (
    source,
    target,
    weight,
    visitedCount,
    selectedCount
  ) {
    this.command("addEdge", arguments);
  };
  /**
   * Update an edge.
   *
   * @param source The id of the node where the edge starts.
   * @param target The id of the node where the edge ends.
   * @param weight The weight of the edge.
   * @param visitedCount The number of times the edge has been visited.
   * @param selectedCount The number of times the edge has been selected.
   */
  GraphTracer.prototype.updateEdge = function (
    source,
    target,
    weight,
    visitedCount,
    selectedCount
  ) {
    this.command("updateEdge", arguments);
  };
  /**
   * Remove an edge.
   *
   * @param source The id of the node where the edge starts.
   * @param target The id of the node where the edge ends.
   */
  GraphTracer.prototype.removeEdge = function (source, target) {
    this.command("removeEdge", arguments);
  };
  /**
   * Visit a node.
   *
   * @param target The id of the node to visit.
   * @param source The id of the node to visit from.
   * @param weight The weight of `target` to set to.
   */
  GraphTracer.prototype.visit = function (target, source, weight) {
    this.command("visit", arguments);
  };
  /**
   * Leave after visiting a node.
   *
   * @param target The id of the node to leave.
   * @param source The id of the node to leave to.
   * @param weight The weight of `target` to set to.
   */
  GraphTracer.prototype.leave = function (target, source, weight) {
    this.command("leave", arguments);
  };
  /**
   * Select a node.
   *
   * @param target The id of the node to select.
   * @param source The id of the node to select from.
   */
  GraphTracer.prototype.select = function (target, source) {
    this.command("select", arguments);
  };
  /**
   * Stop selecting a node.
   *
   * @param target The id of the node to stop selecting.
   * @param source The id of the node to stop selecting from.
   */
  GraphTracer.prototype.deselect = function (target, source) {
    this.command("deselect", arguments);
  };
  /**
   * Synchronize with a log tracer.
   *
   * @param logTracer The log tracer to synchronize with.
   */
  GraphTracer.prototype.log = function (logTracer) {
    this.command("log", arguments);
  };
  return GraphTracer;
})(Tracer);

var LinkedListTracer = /** @class */ (function (_super) {
  __extends(LinkedListTracer, _super);
  function LinkedListTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  /**
   * Set an adjacency matrix to visualize.
   *
   * @param ids The ids of the nodes to visualize.
   * @param bidirectional Whether the edges are bidirectional.
   */
  LinkedListTracer.prototype.set = function (ids, bidirectional) {
    this.command("set", arguments);
  };
  /**
   * Arrange nodes on a linked list layout.
   */
  LinkedListTracer.prototype.layoutLinkedList = function () {
    this.command("layoutLinkedList", arguments);
    return this;
  };
  /**
   * Add a node to the linked list.
   *
   * @param id The id of the node to add.
   * @param visitedCount The number of times the node has been visited.
   * @param selectedCount The number of times the node has been selected.
   */
  LinkedListTracer.prototype.addNode = function (
    id,
    visitedCount,
    selectedCount
  ) {
    this.command("addNode", arguments);
  };
  /**
   * Update a node in the linked list.
   *
   * @param id The id of the node to update.
   * @param visitedCount The number of times the node has been visited.
   * @param selectedCount The number of times the node has been selected.
   */
  LinkedListTracer.prototype.updateNode = function (
    id,
    visitedCount,
    selectedCount
  ) {
    this.command("updateNode", arguments);
  };
  /**
   * Remove a node from the linked list.
   *
   * @param id The id of the node to remove.
   */
  LinkedListTracer.prototype.removeNode = function (id) {
    this.command("removeNode", arguments);
  };
  /**
   * Add an edge to the linked list.
   *
   * @param source The id of the node where the edge starts.
   * @param target The id of the node where the edge ends.
   * @param visitedCount The number of times the edge has been visited.
   * @param selectedCount The number of times the edge has been selected.
   */
  LinkedListTracer.prototype.addEdge = function (
    source,
    target,
    visitedCount,
    selectedCount
  ) {
    this.command("addEdge", arguments);
  };
  /**
   * Update an edge in the linked list.
   *
   * @param source The id of the node where the edge starts.
   * @param target The id of the node where the edge ends.
   * @param visitedCount The number of times the edge has been visited.
   * @param selectedCount The number of times the edge has been selected.
   */
  LinkedListTracer.prototype.updateEdge = function (
    source,
    target,
    visitedCount,
    selectedCount
  ) {
    this.command("updateEdge", arguments);
  };
  /**
   * Remove an edge from the linked list.
   *
   * @param source The id of the node where the edge starts.
   * @param target The id of the node where the edge ends.
   */
  LinkedListTracer.prototype.removeEdge = function (source, target) {
    this.command("removeEdge", arguments);
  };
  /**
   * Visit a node in the linked list.
   *
   * @param target The id of the node to visit.
   * @param source The id of the node to visit from.
   */
  LinkedListTracer.prototype.visit = function (target, source) {
    this.command("visit", arguments);
  };
  /**
   * Leave a node after visiting it in the linked list.
   *
   * @param target The id of the node to leave.
   * @param source The id of the node to leave to.
   */
  LinkedListTracer.prototype.leave = function (target, source) {
    this.command("leave", arguments);
  };
  /**
   * Select a node in the linked list.
   *
   * @param target The id of the node to select.
   * @param source The id of the node to select from.
   */
  LinkedListTracer.prototype.select = function (target, source) {
    this.command("select", arguments);
  };
  /**
   * Deselect a node in the linked list.
   *
   * @param target The id of the node to deselect.
   * @param source The id of the node to select from.
   */
  LinkedListTracer.prototype.deselect = function (target, source) {
    this.command("deselect", arguments);
  };
  /**
   * Synchronize with a log tracer.
   *
   * @param logTracer The log tracer to synchronize with.
   */
  LinkedListTracer.prototype.log = function (logTracer) {
    this.command("log", arguments);
  };
  return LinkedListTracer;
})(Tracer);

var ScatterTracer = /** @class */ (function (_super) {
  __extends(ScatterTracer, _super);
  function ScatterTracer() {
    return (_super !== null && _super.apply(this, arguments)) || this;
  }
  return ScatterTracer;
})(Array2DTracer);

module.exports = {
  Array1DTracer,
  Array2DTracer,
  ChartTracer,
  Commander,
  GraphTracer,
  LinkedListTracer,
  HorizontalLayout,
  Layout,
  LogTracer,
  Randomize,
  ScatterTracer,
  Tracer,
  VerticalLayout,
};
