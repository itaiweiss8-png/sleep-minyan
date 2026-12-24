#!/bin/bash
cd "$(dirname "$0")"
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js is not installed. Install it from https://nodejs.org and run this again."
  read -n 1 -s -r -p "Press any key to close"
  exit 1
fi
[ -d node_modules ] || npm install
npm start
