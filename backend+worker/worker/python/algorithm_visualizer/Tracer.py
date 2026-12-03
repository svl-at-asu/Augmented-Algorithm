from .Commander import Commander


class Tracer(Commander):
    def __init__(self, title=None):
        if title:
            super().__init__([title])
        else:
            super().__init__([])

    def set(self):
        self.command("set", [])

    def reset(self):
        self.command("reset", [])

    @staticmethod
    def delay(line_number=None):
        if line_number is None:
            Commander._command(None, "delay", [])
        else:
            Commander._command(None, "delay", [line_number])
