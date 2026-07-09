#!/usr/bin/env sh
set -eu

show_help() {
  cat <<'EOF'
Usage: scripts/package-macos.sh [options]

Options:
  --rebuild            Rebuild frontendul si backendul inainte de packaging.
  --skip-npm-install   Nu ruleaza npm install cand se foloseste --rebuild.
  --skip-tests         Sare testele Maven cand se foloseste --rebuild.
  --jar PATH           Foloseste un JAR existent in loc de backend/target.
  --dmg                Genereaza si DMG dupa app bundle.
  -h, --help           Afiseaza acest mesaj.
EOF
}

PROJECT_ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
FRONTEND_DIR="$PROJECT_ROOT/frontend/stat-frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"
BACKEND_STATIC="$BACKEND_DIR/src/main/resources/static"
WRAPPER_SOURCE="$PROJECT_ROOT/desktop/macos/StatFunctiiMacApp.swift"
DIST_DIR="$PROJECT_ROOT/dist-executable"
BUILD_DIR="$DIST_DIR/macos-build"
INPUT_DIR="$BUILD_DIR/input"
SERVER_IMAGE_DIR="$BUILD_DIR/server-image"
OUTPUT_DIR="$DIST_DIR/macos"

APP_NAME="StatFunctii"
SERVER_NAME="StatFunctiiServer"
JAR_NAME="StatFunctii.jar"
REBUILD=0
SKIP_NPM_INSTALL=0
SKIP_TESTS=0
CREATE_DMG=0
JAR_PATH=""

latest_backend_jar() {
  latest=""
  for candidate in "$BACKEND_DIR"/target/*.jar; do
    [ -f "$candidate" ] || continue
    case "$candidate" in
      *.original) continue ;;
    esac
    if [ -z "$latest" ] || [ "$candidate" -nt "$latest" ]; then
      latest="$candidate"
    fi
  done
  printf '%s\n' "$latest"
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --rebuild)
      REBUILD=1
      ;;
    --skip-npm-install)
      SKIP_NPM_INSTALL=1
      ;;
    --skip-tests)
      SKIP_TESTS=1
      ;;
    --jar)
      if [ "$#" -lt 2 ]; then
        echo "Lipseste valoarea pentru --jar." >&2
        exit 1
      fi
      JAR_PATH=$2
      shift
      ;;
    --dmg)
      CREATE_DMG=1
      ;;
    -h|--help)
      show_help
      exit 0
      ;;
    *)
      echo "Optiune necunoscuta: $1" >&2
      show_help >&2
      exit 1
      ;;
  esac
  shift
done

if ! command -v jpackage >/dev/null 2>&1; then
  echo "jpackage nu este disponibil in PATH. Instaleaza JDK 21+ si verifica JAVA_HOME/PATH." >&2
  exit 1
fi

if ! command -v swiftc >/dev/null 2>&1; then
  echo "swiftc nu este disponibil. Ruleaza build-ul pe macOS cu Xcode Command Line Tools instalat." >&2
  exit 1
fi

if [ ! -f "$WRAPPER_SOURCE" ]; then
  echo "Nu am gasit sursa wrapper-ului macOS: $WRAPPER_SOURCE" >&2
  exit 1
fi

if [ "$REBUILD" -eq 1 ]; then
  echo "==> Building frontend"
  cd "$FRONTEND_DIR"
  if [ "$SKIP_NPM_INSTALL" -eq 0 ] && [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    npm install
  fi
  npm run build

  if [ ! -f "$FRONTEND_DIR/dist/index.html" ]; then
    echo "Frontend build did not produce dist/index.html." >&2
    exit 1
  fi

  echo "==> Copying frontend dist into backend static resources"
  mkdir -p "$BACKEND_STATIC"
  case "$(CDPATH= cd -- "$BACKEND_STATIC" && pwd)" in
    "$BACKEND_DIR"/*) ;;
    *)
      echo "Refuz sa curat un director static din afara backendului: $BACKEND_STATIC" >&2
      exit 1
      ;;
  esac
  find "$BACKEND_STATIC" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
  cp -R "$FRONTEND_DIR/dist"/. "$BACKEND_STATIC"/

  echo "==> Packaging Spring Boot jar"
  cd "$BACKEND_DIR"
  if [ "$SKIP_TESTS" -eq 1 ]; then
    ./mvnw clean package -DskipTests
  else
    ./mvnw clean package
  fi
fi

if [ -z "$JAR_PATH" ]; then
  JAR_PATH=$(latest_backend_jar)
fi

if [ -z "$JAR_PATH" ] || [ ! -f "$JAR_PATH" ]; then
  echo "Nu am gasit JAR-ul. Ruleaza cu --rebuild sau foloseste --jar PATH." >&2
  exit 1
fi

rm -rf "$BUILD_DIR" "$OUTPUT_DIR"
mkdir -p "$INPUT_DIR" "$SERVER_IMAGE_DIR" "$OUTPUT_DIR"
cp "$JAR_PATH" "$INPUT_DIR/$JAR_NAME"

echo "==> Creating internal server image from:"
echo "    $JAR_PATH"

jpackage \
  --type app-image \
  --name "$SERVER_NAME" \
  --input "$INPUT_DIR" \
  --main-jar "$JAR_NAME" \
  --dest "$SERVER_IMAGE_DIR" \
  --mac-package-name "StatServer" \
  --mac-package-identifier "ro.licenta.statfunctii.server" \
  --java-options "-Dfile.encoding=UTF-8" \
  --java-options "-Dspring.profiles.active=standalone" \
  --java-options "-Dapp.standalone.open-browser=false"

SERVER_APP="$SERVER_IMAGE_DIR/$SERVER_NAME.app"
if [ ! -x "$SERVER_APP/Contents/MacOS/$SERVER_NAME" ]; then
  echo "Nu am gasit serverul intern generat: $SERVER_APP" >&2
  exit 1
fi

APP_DIR="$OUTPUT_DIR/$APP_NAME.app"
CONTENTS_DIR="$APP_DIR/Contents"
MACOS_DIR="$CONTENTS_DIR/MacOS"
RESOURCES_DIR="$CONTENTS_DIR/Resources"

mkdir -p "$MACOS_DIR" "$RESOURCES_DIR/server"

echo "==> Compiling native macOS wrapper"
MACOSX_DEPLOYMENT_TARGET=13.0 swiftc \
  -parse-as-library \
  -O \
  -framework Cocoa \
  -framework WebKit \
  -o "$MACOS_DIR/$APP_NAME" \
  "$WRAPPER_SOURCE"

BUNDLED_SERVER_APP="$RESOURCES_DIR/server/$SERVER_NAME.app"
mv "$SERVER_APP" "$BUNDLED_SERVER_APP"

if [ -f "$BUNDLED_SERVER_APP/Contents/Resources/$SERVER_NAME.icns" ]; then
  cp "$BUNDLED_SERVER_APP/Contents/Resources/$SERVER_NAME.icns" "$RESOURCES_DIR/$APP_NAME.icns"
fi

cat > "$CONTENTS_DIR/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleExecutable</key>
  <string>$APP_NAME</string>
  <key>CFBundleIconFile</key>
  <string>$APP_NAME.icns</string>
  <key>CFBundleIdentifier</key>
  <string>ro.licenta.statfunctii</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>$APP_NAME</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0</string>
  <key>CFBundleVersion</key>
  <string>1.0</string>
  <key>LSApplicationCategoryType</key>
  <string>public.app-category.productivity</string>
  <key>LSMinimumSystemVersion</key>
  <string>13.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
EOF

printf 'APPL????' > "$CONTENTS_DIR/PkgInfo"
chmod +x "$MACOS_DIR/$APP_NAME"

if command -v codesign >/dev/null 2>&1; then
  echo "==> Ad-hoc signing app bundle"
  codesign --force --deep --sign - "$APP_DIR" >/dev/null
fi

if [ "$CREATE_DMG" -eq 1 ]; then
  if ! command -v hdiutil >/dev/null 2>&1; then
    echo "hdiutil nu este disponibil; nu pot genera DMG." >&2
    exit 1
  fi

  DMG_STAGING="$BUILD_DIR/dmg"
  DMG_PATH="$OUTPUT_DIR/$APP_NAME-macos-$(uname -m).dmg"
  mkdir -p "$DMG_STAGING"
  cp -R "$APP_DIR" "$DMG_STAGING/$APP_NAME.app"
  hdiutil create -volname "$APP_NAME" -srcfolder "$DMG_STAGING" -ov -format UDZO "$DMG_PATH" >/dev/null
fi

rm -rf "$BUILD_DIR"

echo ""
echo "Aplicatie macOS generata:"
echo "  $APP_DIR"
if [ "$CREATE_DMG" -eq 1 ]; then
  echo "  $DMG_PATH"
fi
echo ""
echo "Aplicatia ruleaza intr-o fereastra macOS proprie. Nu deschide browserul."
echo "Datele locale se salveaza in ~/.statfunctii."
