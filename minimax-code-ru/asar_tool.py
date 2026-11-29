#!/usr/bin/env python3
# Минимальный читатель/распаковщик .asar (Electron archive), stdlib only.
# Использование:
#   python asar_tool.py list  <file.asar> [prefix]
#   python asar_tool.py extract <file.asar> <prefix> <outdir>

import json
import os
import struct
import sys


def read_header(f):
    f.read(4)  # 4 — размер поля размера заголовка
    header_size = struct.unpack("<I", f.read(4))[0]
    f.read(4)  # размер payload заголовка
    json_size = struct.unpack("<I", f.read(4))[0]
    tree = json.loads(f.read(json_size))
    return tree, 8 + header_size


def walk(tree, prefix=""):
    for name, node in tree.get("files", {}).items():
        path = f"{prefix}/{name}" if prefix else name
        if "files" in node:
            yield from walk(node, path)
        else:
            yield path, node


def main():
    cmd, asar_path = sys.argv[1], sys.argv[2]
    with open(asar_path, "rb") as f:
        tree, data_start = read_header(f)
        entries = list(walk(tree))
        if cmd == "list":
            prefix = sys.argv[3] if len(sys.argv) > 3 else ""
            for path, node in entries:
                if path.startswith(prefix):
                    print(f"{node.get('size', 0):>10}  {path}")
        elif cmd == "extract":
            prefix, outdir = sys.argv[3], sys.argv[4]
            for path, node in entries:
                if not path.startswith(prefix):
                    continue
                if node.get("unpacked"):
                    continue
                rel = path[len(prefix):].lstrip("/") if prefix else path
                dest = os.path.join(outdir, rel)
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                f.seek(data_start + int(node["offset"]))
                with open(dest, "wb") as out:
                    remaining = node["size"]
                    while remaining:
                        chunk = f.read(min(remaining, 1 << 20))
                        out.write(chunk)
                        remaining -= len(chunk)
            print(f"Извлечено в {outdir}")


if __name__ == "__main__":
    main()
