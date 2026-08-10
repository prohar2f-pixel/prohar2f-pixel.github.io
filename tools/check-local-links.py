#!/usr/bin/env python3
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
REQUIRED = (
    "index.html",
    "aeo/index.html",
    "offer.html",
    "privacy.html",
    "confidentiality.html",
    "robots.txt",
    "sitemap.xml",
    "CNAME",
    "concepts/salon-01/index.html",
    "cases/website-redesign/index.html",
)
SKIP_DIRS = {".git", ".worktrees", "worktrees", "legacy"}


class ReferenceParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.references = []

    def handle_starttag(self, _tag, attrs):
        for name, value in attrs:
            if name in {"href", "src", "srcset"} and value:
                if name == "srcset":
                    self.references.extend(part.strip().split()[0] for part in value.split(","))
                else:
                    self.references.append(value)


def resolve_reference(html_file: Path, reference: str) -> Path | None:
    parts = urlsplit(reference)
    if parts.scheme or parts.netloc or reference.startswith(("#", "mailto:", "tel:", "data:", "javascript:")):
        return None
    clean_path = unquote(parts.path)
    if not clean_path:
        return None
    target = ROOT / clean_path.lstrip("/") if clean_path.startswith("/") else html_file.parent / clean_path
    if clean_path.endswith("/"):
        target = target / "index.html"
    return target.resolve()


def audit() -> list[str]:
    missing = [f"required: {item}" for item in REQUIRED if not (ROOT / item).exists()]
    for html_file in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in html_file.relative_to(ROOT).parts):
            continue
        parser = ReferenceParser()
        parser.feed(html_file.read_text(encoding="utf-8", errors="replace"))
        for reference in parser.references:
            target = resolve_reference(html_file, reference)
            if target and not target.exists():
                missing.append(f"{html_file.relative_to(ROOT)} -> {reference}")
    return sorted(set(missing))


if __name__ == "__main__":
    failures = audit()
    if failures:
        for failure in failures:
            print(f"MISSING: {failure}")
        raise SystemExit(1)
    print("Local link audit passed.")
