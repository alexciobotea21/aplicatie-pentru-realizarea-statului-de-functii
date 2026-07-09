#!/usr/bin/env sh
set -eu

APP_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
JAR="$APP_DIR/StatFunctii.jar"

if [ ! -f "$JAR" ]; then
  echo "Nu am gasit StatFunctii.jar langa acest script."
  exit 1
fi

if ! command -v java >/dev/null 2>&1; then
  echo "Java nu este instalat sau nu este in PATH. Instaleaza Java 21 sau mai nou."
  exit 1
fi

echo "Pornesc StatFunctii..."
echo "Daca browserul nu se deschide automat, intra pe http://localhost:8080"

exec java -Dfile.encoding=UTF-8 -jar "$JAR" \
  --spring.profiles.active=standalone \
  --app.standalone.open-browser=true
