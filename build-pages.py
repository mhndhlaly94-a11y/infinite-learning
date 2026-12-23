"""Regenerate the static page entry points from app.html."""
from pathlib import Path

root = Path(__file__).resolve().parent
source = (root / "app.html").read_bytes()
for name in (
    "index.html", "infinite_learning_sidebar.html", "home.html",
    "library.html", "mai.html", "about.html", "settings.html", "book.html",
):
    (root / name).write_bytes(source)
