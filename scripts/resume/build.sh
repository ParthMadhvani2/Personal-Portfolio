#!/bin/sh
# Rebuilds public/media/resume.pdf and resume.png from resume.html.
# Needs Google Chrome and poppler (pdftoppm).
set -e
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$CHROME" --headless --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/media/resume.pdf "file://$PWD/scripts/resume/resume.html"
pdftoppm -png -r 144 -singlefile public/media/resume.pdf public/media/resume
