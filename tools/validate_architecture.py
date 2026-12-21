#!/usr/bin/env python3
"""Static architecture checks for the ASTRA Unity source tree."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
ASTRA = ROOT / "UnityProject" / "Assets" / "ASTRA"

EXPECTED = {
    "ASTRA.Core": set(),
    "ASTRA.Gameplay": {"ASTRA.Core"},
    "ASTRA.Presentation": {"ASTRA.Core", "ASTRA.Gameplay"},
    "ASTRA.Infrastructure": {"ASTRA.Core", "ASTRA.Gameplay"},
    "ASTRA.EditModeTests": {"ASTRA.Core", "ASTRA.Gameplay"},
}

errors = []
for assembly, expected in EXPECTED.items():
    matches = list(ASTRA.rglob(f"{assembly}.asmdef"))
    if len(matches) != 1:
        errors.append(f"{assembly}: expected one asmdef, found {len(matches)}")
        continue
    try:
        data = json.loads(matches[0].read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        errors.append(f"{assembly}: invalid asmdef: {exc}")
        continue
    actual = set(data.get("references", []))
    if actual != expected:
        errors.append(f"{assembly}: references {sorted(actual)}, expected {sorted(expected)}")

manifest = ROOT / "UnityProject" / "Packages" / "manifest.json"
try:
    packages = json.loads(manifest.read_text(encoding="utf-8")).get("dependencies", {})
    if "com.unity.test-framework" not in packages:
        errors.append("Unity Test Framework dependency is missing")
except (OSError, json.JSONDecodeError) as exc:
    errors.append(f"Invalid package manifest: {exc}")

if errors:
    print("ASTRA architecture validation failed:")
    for error in errors:
        print(f" - {error}")
    sys.exit(1)

print("ASTRA architecture validation passed.")
