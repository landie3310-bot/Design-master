"""Optional independent comparison against a trusted older checkout."""
import json
from pathlib import Path
import statistics
import subprocess
import sys

import tiktoken

root = Path(__file__).resolve().parents[1]
old = Path(sys.argv[1]).resolve()
encoding = tiktoken.get_encoding("o200k_base")


def count(text):
    return len(encoding.encode_ordinary(text))


def outputs(folder, briefs):
    script = """
import fs from 'node:fs';
import { plan } from './scripts/planner.mjs';
const focus = process.argv[1] === 'new' ? (await import('./scripts/context.mjs')).focus : null;
const briefs = JSON.parse(fs.readFileSync(0,'utf8'));
console.log(JSON.stringify(briefs.map(b=>[plan(b), focus ? focus(b) : JSON.stringify(plan(b),null,2)])));
"""
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", script, "new" if (folder / "scripts/context.mjs").is_file() else "old"],
        input=json.dumps(briefs).encode(), cwd=folder))


cases = json.loads((old / "tests/routes.json").read_text(encoding="utf-8"))
briefs = [text for _, en, ru in cases for text in (en, ru)]
print("Briefs:", len(briefs))
plans = []
for folder in (old, root):
    head = count((folder / "SKILL.md").read_text(encoding="utf-8"))
    results = outputs(folder, briefs)
    responses = statistics.mean(count(text) for _, text in results)
    print(folder, "core", head, "response", round(responses), "total", round(head + responses))
    plans.append([{k: v for k, v in p.items() if k != "version"} for p, _ in results])
changes = [b for b, a, c in zip(briefs, *plans) if a != c]
print("Changed plans:", changes)
sys.exit(bool(changes))
