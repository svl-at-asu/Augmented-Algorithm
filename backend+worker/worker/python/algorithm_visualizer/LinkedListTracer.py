from .GraphTracer import GraphTracer


class LinkedListTracer(GraphTracer):
    def __init__(self, title=None):
        super().__init__(title)

    def set(self, ids, bidirectional):
        self.command("set", [ids, bidirectional])

    def layoutLinkedList(self):
        self.command("layoutLinkedList", [])
        return self

    def addNode(self, id, visited_count=None, selected_count=None):
        super().addNode(id, None, None, None, visited_count, selected_count)

    def updateNode(self, id, visited_count=None, selected_count=None):
        super().updateNode(id, None, None, None, visited_count, selected_count)

    def removeNode(self, id):
        super().removeNode(id)

    def addEdge(self, source, target, visited_count=None, selected_count=None):
        super().addEdge(source, target, None, visited_count, selected_count)

    def updateEdge(self, source, target, visited_count=None, selected_count=None):
        super().updateEdge(source, target, None, visited_count, selected_count)

    def removeEdge(self, source, target):
        super().removeEdge(source, target)

    def visit(self, target, source=None):
        super().visit(target, source, None)

    def leave(self, target, source=None):
        super().leave(target, source, None)

    def select(self, target, source=None):
        super().select(target, source)

    def deselect(self, target, source=None):
        super().deselect(target, source)

    def log(self, log_tracer):
        super().log(log_tracer)
