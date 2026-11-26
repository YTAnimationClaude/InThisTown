#!/usr/bin/env bash
# Toolchain for a fresh machine (each Idea Board worker is one; ideas/AUTOMATION.md, "Setting up the session").
#
#   tools/setup.sh           node packages (three, playwright, @fontsource/nunito) and a headless Chromium that fits them
#   tools/setup.sh voice     the same, plus the Python packages make_voice.py and make_audio.py need
#
# Playwright only runs with the browser build made for its own version. The cloud machines ship builds in
# $PLAYWRIGHT_BROWSERS_PATH (/opt/pw-browsers), and the browser download (`playwright install`) can be blocked there.
# So: if the build for the installed playwright is already there, nothing is downloaded; if not, the playwright
# version whose build is there is installed instead (without changing package.json); only if none fits is the
# browser downloaded.
set -euo pipefail
cd "$(dirname "$0")/.."
npm install --no-audit --no-fund --no-package-lock
pw="${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"

needs() {  # browser folders the playwright in $1 (a node_modules folder) needs: chromium-NNNN chromium_headless_shell-NNNN
  node -e 'const fs = require("fs"), path = require("path");
    const pwDir = fs.realpathSync(path.join(process.argv[1], "playwright"));   // a global install may be a symlink
    const core = path.dirname(require.resolve("playwright-core/package.json", { paths: [pwDir] }));
    const b = JSON.parse(fs.readFileSync(path.join(core, "browsers.json"))).browsers;
    for (const n of ["chromium", "chromium-headless-shell"]) { const x = b.find(y => y.name === n); if (x) console.log(n.replace(/-/g, "_") + "-" + x.revision); }' "$1"
}
fits() {  # true only if every needed browser folder is there (and the list could be read at all)
  local list d; list="$(needs "$1" 2>/dev/null)" || return 1; [ -n "$list" ] || return 1
  for d in $list; do [ -d "$pw/$d" ] || return 1; done
}
version() { node -e 'console.log(JSON.parse(require("fs").readFileSync(require("fs").realpathSync(process.argv[1] + "/playwright") + "/package.json")).version)' "$1"; }

if fits node_modules; then
  echo "playwright $(version node_modules): browser already installed in $pw"
else
  echo "playwright $(version node_modules) needs $(needs node_modules | tr '\n' ' ')- not all in $pw"
  g="$(npm root -g 2>/dev/null || true)"
  if [ -f "$g/playwright/package.json" ] && fits "$g"; then
    v="$(version "$g")"
    echo "installing playwright $v instead, whose browser is installed"
    npm install --no-save --no-package-lock --no-audit --no-fund "playwright@$v"
  fi
  fits node_modules || npx playwright install chromium
fi
node -e 'require("playwright").chromium.launch().then(b => b.close()).then(() => console.log("headless chromium starts"))'

if [ "${1:-}" = voice ]; then
  pip install -q numpy soundfile librosa faster-whisper
  # make_voice.py sets HF_HUB_DISABLE_XET=1 itself before it loads the whisper model; anything else that loads it needs the same
  echo 'faster-whisper: load the model with HF_HUB_DISABLE_XET=1 (the Xet download host is blocked in the cloud sessions)'
fi
echo "setup ok"
