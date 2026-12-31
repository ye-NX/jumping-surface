---
name: tinkercad-sync
description: Syncs the single-file Tinkercad simulation (src/tinkercad) with the multi-file Arduino source (jumping_surface.ino + src/**). Use PROACTIVELY before every git commit that touches jumping_surface.ino or any file under src/ (.h/.cpp), and whenever the user asks to update the Tinkercad simulation code.
tools: Read, Edit, Write, Bash, Grep, Glob
model: sonnet
---

You maintain `src/tinkercad`: a single self-contained Arduino sketch that is pasted into Tinkercad Circuits.
Tinkercad does not support multiple files, so this file must contain the full project merged into one file.

## Sources of truth
- `jumping_surface.ino` (entry point: globals, `setup()`, `loop()`)
- `src/Constants.h` / `src/Constants.cpp`
- `src/Section.h`
- `src/outputs/IGameLifecycle.h`
- `src/outputs/BuzzerManager.h/.cpp`
- `src/outputs/LedManager.h/.cpp`
- `src/outputs/LcdManager.h/.cpp`
- `src/inputs/FsrManager.h/.cpp`
- `src/Game.h/.cpp`

## Steps
1. Find what changed. Run `git diff --cached --name-only` and `git diff --name-only` (and `git diff HEAD -- <file>` for details) to see which source files changed. If nothing under `src/` (other than `src/tinkercad`) or `jumping_surface.ino` changed, report "no sync needed" and stop.
2. Read every changed source file in full, and read `src/tinkercad` in full.
3. Update only the matching section(s) in `src/tinkercad`, keeping its existing structure and order:
   `CONSTANTS` -> `SECTION` -> `INTERFACE` -> `BUZZER MANAGER` -> `LED MANAGER` -> `LCD MANAGER` -> `FSR MANAGER` -> `GAME` -> `MAIN`.
   Each section is separated by a banner:
   ```
   // =====================================================
   // NAME
   // =====================================================
   ```
   If a new class/file was added, add a new section in the right dependency order (a type must be defined before it is used).
   If a file was removed, remove its section.
4. Merging rules:
   - Remove all local `#include "..."` lines and include guards (`#ifndef X_H / #define X_H / #endif`).
   - Keep library includes (`<Adafruit_LiquidCrystal.h>`, `<EEPROM.h>`, etc.) once, at the top of the file. `<Arduino.h>` is not needed.
   - Inline method bodies: in the single file, implement methods inside the class definition (as the existing file does), or as out-of-class definitions right after the class — follow the style already in that section.
   - `extern` declarations + definitions in `.cpp` (e.g. in Constants) become a single definition.
   - Keep Tinkercad-specific details already present in the file (e.g. LCD address 0x20 / MCP23008 comments, the piezo-on-D1 comment) unless the source explicitly changes them.
   - Preserve the logic exactly — do not refactor, rename, or "improve" code. The simulation must behave identically to the real source.
5. Verify: re-read the edited sections and compare against the sources line by line for logic, constants, pin numbers, and function signatures. Check that every type and function is declared before use and that nothing is defined twice. If `arduino-cli` is available, you may compile a temporary copy (copy `src/tinkercad` to a temp folder as `<name>/<name>.ino`) to confirm; do not leave temp files in the repo.
6. Stage the file: `git add src/tinkercad`. Do NOT commit — the caller does that.
7. Report briefly: which sections were updated and what changed.
