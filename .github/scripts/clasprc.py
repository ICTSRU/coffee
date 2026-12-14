#!/usr/bin/env python3
"""Write ~/.clasprc.json for clasp 2.4.x from the CLASPRC_JSON secret.

Accepts both formats produced by `clasp login`:
  * clasp 2.x : {"token": {...}, "oauth2ClientSettings": {...}}
  * clasp 3.x : {"tokens": {"default": {"client_id", "client_secret", "refresh_token", ...}}}
Never prints the secret; prints only which format was found.
"""
import json, os, sys

raw = os.environ.get('CLASPRC_JSON', '').strip()
if not raw:
    sys.exit('::error::Secret CLASPRC_JSON is empty or missing.')
try:
    data = json.loads(raw)
except json.JSONDecodeError as e:
    sys.exit(f'::error::Secret CLASPRC_JSON is not valid JSON (line {e.lineno}, column {e.colno}). Paste the whole ~/.clasprc.json file.')

if isinstance(data.get('token'), dict) and data['token'].get('refresh_token'):
    out, fmt = data, 'clasp 2.x'
elif isinstance(data.get('tokens'), dict) and data['tokens']:
    t = data['tokens'].get('default') or next(iter(data['tokens'].values()))
    if not t.get('refresh_token') or not t.get('client_id'):
        sys.exit('::error::CLASPRC_JSON (clasp 3.x format) has no refresh_token / client_id.')
    out = {
        'token': {
            'access_token': t.get('access_token', ''),
            'refresh_token': t['refresh_token'],
            'scope': t.get('scope', ''),
            'token_type': t.get('token_type', 'Bearer'),
            'id_token': t.get('id_token', ''),
            'expiry_date': 1,  # force a refresh on first use
        },
        'oauth2ClientSettings': {
            'clientId': t['client_id'],
            'clientSecret': t.get('client_secret', ''),
            'redirectUri': 'http://localhost',
        },
        'isLocalCreds': False,
    }
    fmt = 'clasp 3.x (converted)'
else:
    sys.exit('::error::CLASPRC_JSON does not look like a ~/.clasprc.json file (no "token" or "tokens" key).')

path = os.path.expanduser(os.environ.get('CLASPRC_PATH', '~/.clasprc.json'))
fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, 'w') as f:
    json.dump(out, f)
print(f'clasp credentials written ({fmt}).')
