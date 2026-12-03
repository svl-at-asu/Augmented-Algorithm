import random
import string
from typing import Any


# arguments must be a dict aligning with the JS version
class Randomize:
    @staticmethod
    def Integer(
        options={},
    ) -> int:
        min = options.get("min", 1)
        max = options.get("max", 9)

        return random.randint(min, max)

    @staticmethod
    def Double(
        options={},
    ) -> float:
        min = options.get("min", 0)
        max = options.get("max", 1)

        return random.uniform(min, max)

    @staticmethod
    def String(
        options={},
    ) -> str:
        length = options.get("length", 16)
        letters = options.get("letters", string.ascii_lowercase)

        text = ""
        for _ in range(length):
            text += letters[
                Randomize.Integer(options={"min": 0, "max": len(letters) - 1})
            ]
        return text

    @staticmethod
    def Array2D(
        options={},
    ) -> list[list[Any]]:
        n = options.get("N", 10)
        m = options.get("M", 10)
        value = options.get("value", Randomize.Integer)
        sorted = options.get("sorted", False)
        unique = options.get("unique", False)

        d = []
        for i in range(n):
            d.append([])
            if unique:
                # 一意な値を生成するためのセット
                used_values = set()
                max_attempts = 100  # 無限ループ防止のための最大試行回数

                for j in range(m):
                    attempts = 0
                    # 一意な値が見つかるまで繰り返し（最大試行回数制限付き）
                    while attempts < max_attempts:
                        new_value = value({})
                        if new_value not in used_values:
                            used_values.add(new_value)
                            d[i].append(new_value)
                            break
                        attempts += 1

                    # 最大試行回数に達した場合、重複を許可
                    if attempts >= max_attempts:
                        d[i].append(value({}))
            else:
                for j in range(m):
                    d[i].append(value({}))
            if sorted:
                d[i].sort()

        return d

    @staticmethod
    def Array1D(
        options={},
    ) -> list[Any]:
        n = options.get("N", 10)
        value = options.get("value", Randomize.Integer)
        sorted = options.get("sorted", False)
        unique = options.get("unique", False)

        return Randomize.Array2D(
            {"N": 1, "M": n, "value": value, "sorted": sorted, "unique": unique}
        )[0]

    @staticmethod
    def Graph(
        options={},
    ) -> list[list[Any]]:
        n = options.get("N", 10)
        ratio = options.get("ratio", 0.3)
        value = options.get("value", Randomize.Integer)
        directed = options.get("directed", True)
        weighted = options.get("weighted", False)

        g = [[None for _ in range(n)] for _ in range(n)]

        for i in range(n):
            for j in range(n):
                if i == j:
                    g[i][j] = 0
                elif directed or i < j:
                    g[i][j] = (
                        value({"min": i, "max": j})
                        if random.random() < ratio and weighted
                        else 1 if random.random() < ratio else 0
                    )
                else:
                    g[i][j] = g[j][i]

        return g
