"""Regenerate the embedded QR code for a deployment URL."""
import json
import re
import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

import qrcode

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 scripts/set-join-url.py https://your-worker.example/")
url = urlsplit(sys.argv[1])
if url.scheme not in ("http", "https") or not url.netloc:
    raise SystemExit("Expected an absolute HTTP(S) URL")
query = [(k, v) for k, v in parse_qsl(url.query) if k != "join"] + [("join", "1")]
target = urlunsplit((url.scheme, url.netloc, url.path or "/", urlencode(query), ""))
code = qrcode.QRCode(border=4, error_correction=qrcode.constants.ERROR_CORRECT_M)
code.add_data(target)
code.make(fit=True)
matrix = code.get_matrix()
size = len(matrix)
path = "".join(f"M{x} {y}h1v1h-1z" for y, row in enumerate(matrix) for x, dark in enumerate(row) if dark)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}"><rect width="100%" height="100%" fill="white"/><path fill="#101321" d="{path}"/></svg>'
source = Path(__file__).resolve().parent / "index.js"
text = source.read_text(encoding="utf-8")
match = re.search(r"const QR=", text)
if not match:
    raise SystemExit("Embedded QR code not found")
_, end = json.JSONDecoder().raw_decode(text[match.end():])
text = text[:match.end()] + json.dumps(svg, ensure_ascii=False) + text[match.end() + end:]
source.write_text(text, encoding="utf-8")
print("Updated QR code for", target)
