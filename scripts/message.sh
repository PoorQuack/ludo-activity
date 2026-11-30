#!/usr/bin/env bash
# Sends players a personal inbox message from the Ludo team, optionally with coins (live if they're
# online). Run it on the VM:
#
#   COINS=1000 bash scripts/message.sh "Thank you!" "Thanks for playing." <user id> [<user id> ...]
set -euo pipefail
cd "$(dirname "$0")/.."
PORT=$(grep -E '^PORT=' .env 2>/dev/null | tail -n1 | cut -d= -f2- | tr -d '[:space:]' || true)
PORT="${PORT:-3001}"
if [ $# -lt 3 ]; then sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//'; exit 1; fi
title="$1"; body="$2"; shift 2
ids=$(printf '"%s",' "$@"); ids="[${ids%,}]"
python3 -c 'import json,sys; print(json.dumps({"userIds": json.loads(sys.argv[1]), "title": sys.argv[2], "body": sys.argv[3], "coins": int(sys.argv[4])}))' "$ids" "$title" "$body" "${COINS:-0}" |
  curl -fsS -X POST "http://localhost:${PORT}/api/admin/message" -H 'Content-Type: application/json' --data-binary @-
echo
