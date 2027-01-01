"""Recheck texts against the cited public-domain editions. Requires lxml.
Run with --download to populate an empty .cache, then without it offline.
The checksum gate deliberately stops when an upstream edition changes.
"""
from collections import Counter
from pathlib import Path
import json
import hashlib
import re
import sys
from urllib.request import urlopen
from lxml import html

cache = Path(".cache")
cache.mkdir(exist_ok=True)
rows = json.loads(Path("public/quotations.json").read_text("utf8"))
hashes = json.loads(Path("content/quotation-sources.json").read_text("utf8"))
assert len(rows) == len({v["id"] for v in rows}) == 1000
assert list(Counter(v["genre"] for v in rows).values()) == [50] * 20


def source(file, url):
    path = cache / file
    if not path.exists() and "--download" in sys.argv:
        with urlopen("https://www.gutenberg.org/" + url, timeout=60) as request:
            path.write_bytes(request.read())
    return path.read_text("utf8")


def clean(s):
    return " ".join(s.split())


names = {
    "benjamin disraeli (earl beaconsfield)": "benjamin disraeli",
    "mathew henry": "matthew henry",
    "francis, duc de la rochefoucauld": "françois de la rochefoucauld",
    "mary wollstonecraft shelley": "mary shelley",
    "françois duc de la rochefoucauld": "françois de la rochefoucauld",
    "lord byron 1788-1824": "lord byron",
}


def author(s):
    s = s.lower().strip(" .").removeprefix("(").removesuffix(".)")
    return names.get(s, s)


def anthology(raw):
    doc = html.fromstring(raw)
    for e in doc.xpath('//*[contains(@class,"fna") or @class="pg" or @class="fn"]'):
        e.drop_tree()
    excerpts = {}
    for e in doc.iter("h3", "div"):
        if e.tag == "h3":
            by = re.split(r"\s{2,}|[.]\s*[0-9]", e.text_content())[0]
        elif e.get("class") in ("stanza", "blockquot"):
            ps = e.xpath("./p")
            if ps and ps[-1].get("class") == "tr":
                excerpts[e.sourceline] = (author(by), clean(ps[-1].text_content()),
                                          clean(" ".join(p.text_content() for p in ps[:-1])))
    return excerpts


verified = 0
for book, digest in hashes.items():
    rights = source("rights" + book + ".html", "ebooks/" + book)
    assert "Public domain in the USA" in rights, book
    if book == "27889":
        raw = source("bartlett.html", "cache/epub/27889/pg27889-images.html")
        data = anthology(raw)
    else:
        file = "pg" + book + ".txt"
        raw = source(file, "cache/epub/" + book + "/" + file)
        by = author(re.search(r"(?m)^Author: (.+)", raw)[1])
    assert hashlib.sha256(raw.encode()).hexdigest() == digest, ("Edition changed", book)
    lines = raw.splitlines()
    for v in rows:
        if int(book) != int(re.search(r"/(?:ebooks|epub)/(\d+)", v["reference"])[1]):
            continue
        n = v["line"]
        if book == "27889":
            by, work, excerpt = data[n]
            assert work == v["source"].removeprefix("Maxims · "), (n, work)
            assert excerpt == clean(v["text"]), (n, excerpt)
            assert v["reference"].split("#")[1] in raw, n
        else:
            assert clean(v["text"]) in clean(" ".join(lines[n-1:n+16])), (book, n)
            if book == "9105":
                assert lines[n-1].startswith(v["source"].split(" · ")[1] + ".--"), n
            if book == "1041":
                assert v["source"] == "Sonnet " + lines[n-3].strip(), n
        assert by == v["author"].lower(), (n, by, v["author"])
        assert v["rights"] == "Public domain in the USA"
        verified += 1
assert verified == 1000
print(f"Matched {verified} texts, author headings and US rights notices across {len(hashes)} editions.")
