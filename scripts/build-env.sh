#!/usr/bin/env bash
# Sets the build variables for the website and the apps (written to $GITHUB_ENV in GitHub Actions):
#   VITE_MP_URL   the online server: the MP_URL repository variable if set, otherwise the
#                 workers.dev address of the Cloudflare account in the repository secrets
#   VITE_SITE_URL the website's address, used for invite links in the apps
set -u
out=${GITHUB_ENV:-/dev/stdout}
mp=${MP_URL:-}
if [ -z "$mp" ] && [ -n "${CLOUDFLARE_API_TOKEN:-}" ] && [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  sub=$(curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
    "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/subdomain" | jq -r '.result.subdomain // empty') || sub=
  [ -n "$sub" ] && mp="wss://island-battle-server.$sub.workers.dev"
fi
[ -z "$mp" ] && echo "::warning::No online server configured: online play is off in this build (see README, Online play)"
site=${SITE_URL:-}
if [ -z "$site" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  owner=${GITHUB_REPOSITORY%%/*}; name=${GITHUB_REPOSITORY#*/}
  site="https://${owner,,}.github.io/$name/"
fi
echo "VITE_MP_URL=$mp" >> "$out"
echo "VITE_SITE_URL=$site" >> "$out"
