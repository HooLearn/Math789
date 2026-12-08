#!/bin/sh
# اجرا توسط GitHub Action بعد از هر push:  sh tools/ci-bump.sh <before> <sha> <branch>
# CACHE_VERSION را در sw.js یکی بالا می‌برد و commit می‌کند تا گوشی‌ها نسخهٔ جدید را بگیرند.
set -e
BEFORE="$1"; SHA="$2"; BRANCH="$3"
# اگر خودت در همین push نسخه را دستی عوض کرده‌ای، دوباره بالا نمی‌بریم
if [ -n "$BEFORE" ] && ! echo "$BEFORE" | grep -Eq '^0+$' && git cat-file -e "$BEFORE^{commit}" 2>/dev/null; then
  if git diff "$BEFORE" "$SHA" -U0 -- sw.js | grep -q '^+.*CACHE_VERSION *='; then
    echo "CACHE_VERSION در همین push عوض شده؛ کاری نمی‌کنیم."; exit 0
  fi
fi
node tools/bump-version.mjs
if git diff --quiet -- sw.js; then echo "تغییری در sw.js نبود."; exit 0; fi
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add sw.js
git commit -m "chore: bump CACHE_VERSION"
git push origin "HEAD:$BRANCH" || { git fetch origin "$BRANCH" && git rebase "origin/$BRANCH" && git push origin "HEAD:$BRANCH"; }
