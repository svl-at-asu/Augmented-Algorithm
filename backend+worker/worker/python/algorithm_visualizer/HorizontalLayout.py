from .Layout import Layout
from typing import List


class HorizontalLayout(Layout):
    def __init__(self, children: List):
        super().__init__(children)
