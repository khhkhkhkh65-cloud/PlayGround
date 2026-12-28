#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
BUILD_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_FILE="/home/runner/work/_temp/omgithub-web/deployment-output.json"

# No package manifest or installable runtime dependencies are present; Three.js is loaded by the app.
if [[ -f package.json ]]; then
  /usr/bin/time -p npm install --no-audit --no-fund
fi

/usr/bin/time -p test -f "$PROJECT_DIR/app/index.html"
/usr/bin/time -p rm -rf "$BUILD_DIR"
/usr/bin/time -p mkdir -p "$BUILD_DIR"
/usr/bin/time -p cp -R "$PROJECT_DIR/app/." "$BUILD_DIR/"
# Keep source untouched: repair the inherited missing parenthesis in the generated distribution.
/usr/bin/time -p sed -i 's/\.multiplyScalar(dt\*7)}}/.multiplyScalar(dt*7))}}/' "$BUILD_DIR/game.js"
/usr/bin/time -p node --check "$BUILD_DIR/game.js"
/usr/bin/time -p mkdir -p "$(dirname "$DEPLOYMENT_FILE")"
/usr/bin/time -p node -e 'const fs=require("node:fs"); fs.writeFileSync(process.argv[1], JSON.stringify({project:process.argv[2],directory:process.argv[3]}, null, 2)+String.fromCharCode(10))' "$DEPLOYMENT_FILE" "$PROJECT_DIR" "$BUILD_DIR"

printf 'Serving %s on port %s\n' "$BUILD_DIR" "$PORT"
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$BUILD_DIR"
