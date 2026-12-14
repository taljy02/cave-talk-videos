#!/bin/bash
# Download free Quaternius packs through itch.io's "No thanks, just take me to the downloads" flow, slowly.
SC=${SCRATCH:?set SCRATCH to your scratchpad}; mkdir -p $SC/q; AB="$SC/ab/node_modules/.bin/agent-browser"; export AGENT_BROWSER_EXECUTABLE_PATH=/opt/pw-browsers/chromium; S=$(cat $SC/ab_session)
X="agent-proxy\|connect_rejected\|If a host\|Use the Read"
for pack in "$@"; do
  itch=$(curl -s https://quaternius.com/packs/$pack.html | grep -o 'https://quaternius.itch.io/[a-z0-9-]*' | head -1)
  [ -z "$itch" ] && { echo "$pack: no itch link"; continue; }
  $AB --session $S open "$itch/purchase" >/dev/null 2>&1; $AB --session $S wait 3000 >/dev/null 2>&1
  ref=$($AB --session $S snapshot -i 2>&1 | grep -v "$X" | grep -o 'No thanks[^[]*\[ref=e[0-9]*' | grep -o 'e[0-9]*$')
  [ -z "$ref" ] && { echo "$pack: no free link"; sleep 25; continue; }
  $AB --session $S click @$ref >/dev/null 2>&1; $AB --session $S wait 3000 >/dev/null 2>&1
  dref=$($AB --session $S snapshot -i 2>&1 | grep -v "$X" | grep 'link "Download" \[ref' | head -1 | grep -o 'e[0-9]*\]' | tr -d ']')
  [ -z "$dref" ] && { echo "$pack: no download button"; sleep 25; continue; }
  timeout 900 $AB --session $S download @$dref $SC/q/$pack.zip 2>&1 | grep -v "$X" | grep -i "saved\|error" | head -1
  ls -la $SC/q/$pack.zip 2>/dev/null | awk -v p=$pack '{print p, $5}'
  sleep 25
done
echo ALLDONE
