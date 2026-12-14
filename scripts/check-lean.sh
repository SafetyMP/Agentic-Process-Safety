#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
lean -DwarningAsError=true --run research/lean/CaseControls.lean | diff -u apps/aps-demo/src/domain/caseControls.ts -
lean -DwarningAsError=true --run research/lean/ReceiptEffects.lean | diff -u scripts/receipt-effects.generated.json -
lean -DwarningAsError=true --run research/lean/ExportEvents.lean | diff -u scripts/export-events.generated.json -
