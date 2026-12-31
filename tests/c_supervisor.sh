#!/bin/sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
make -s -C "$HERE/../engine/supervisor" >&2
exec "$HERE/../engine/supervisor/orchard-supervisor" "$@"
