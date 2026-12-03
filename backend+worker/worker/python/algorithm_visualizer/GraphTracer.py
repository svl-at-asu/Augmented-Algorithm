from .Tracer import Tracer
import math


class GraphTracer(Tracer):
    def __init__(self, title=None):
        super().__init__(title)

    def set(self, array2d, ids=None):
        if ids is None:
            self.command("set", [array2d])
        else:
            self.command("set", [array2d, ids])

    def directed(self, is_directed=None):
        if is_directed is not None:
            self.command("directed", [is_directed])
        else:
            self.command("directed", [])
        return self

    def weighted(self, is_weighted=None):
        if is_weighted is not None:
            self.command("weighted", [is_weighted])
        else:
            self.command("weighted", [])
        return self

    def layoutCircle(self):
        self.command("layoutCircle", [])
        return self

    def layoutTree(self, root=None, sorted=None):
        if root is not None and sorted is not None:
            self.command("layoutTree", [root, sorted])
        elif root is not None:
            self.command("layoutTree", [root])
        else:
            self.command("layoutTree", [])
        return self

    def layoutRandom(self):
        self.command("layoutRandom", [])
        return self

    def addNode(
        self, id, weight=None, x=None, y=None, visited_count=None, selected_count=None
    ):
        args = [id]
        if weight is not None:
            args.append(GraphTracer._convert_inf_to_int(weight))
        if x is not None:
            args.append(x)
        if y is not None:
            args.append(y)
        if visited_count is not None:
            args.append(visited_count)
        if selected_count is not None:
            args.append(selected_count)
        self.command("addNode", args)

    def updateNode(
        self, id, weight=None, x=None, y=None, visited_count=None, selected_count=None
    ):
        args = [id]
        if weight is not None:
            args.append(GraphTracer._convert_inf_to_int(weight))
        if x is not None:
            args.append(x)
        if y is not None:
            args.append(y)
        if visited_count is not None:
            args.append(visited_count)
        if selected_count is not None:
            args.append(selected_count)
        self.command("updateNode", args)

    def removeNode(self, id):
        self.command("removeNode", [id])

    def addEdge(
        self, source, target, weight=None, visited_count=None, selected_count=None
    ):
        args = [source, target]
        if weight is not None:
            args.append(GraphTracer._convert_inf_to_int(weight))
        if visited_count is not None:
            args.append(visited_count)
        if selected_count is not None:
            args.append(selected_count)
        self.command("addEdge", args)

    def updateEdge(
        self, source, target, weight=None, visited_count=None, selected_count=None
    ):
        args = [source, target]
        if weight is not None:
            args.append(GraphTracer._convert_inf_to_int(weight))
        if visited_count is not None:
            args.append(visited_count)
        if selected_count is not None:
            args.append(selected_count)
        self.command("updateEdge", args)

    def removeEdge(self, source, target):
        self.command("removeEdge", [source, target])

    def visit(self, target, source=None, weight=None):
        args = [target]
        if source is not None:
            args.append(source)
        if weight is not None:
            args.append(GraphTracer._convert_inf_to_int(weight))
        self.command("visit", args)

    def leave(self, target, source=None, weight=None):
        args = [target]
        if source is not None:
            args.append(source)
        if weight is not None:
            args.append(GraphTracer._convert_inf_to_int(weight))
        self.command("leave", args)

    def select(self, target, source=None):
        args = [target]
        if source is not None:
            args.append(source)
        self.command("select", args)

    def deselect(self, target, source=None):
        args = [target]
        if source is not None:
            args.append(source)
        self.command("deselect", args)

    def log(self, log_tracer):
        self.command("log", [log_tracer])

    @staticmethod
    def _convert_inf_to_int(value):
        if math.isinf(value):
            if value > 0:
                return 0x7FFFFFFF  # +inf → 2147483647
            else:
                return -0x80000000  # -inf → -2147483648
        return value
