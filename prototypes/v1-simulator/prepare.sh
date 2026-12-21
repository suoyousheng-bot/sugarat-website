#!/bin/sh
# Assemble local runtime files from the built emulator, the original ThinkReady model and the radio package.
set -eu
prototype=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
website=$(CDPATH='' cd -- "$prototype/../.." && pwd)
sim_src=${1:?Pass the built esp32sim source directory}
thinkready=${2:?Pass the ThinkReady source directory}
rom=${3:?Pass the ESP32-S3 revision 0 mask ROM ELF}
radio="$website/public/assets/firmware/radio-demo"
zodiac="$thinkready/firmware-plays/stage1/sugarat-zodiac"
mkdir -p "$prototype/runtime"
for name in esp32sim.wasm worker.js jit.mjs experiments.mjs pacing.mjs; do
  cp "$sim_src/web/wasm/$name" "$prototype/runtime/$name"
done
patch -s -d "$prototype/runtime" -p0 < "$prototype/v1-power-worker.patch"
patch -s -d "$prototype/runtime" -p0 < "$prototype/v1-phone-worker.patch"
cp "$prototype/nat-worker.mjs" "$prototype/runtime/nat-worker.mjs"
cp "$sim_src/LICENSE" "$prototype/runtime/esp32sim.LICENSE"
cp "$thinkready/packages/experimental/hardware-studio/src/client/device-scene.ts" "$prototype/runtime/device-scene.ts"
patch -s -d "$prototype/runtime" -p0 < "$prototype/device-scene.patch"
cp "$rom" "$prototype/runtime/esp32s3_rev0_rom.elf"
cp "$radio/sugarat-radio-bootloader.bin" "$prototype/runtime/bootloader.bin"
cp "$radio/sugarat-radio-partition-table.bin" "$prototype/runtime/partitions.bin"
cp "$radio/sugarat-radio-ota_data_initial.bin" "$prototype/runtime/otadata.bin"
cp "$zodiac/build/sugarat_zodiac.bin" "$prototype/runtime/sample.bin"
cp "$zodiac/LICENSE" "$zodiac/NOTICE" "$zodiac/LICENSING.md" "$prototype/runtime/"
"$website/node_modules/.bin/esbuild" "$prototype/app.mjs" --bundle --format=esm --target=chrome113 --outfile="$prototype/app.js"
