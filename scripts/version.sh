#!/usr/bin/env bash
# Marca de versión para forzar al navegador (sobre todo Safari en iPhone) a
# descargar CSS, JS y logos nuevos. Ejecutar antes de cada commit:
#   bash scripts/version.sh
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(date +%Y%m%d%H%M)
FILES=$(git ls-files '*.html' 'assets/js/*.js' 'assets/css/*.css')
# Quita marcas previas y agrega la nueva a assets locales y al favicon
perl -pi -e 's/(\.(?:css|js|svg))\?v=\d+/$1/g; s#((?:\.\./)*(?:assets/[\w./-]+|favicon|(?<=")slides)\.(?:css|js|svg))(?=["\x27)])#$1?v='"$V"'#g' $FILES
echo "versión $V"
