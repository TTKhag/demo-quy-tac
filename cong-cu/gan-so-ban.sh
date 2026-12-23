#!/usr/bin/env bash
# Adds ?v=<release> to every local module and stylesheet address, so a new release is never mixed with
# files the browser still keeps from the old one. Run by .github/workflows/pages.yml on the copy that is
# published; do not run it on your own copy of the code.
#   bash cong-cu/gan-so-ban.sh <release> <folder>
set -euo pipefail
ban="$1"; thu_muc="$2"
[[ "$ban" =~ ^[0-9a-zA-Z]+$ ]] || { echo "Số bản không hợp lệ: $ban"; exit 1; }
find "$thu_muc/js" -name '*.js' -print0 | xargs -0 sed -i -E \
  -e "s#(from |import )'(\.{1,2}/[^']+\.js)'#\1'\2?v=$ban'#g" \
  -e "s#import\('(\.{1,2}/[^']+\.js)'\)#import('\1?v=$ban')#g"
sed -i -E "s#\?v=[0-9a-zA-Z]+#?v=$ban#g" "$thu_muc/index.html"
# Nothing may be left without a release number.
if grep -rnE "(from |import |import\()'\.{1,2}/[^'?]+\.js'" "$thu_muc/js"; then echo 'Còn tệp chưa gắn số bản'; exit 1; fi
echo "Đã gắn bản $ban vào $(grep -rlE "\?v=$ban" "$thu_muc/js" "$thu_muc/index.html" | wc -l) tệp."
