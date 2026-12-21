#!/bin/sh
# Register the V1 board in a disposable checkout of esp32sim f788546.
set -eu
prototype=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
sim_src=${1:?Pass the esp32sim source directory}
python3 - "$prototype" "$sim_src" <<'PY'
from pathlib import Path
from sys import argv

prototype, source = map(Path, argv[1:])
boards = source / 'esp32s3/src/board'
index = boards / 'mod.rs'
content = index.read_text()
module = 'pub mod sugarat_v1;'
arm = '        "sugarat-v1" => Some(Box::new(sugarat_v1::SugaratV1::new())),'
if (module in content) != (arm in content):
    raise SystemExit('Sugarat V1 registration is incomplete')
if module not in content:
    anchor = '        "stopwatch" |'
    if content.count('pub mod stopwatch;') != 1 or content.count(anchor) != 1:
        raise SystemExit('Unexpected esp32sim board layout. Use the revision in README.md.')
    content = content.replace('pub mod stopwatch;', 'pub mod stopwatch;\n' + module)
    content = content.replace(anchor, arm + '\n' + anchor)
    index.write_text(content)
(boards / 'sugarat_v1.rs').write_bytes((prototype / 'sugarat_v1.rs').read_bytes())
PY
for board_patch in "$prototype/v1-emulator.patch" "$prototype/v1-power.patch" "$prototype/v1-flash.patch" "$prototype/v1-phone.patch" "$prototype/v1-phone-scan.patch"; do
  if ! (cd "$sim_src" && patch -s -f -R -p1 --dry-run < "$board_patch" >/dev/null 2>&1); then
    (cd "$sim_src" && patch -s -f -p1 < "$board_patch")
  fi
done
cp "$prototype/v1-phone.rs" "$sim_src/wasm/src/sugarat_phone.rs"
