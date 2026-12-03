import json
import random
import string
from dataclasses import dataclass


MAX_COMMANDS = 1000000
MAX_OBJECTS = 100


@dataclass
class Command:
    key: str
    method: str
    args: list


class CustomEncoder(json.JSONEncoder):
    def default(self, obj):
        # 你可以根据需要自定义序列化方式
        if hasattr(obj, "key"):
            return obj.key
        return f"{obj.__class__.__name__}"


class Commander:
    key_randomizer = random.Random()
    key_length = 8
    object_count = 0
    commands = []

    def __init__(self, args):
        Commander.object_count += 1
        self.key = "".join(
            random.choices(
                string.ascii_lowercase + string.digits, k=Commander.key_length
            )
        )
        class_name = self.__class__.__name__
        self.command(class_name, args)

    def destroy(self):
        Commander.object_count -= 1
        self.command("destroy", [])

    def command(self, method, args):
        Commander._command(self.key, method, args)

    @staticmethod
    def init():
        Commander.object_count = 0
        Commander.commands = []

    @staticmethod
    def toJson():
        return json.dumps([command.__dict__ for command in Commander.commands], allow_nan=False)

    @staticmethod
    def _command(key, method, args):
        if not isinstance(args, (list, tuple)):
            args = [args]

        commands_data = json.dumps(args, cls=CustomEncoder)
        # JSON cannot represent IEEE non-finite numbers. Convert only serialized
        # numeric tokens, preserving user strings and the algorithm's own values.
        parsed_args = json.loads(commands_data, parse_constant=lambda value: {
            "Infinity": "∞", "-Infinity": "−∞", "NaN": "NaN",
        }[value])
        Commander.commands.append(Command(key, method, parsed_args))

        if len(Commander.commands) > MAX_COMMANDS:
            raise Exception("Too Many Commands")
        if Commander.object_count > MAX_OBJECTS:
            raise Exception("Too Many Objects")
