#!/usr/bin/env bash
# CZUR Fast Capture Launcher Script
# Part of APK.audio Softapps

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "🚀 Starting CZUR Fast Capture GUI..."
python3 main.py
