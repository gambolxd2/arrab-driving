#!/bin/sh
# بناء الساحة ثلاثية الأبعاد: npm i three@0.186.0 esbuild ثم شغّل الملف
npx esbuild src/yard.js --bundle --minify --format=esm --legal-comments=eof --outfile=js/yard.js
