#!/bin/bash
# Engine One integrity check: every file must match MANIFEST.sha256 exactly.
cd "$(dirname "$0")" && sha256sum -c --quiet MANIFEST.sha256 && echo "ENGINE ONE OK — unchanged"
