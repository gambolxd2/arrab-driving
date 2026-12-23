#!/bin/sh
# بناء المدينة: npm i three@0.186.0 esbuild ثم شغّل الملف
npx esbuild src/world.js --bundle --minify --format=esm --legal-comments=eof --outfile=js/world.js
