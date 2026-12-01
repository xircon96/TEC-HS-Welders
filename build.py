"""Build public/index.html from src/ (template + question bank + app). Run: python3 build.py"""
from pathlib import Path
root = Path(__file__).parent
t = (root / "src/template.html").read_text()
strip = lambda t: "\n".join(l for l in t.splitlines() if not l.startswith("if (typeof module"))
bank = strip((root / "src/bank301.js").read_text()) + "\n" + strip((root / "src/bank302.js").read_text())
app = (root / "src/app.js").read_text()
out = t.replace("/*BANK*/", bank).replace("/*APP*/", app)
(root / "public").mkdir(exist_ok=True)
(root / "public/index.html").write_text(out)
assert not any(c in out for c in "–—"), "dash characters found"
print("public/index.html built:", len(out.encode()), "bytes")
