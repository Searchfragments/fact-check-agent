"""Check a document, an AI answer or a claim against every AI and source.

    pip install searchfragments
    python python/check.py examples/sample.md
    python python/check.py --text "Marie Curie won two Nobel Prizes."

Free, no API key.
"""

import sys

from searchfragments import SearchFragments

LABEL = {
    "supported": "Found", "ORIGIN_OF_TRUTH": "Found", "REGISTRY_RECORD": "Found",
    "partially_supported": "Leads", "PARTIAL_ORIGIN": "Leads",
    "unsupported": "Contradicted",
    "insufficient_evidence": "Not reachable", "NOT_REACHABLE": "Not reachable",
}
PAGE = 25  # scan_document checks at most 25 points per call


def check_document(text: str):
    sf = SearchFragments()
    offset, points = 0, []
    while True:
        r = sf.scan_document(document=text, offset=offset)
        elements = r.get("elements") or []
        points.extend(elements)
        if offset + PAGE >= (r.get("counts") or {}).get("extracted", 0) or not elements:
            return points
        offset += PAGE


def main() -> None:
    args = sys.argv[1:]
    if args[:1] == ["--text"] and len(args) > 1:
        text = args[1]
    elif args:
        text = sys.stdin.read() if args[0] == "-" else open(args[0], encoding="utf-8").read()
    else:
        sys.exit('Usage: python check.py <file | ->   or   python check.py --text "a claim"')
    print("Checking against every AI and source...", file=sys.stderr)
    for e in check_document(text):
        label = LABEL.get(e.get("verdict"), "Not reachable") if e.get("status") == "checked" else "Not checked"
        print(f"\n{label}  {e.get('text')}")
        for s in [s for s in (e.get("evidence") or []) if s.get("url")][:3]:
            print(f"    {(s.get('title') or '')[:80]}  {s['url']}")


if __name__ == "__main__":
    main()
