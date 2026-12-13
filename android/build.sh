#!/bin/sh
# Build and sign the Mushaf APK without Gradle.
# Needs: Android SDK build-tools 34, platform 34 (android.jar) and a JDK (javac, keytool).
# Usage:  BT=.../build-tools/34.0.0 AJ=.../android-34/android.jar KS=.../mushaf-keystore.jks \
#         KSPASS=... ./build.sh   (ECJ=.../ecj.jar only when javac is missing)
set -e
: "${BT:?path to build-tools}"
: "${AJ:?path to android.jar}"

cd "$(dirname "$0")"
mkdir -p assets
cp ../dist/mushaf.html assets/index.html      # the built single-file app
cp ../dist/mushaf.db assets/mushaf.db         # tafsir + translations database

rm -rf build && mkdir -p build/gen build/classes build/dex
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$AJ" --manifest AndroidManifest.xml \
    -A assets --java build/gen --min-sdk-version 21 --target-sdk-version 34 \
    --version-code 1 --version-name 1.0 build/res.zip
# javac needs a boot classpath here; ecj is the fallback when no JDK is installed.
if command -v javac >/dev/null 2>&1; then
    javac -source 11 -target 11 -classpath "$AJ" -d build/classes \
        src/com/younus/ms/mushaf/MainActivity.java build/gen/com/younus/ms/mushaf/R.java
else
    java -jar "${ECJ:?set ECJ to ecj.jar, or install a JDK}" -source 1.8 -target 1.8 \
        -bootclasspath "$AJ" -classpath "$AJ" -d build/classes \
        src/com/younus/ms/mushaf/MainActivity.java build/gen/com/younus/ms/mushaf/R.java
fi
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --lib "$AJ" --min-api 21 \
    --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f -p 4 build/base.apk build/aligned.apk
# The signing key is NOT in this tree (it is gitignored and kept outside the repo).
# Reusing the same key is what lets a new build install over the app already on the device,
# so the script refuses to invent one: point KS at the existing keystore.
: "${KS:?path to mushaf-keystore.jks}"
: "${KSPASS:?keystore and key password}"
"$BT/apksigner" sign --ks "$KS" --ks-pass "pass:$KSPASS" --key-pass "pass:$KSPASS" \
    --ks-key-alias mushaf --out ../dist/mushaf-1.0.apk build/aligned.apk
"$BT/apksigner" verify -v ../dist/mushaf-1.0.apk
