from .Commander import Commander


class Layout(Commander):
    def __init__(self, children):
        super().__init__([children])

    def add(self, child, index=None):
        if index is not None:
            self.command("add", [child, index])
        else:
            self.command("add", [child])

    def remove(self, child):
        self.command("remove", [child])

    def removeAll(self):
        self.command("removeAll", [])

    @staticmethod
    def setRoot(child):
        Commander._command(None, "setRoot", [child])
