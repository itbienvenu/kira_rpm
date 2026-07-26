#!/usr/bin/env python3
"""After expo prebuild: sign release APK with the debug keystore for sideload testing."""
from pathlib import Path

gradle = Path("android/app/build.gradle")
text = gradle.read_text()

needle = "buildTypes {"
if "CI_SIDELOAD_DEBUG_SIGNING" in text:
    print("Release debug-signing already applied")
    raise SystemExit(0)

if needle not in text:
    raise SystemExit("buildTypes block not found in android/app/build.gradle")

# Prefer replacing a typical Expo release block to force debug signing.
import re

patched = re.sub(
    r"(release\s*\{)(.*?)(\n\s*\})",
    r"""\1
            // CI_SIDELOAD_DEBUG_SIGNING — standalone APK for local installs (not Play Store)
            signingConfig signingConfigs.debug
\2\3""",
    text,
    count=1,
    flags=re.S,
)

if patched == text:
    # Fallback: inject signingConfig as first line inside release {
    patched = text.replace(
        "release {",
        "release {\n            // CI_SIDELOAD_DEBUG_SIGNING\n            signingConfig signingConfigs.debug",
        1,
    )

if "signingConfig signingConfigs.debug" not in patched.split("release")[1][:800]:
    raise SystemExit("Failed to patch release signingConfig")

gradle.write_text(patched)
print("Patched android/app/build.gradle for release debug signing")
