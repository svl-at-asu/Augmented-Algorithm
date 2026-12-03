from .Array1DTracer import Array1DTracer


class ChartTracer(Array1DTracer):
    def __init__(self, title=None):
        super().__init__(title)
