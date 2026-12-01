#!/usr/bin/env sh
# Deploy to Cloudflare Pages (direct upload). Only index.html is published.
# First time: npx wrangler login
set -e
python3 build.py
rm -rf dist && mkdir dist && cp index.html dist/
npx wrangler pages deploy dist --project-name tec-hs-welders --branch main
