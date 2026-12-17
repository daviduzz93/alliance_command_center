#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${sdk:?Set ANDROID_HOME to the Android SDK path.}"
platform="$sdk/platforms/android-35/android.jar"
tools="$sdk/build-tools/35.0.0"
if [[ ! -x "$tools/aapt2" || ! -f "$platform" ]]; then
 echo "Install Android SDK platform android-35 and build-tools 35.0.0." >&2; exit 1
fi
command -v javac >/dev/null
build="$(mktemp -d)"
trap 'rm -rf "$build"' EXIT
mkdir -p "$build"/{gen,classes,dex} dist
"$tools/aapt2" compile --dir res -o "$build/res.zip"
"$tools/aapt2" link -I "$platform" --manifest AndroidManifest.xml --java "$build/gen" -o "$build/resources.apk" "$build/res.zip"
mapfile -t javas < <(find src "$build/gen" -type f -name '*.java' -print)
javac --release 8 -encoding UTF-8 -cp "$platform" -d "$build/classes" "${javas[@]}"
jar cf "$build/classes.jar" -C "$build/classes" .
"$tools/d8" --min-api 26 --lib "$platform" --output "$build/dex" "$build/classes.jar"
zip -q -j "$build/resources.apk" "$build/dex/classes.dex"
"$tools/zipalign" -f -p 4 "$build/resources.apk" "$build/aligned.apk"
keytool -genkeypair -keystore "$build/demo-key.jks" -storepass changeit -keypass changeit -alias demo -keyalg RSA -keysize 2048 -validity 365 -dname 'CN=ACC Widget Android TEST' >/dev/null 2>&1
"$tools/apksigner" sign --ks "$build/demo-key.jks" --ks-pass pass:changeit --out dist/ACC-Widget-Android-TEST.apk "$build/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs dist/ACC-Widget-Android-TEST.apk
"$tools/aapt2" dump badging dist/ACC-Widget-Android-TEST.apk
