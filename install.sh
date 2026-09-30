#!/bin/sh
# Install the Focus Class Fetcher extension, then enable it.
# Cached D-Bus method plus a $XDG_RUNTIME_DIR/focusClassFetcher/focusClassFetcher-pipe
# signal file written on every focus change. No sudo needed: the extension
# creates its own runtime dir on enable.
set -eu

UUID="focus-class-fetcher@lostallmymoney"
HERE="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.local/share/gnome-shell/extensions/$UUID"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RESET='\033[0m'

step() { printf "%b..%b %s\n" "$YELLOW" "$RESET" "$1"; }
ok() { printf "%bOK%b %s\n" "$GREEN" "$RESET" "$1"; }
die() { printf "%bFAIL%b %s\n" "$RED" "$RESET" "$1" >&2; exit 1; }

command -v gnome-extensions >/dev/null 2>&1 || die "gnome-extensions not found (GNOME Shell required)."

step "Installing extension to $DEST"
mkdir -p "$DEST"
cp "$HERE/extension.js" "$HERE/metadata.json" "$DEST/"
ok "extension.js + metadata.json copied"


printf "\n%bFocus Class Fetcher installed.%b On Wayland, log out and back in so Shell loads the new code.\n" "$GREEN" "$RESET"
