#!/usr/bin/env python3
"""Check that every place that shows the version agrees with APP_VERSION in Code.gs.

Prints the version; with GITHUB_OUTPUT set, also writes `version=X.Y` to it.
Run from the repository root.
"""
import os, re, sys

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

code = read('apps-script/Code.gs')
m = re.search(r"const APP_VERSION = '(\d+\.\d)';", code)
if not m:
    sys.exit("::error file=apps-script/Code.gs::const APP_VERSION = 'X.Y'; not found.")
v = m.group(1)

checks = [
    ('apps-script/Code.gs', rf'Booking System  ·  v{re.escape(v)}\b', f'header comment “v{v}”'),
    ('CHANGELOG.md', None, f'top entry “## v{v} — …”'),
    ('README.md', rf'^# Coffee with IT · v{re.escape(v)}\s*$', f'title “# Coffee with IT · v{v}”'),
    ('index.html', rf'<span class="en">v{re.escape(v)}</span></p>', f'footer “v{v}”'),
    ('apps-script/Admin.html', rf'>v{re.escape(v)}<', f'badge “v{v}”'),
]
for page in ('Index', 'My', 'Rate'):
    checks.append((f'apps-script/{page}.html', rf"version: '{re.escape(v)}'", f"demo data version: '{v}'"))

errors = []
for path, pat, what in checks:
    text = read(path)
    if path == 'CHANGELOG.md':
        top = re.search(r'^## v(\d+\.\d)\b', text, re.M)
        if not top or top.group(1) != v:
            errors.append(f'::error file={path}::{what} expected; found “## v{top.group(1) if top else "?"}”.')
    elif not re.search(pat, text, re.M):
        errors.append(f'::error file={path}::{what} expected (APP_VERSION is {v}).')

if errors:
    print('\n'.join(errors))
    sys.exit(f'Version {v} is not applied everywhere — bump every place listed above.')

print(v)
out = os.environ.get('GITHUB_OUTPUT')
if out:
    with open(out, 'a') as f:
        f.write(f'version={v}\n')
