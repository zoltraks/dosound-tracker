# Music Wizard Book

_Real music is made in HEX._

This manual explains how to write music in **DOSOUND Tracker** and how to feed the result to your **68k** **DOSOUND** playback code.

It is written for two species:

- **Composers** – you think in melodies, chords, and grooves, and you're not afraid of hexadecimal.

- **Coders** – you think in registers, stack frames, and why your VBLANK ISR crashed again.

Ideally, you are both.

If not, share this file: the musician gets the top half, the coder gets the bottom half, and you meet in the middle over `dc.b`.

## Installation & Downloads

- **Electron desktop builds** are available from the project home page: https://dosound.alyx.pl
- On **macOS**, these binaries are **not code-signed**, so the downloaded `.dmg` is typically marked as coming from an unidentified developer.

If macOS refuses to open the DMG, open **Terminal** in the folder where you downloaded it and run:

```bash
xattr -dr com.apple.quarantine dosound-tracker-X.Y.Z-mac-arm64.dmg
```

Adjust the file name if you downloaded a different version, then open the `.dmg` and install as usual.

## From Zero to Sound

This chapter gets you a bit closer to making music in under 5 minutes.

### Creating Your First Instrument

1. Click **ADD INST** in the command panel

2. Select the new instrument (slot 00) and give it a name: "My Bass"

3. Switch to the **volume** envelope panel using TAB

4. Set volume envelope values for a bass sound:
   - Click each position and type: `DDDDA5` (this creates a bass envelope)
   - Each letter is a hexadecimal digit (**0**-**F**). Higher values = louder.

**What you just did:** A bass instrument with a quick attack, sustained mid-volume, and smooth decay.

### Creating More Instruments

**For Piano sound:**

1. Click **ADD INST** again (slot 01)

2. Name it "My Piano"

3. Set volume envelope: `FEDCBA9876543210`

4. This creates a longer, more gradual decay typical for piano-like sounds

**For Flute sound:**

1. Click **ADD INST** again (slot 02)

2. Name it "My Flute"

3. Set volume envelope: `89ABCCDDCCBA98642`

4. This creates a more complex envelope with multiple phases

### Building Your First Pattern

1. Click **ADD LINE** to create the first playlist entry
2. You'll see three tracks: A, B, and C
3. Set Track A to "00" (first pattern)
4. Click **N** to create a new pattern for Track A

**Pattern Editing:**

- Type note names like `C-3`, `D#4`, `G-2`
- Use spacebar for rests
- Press Enter to confirm pattern IDs
- Use arrow keys to navigate between tracks

### Adding Notes to Your Pattern

In the pattern editor:

1. First row: Type `C-2` (bass note)

2. Move down and type `E-2`

3. Move down and type `G-2`

4. Add spaces between notes for rhythm

### Playing Your Creation

1. Click **PLAY SONG** - your music should start!

2. Use **STOP** to halt playback

3. **PLAY PATTERN** plays just the current pattern

4. **PLAY INST** tests just the selected instrument

**Quick tip:** Press **ENTER** while editing a track or playing the on-screen piano to loop the current pattern from the cursor row. **CTRL + ENTER** loops it from the first row, **SHIFT + ENTER** plays the song from the cursor row, and **CTRL + SHIFT + ENTER** plays the song from the first row - the modifier bindings work from the playlist too, except while a pattern id is being typed. They also work from a disabled track (a channel with no pattern on the current line), as long as the playlist line holds a pattern on some channel. Pressing an **ENTER** binding while playback runs switches between line-loop and song playback without restarting - the binding matching the running mode stops it, and stopping an ENTER-started playback restores the playlist position and track row.

### Building the Playlist

1. Add more lines with **ADD LINE**

2. Set different patterns for different tracks

3. **Track A**: melody patterns

4. **Track B**: bass patterns

5. **Track C**: drums/noise patterns

**Pro tip:** Copy patterns between tracks to build complex arrangements quickly.

## Complete Program Features

DOSOUND Tracker is a comprehensive music creation tool designed for the Yamaha **YM 2149** PSG chip.

### Core Music Production

**Three-Track System:**

- Tracks A, B, C for simultaneous playback
- Independent pattern assignment per track
- Real-time mixing and effects

**Pattern-Based Composition:**

- 64-step default pattern length (customizable 4-256)
- Monotrack patterns that can be assigned to any track
- Step-by-step note entry with live playback

**Playlist Arrangement:**

- Song structure management
- Pattern chaining and loops
- Position tracking and navigation

**Song Information Panel:**

- Title and author text inputs
- Year number spinner (range 1980-2030)
- Speed number spinner (range 2-255, even values only, step 2)
- Length number spinner (range 4-256, pattern length)
- Loop point number input (0-based playlist index, can be cleared for no loop)
- Replay rate toggle button (50 Hz / 60 Hz) in the Title row
- Chip clock toggle button (2 MHz / 1 MHz) in the Author row

### Advanced Instrument System

**256 Instrument Slots:**

- Complete parameter control per instrument
- Individual instrument save/load
- Clone and delete functions
- Drag-and-drop reordering

**Five Envelope Types:**

**Volume Envelope (0-15 levels):**

- Elastic amplitude control
- 32-step resolution
- Sustain point support
- Hexadecimal input (**0**-**F**)

**Arpeggio Envelope (-24 to +24 semitones):**

- Real-time chord generation
- Complex harmonic progressions
- Relative to played note
- Perfect fifths, octaves, major/minor triads

**Pitch Envelope (-128 to +128):**

- Frequency deviation control
- Vibrato and portamento effects
- Fine-tuning capabilities
- Pitch bends and slides

**Noise Envelope (0-31):**

- Percussion texture control
- Hi-hat, snare, kick generation
- Dynamic noise periods
- Layered with tone for complex sounds

**Mode Envelope (Tone/Noise/Both):**

- Three states: **TONE**, **NOISE**, **BOTH**
- Dynamic mixing within single note
- Percussive and melodic combinations
- Real-time sound morphing

### Audio Engine Features

**YM 2149 Emulation:**

- Bit-perfect register simulation
- Authentic AY/YM logarithmic volume curves
- Configurable chip clock: 2 MHz (default, YM2149) or 1 MHz (AY-3-8910 range)
- Square wave synthesis
- 17-bit LFSR noise generation

**Real-Time Playback:**

- Configurable replay rate: 50 Hz (PAL/Atari ST, default) or 60 Hz (NTSC)
- Sub-millisecond timing accuracy
- Live pattern switching
- Seamless loop detection

**Audio Quality:**

- Web Audio API implementation
- Low-latency synthesis
- High-quality sample rate conversion
- Stereo output support

### User Interface

**DOS-Style Interface:**

- Monospaced fonts throughout
- Hexadecimal value display
- Command-line inspired design
- Keyboard-centric workflow

**Dark Theme (Default) + Light Theme:**

- Retro CRT aesthetic
- Accessibility support
- High contrast options
- Color-coded elements

**Keyboard Navigation:**

- **TAB** and **SHIFT + TAB** section cycling
- **ARROW** movement
- **PG UP / PG DOWN** to jump 16 rows inside a track, **SHIFT + PG UP / SHIFT + PG DOWN** to move between song lines from any section while keeping the track row
- **ALT + PG UP / ALT + PG DOWN** to select the previous and next instrument from any section, wrapping around the list - **CTRL + -** and **CTRL + =** do the same
- **ALT + 1 / ALT + 2 / ALT + 3** to focus tracks A, B, and C (OPTION on macOS)
- **CTRL + SPACE** to focus the on-screen piano, and again to return to the previous section
- **SHIFT + SPACE** to write a note-off, or to clear a position that already holds one
- **SHIFT + 0** through **SHIFT + 7** select the base octave while a track or the piano is active - the digit names the octave
- **SHIFT + UP / SHIFT + DOWN** to select a row range in the focused track
- **CTRL + C** to copy the selected fragment or the whole track, **CTRL + X** to cut the fragment, **CTRL + V** to paste at the cursor row, preserving the rows after the pasted fragment
- **ENTER** for editing
- **ESCAPE** for cancel
- **F2** plays the current line, **ALT + 5** plays the song from the start of the current line, **ALT + 6** plays the current line, **ALT + 8** or **ESCAPE** stops playback
- **ENTER / CTRL + ENTER / SHIFT + ENTER / CTRL + SHIFT + ENTER** to play a line or the song as described in the playback quick tip
- **CTRL + N / CTRL + O / CTRL + S / CTRL + I** for new song, load song, save song, and new instrument
- **CTRL + Z** to undo the last edit and **CTRL + Y** or **CTRL + SHIFT + Z** to redo it - on macOS **CMD + Z** undoes and **CMD + SHIFT + Z** redoes
- Hotkey support for all functions

**Visual Feedback:**

- Real-time envelope editing
- Pattern position highlighting
- Playback position tracking
- Volume level visualization
- EQ display with channel muting
- An active section shows a darker background, a hovered section a lighter one, and a hovered section that is also active shows its own background with a lime frame color in the dark theme

### Envelope Editor

Envelope panels (Mode, Volume, Arpeggio, Pitch, Noise) are edited step-by-step.

For whole-envelope operations, the editor treats the envelope as fully defined for all **32 steps**.

| Key binding              | Applies to    | Operation                                              |
| ------------------------ | ------------- | ------------------------------------------------------ |
| Left / Right             | All envelopes | Move the current envelope position                     |
| Up / Down                | All envelopes | Increase / decrease current position value by 1        |
| Backspace                | All envelopes | Set current position to 0 and advance to next position |
| 0-9, A-F                 | Volume        | Set value (hex 0..F) and advance                       |
| 0-9, A-F                 | Noise         | Set value (0..15) and advance                          |
| Shift + 0-9, A-F         | Noise         | Add 16 to the typed hex value and advance              |
| 0-9, A-F                 | Arpeggio      | Set positive value (+0..+15) and advance               |
| Shift + 1-9, A-F         | Arpeggio      | Set negative value (-1..-15) and advance               |
| Ctrl + 0-9               | Volume, Noise | Enter the hex value and advance                        |
| Ctrl + 0-9               | Arpeggio      | Enter the positive value (+0..+9) and advance          |
| T / N / B                | Mode          | Set Tone / Noise / Both and advance                    |
| Space                    | All but Mode  | Set value from the previously selected position        |
| Space                    | Mode          | Cycle mode (T -> N -> B -> T) at current position      |
| S                        | Volume        | Toggle sustain point at current position               |
| Ctrl + Shift + Backspace | All envelopes | Reset the entire envelope                              |
| Ctrl + Shift + Left      | All envelopes | Rotate envelope left: step 0 becomes step 31           |
| Ctrl + Shift + Right     | All envelopes | Rotate envelope right: step 31 becomes step 0          |
| Ctrl + Shift + Up        | All envelopes | Increase all 32 values by 1 (clamped)                  |
| Ctrl + Shift + Down      | All envelopes | Decrease all 32 values by 1 (clamped)                  |
| Ctrl + Shift + Enter     | Arpeggio      | Repeat-fill steps 0..current until step 31             |
| Ctrl + C                 | All envelopes | Copy the envelope to the clipboard                     |
| Ctrl + V                 | All envelopes | Paste a copied envelope of the same type               |

Ctrl + C writes the active envelope in the instrument-file format (`volume:`, `shift:`, `pitch:`, `noise:`, `mode:` lists; volume copies include `sustain:`). Ctrl + V replaces the same envelope type on the current instrument, so switching instruments between copy and paste transfers the envelope. Text copied from an instrument file pastes the same way - the `arpeggio:` key is accepted for the Arpeggio envelope.

### Data Management

**Song Operations:**

- **NEW SONG**: Start fresh project
- **LOAD SONG**: Import complete song
- **SAVE SONG**: Export complete song
- **OPTIMIZE**: Remove unused data
- **RENUMBER**: Reorganize pattern numbers

**Instrument Operations:**

- **ADD INST**: Create new instrument
- **LOAD INST**: Import individual instrument
- **SAVE INST**: Export single instrument
- **PICK INST**: Choose from the bundled instrument repository - it includes the Warmball instruments colored by role: red drums, blue basses, green leads, yellow effects
- **DELETE INST**: Remove instrument
- **CLONE INST**: Duplicate instrument

Clicking an instrument in the list while a track is active selects it without leaving the track, so note entry continues with the new instrument.

- **PLAY INST**: Test sound

**Pattern Operations:**

- **ADD LINE**: Insert playlist entry after the current line
- **DELETE LINE**: Remove playlist row and select the previous line
- **DUPLICATE LINE**: Duplicate entry
- **CLONE LINE**: Copy entry with new patterns
- **INSERT STEP**: Add pattern row
- **DELETE STEP**: Remove pattern row

The line commands keep the playlist active and focused when it is the current section, so keyboard playlist editing continues right after a click.

**Track Operations:**

- **ADD TRACK**: Create new pattern
- **CLONE TRACK**: Copy the current track's data - the whole track regardless of any selection - into a new pattern assigned at the current line, without using the clipboard
- **COPY TRACK**: Copy the whole track's pattern data to clipboard, regardless of any selection
- **PASTE TRACK**: Paste pattern data from clipboard starting at the first track row, clear the rows after the pasted fragment, and leave the cursor on the first row
- **DELETE TRACK**: Remove pattern

**History Operations:**

- **UNDO**: Revert the last recorded edit and return the cursor to the row it started from
- **REDO**: Re-apply a reverted edit

The edit history survives a page reload and is cleared by NEW SONG, LOAD SONG, DEMO SONG, and RESET.

### Export Capabilities

Application supports several export formats. Each format can target the full song, a single pattern (current playlist position), or a single instrument.

**DOSOUND Assembly (DATA):**

- Native Atari ST format
- `dc.b` directive stream
- XBIOS compatible
- 68k assembly integration
- Three strategies: simple, complex, tight

**Register Dump (DUMP):**

- Raw **YM 2149** register states
- Debug-friendly format
- Step-by-step register changes
- Timing information included

**Binary Export (BIN):**

- Raw DOSOUND command stream
- Minimal file size
- Direct memory usage
- Performance optimized

**VGM Format:**

- Video Game Music standard format
- Universal chiptune compatibility
- Loop point support via song `loop` field
- Chip clock and frame rate recorded in VGM header
- Wait commands adapted to frame rate (0x62 for 60 Hz, 0x63 for 50 Hz, 0x61 for other rates)

**MAX Format:**

- MAX specification v1.7 chunk-based binary format
- Info chunks for song metadata
- Chip setup chunk recording frame rate and chip clock
- Stream definition chunk with compression info
- Three strategies: simple (RAW8 dump, 14 bytes per frame), complex (REG7 differential stream with single-byte frame delimiters), tight (REG7 stream with coalesced multi-frame delays)
- ZX0 compression with 1024-byte ring-buffer window applied to all strategies
- All 14 YM2149 registers (R0 through R13) captured per frame

**WAV Audio:**

- 44.1kHz 16-bit mono PCM
- Software YM2149 simulation including noise LFSR
- Samples per tick derived from song frame rate (882 at 50 Hz, 735 at 60 Hz)
- Frequency calculation uses song chip clock
- Cross-platform playback
- Mastering ready

**Export Strategies:**

- **SIMPLE DUMP**: All registers every frame
- **COMPLEX DUMP**: Changed registers only
- **TIGHT DUMP**: Maximum packing - coalesced delays, changed tone bytes only, audible-keyed mixer writes

### Advanced Features

**MIDI Support:**

- MIDI input for live recording and playback
- MIDI output for external synthesizer playback
- Input and output device selection dropdowns
- Input and output enable/disable toggles
- Ignore volume toggle for input and output (default: on)
- Channel mapping and program change support
- Per-instrument MIDI configuration: channel and program assignment
- Real-time input and output event monitors
- Device refresh button
- All settings persist to localStorage

**Debug Mode:**

- Detailed error reporting
- Performance monitoring
- Register state inspection
- Playback analysis

**Transposition:**

- Pattern-wide pitch shifting with semitone offset
- Track-specific transposition (current track or all tracks)
- Instrument scope targeting (all instruments or selected only)
- Playlist scope targeting (current position or entire song)
- Semitone range: -99 to +99
- Quick buttons: octave down (-12), note down (-1), note up (+1), octave up (+12)
- Result summary showing patterns affected, notes changed, and notes clipped at range limits

**Pattern Utilities:**

- Renumber patterns automatically
- Optimize song structure (removes unused patterns and instruments)
- Remove duplicate patterns
- Compress song data

**Channel Muting and EQ:**

- Channel mute buttons (A-C, or A-F when two chips are enabled) in the EQ panel
- Click a volume bar to toggle mute
- Clicking a volume bar while editing a track keeps the track focused, so keyboard note entry continues immediately
- Real-time volume level display (0-15) per channel
- Mute state persists to localStorage

**Track Paste Modes:**

- Replace: overwrite entire track with clipboard content
- Overwrite All: overwrite all non-empty cells with clipboard content
- Overwrite Empty: only fill empty cells with clipboard content
- Mode selection persists to localStorage

**Per-Instrument Color:**

- Color picker for each instrument
- Color indicators in instrument list
- Track background color toggle (rainbow mode)
- Persists to localStorage

**Real-Time Register Dump Panel:**

- Displays TA, TB, TC (tone registers), VA, VB, VC (volume registers), MX (mixer), NS (noise period)
- Updates every 100 ms during playback
- Click individual values to copy to clipboard
- Click Dump header to copy entire dump as formatted text

**Demo Song:**

- Load built-in demo song via DEMO button
- Demonstrates arpeggio envelopes, percussion, bass, and lead instruments

**About and Changelog:**

- About dialog with application version and runtime information
- In-app changelog viewer
- Built-in manual viewer

**Settings Dialog:**

- Opened with the gear button in the header panel
- **GENERAL**: theme selection, the High Contrast variant, text size scaling (100%, 125%, 150%), and the startup test tone
- **EDITOR**: track backgrounds, cursor and view restore, default paste mode, paste confirmation
- **SOUND**: sound engine selection - **Internal** or the precise **Ayumi** emulation core - plus a Volume slider (0-100% master gain, 100% preserves the current level), a MONO toggle (all channels centred on both stereo sides), a crosstalk slider that crossfades the stereo image toward mono, and the song-data controls: a **Two chips** checkbox stored as the song's `chipCount` (checking it exposes the D/E/F tracks and runs the second engine; unchecking forces the song single-chip even if dormant D/E/F references remain) and per-song stereo mode selects - **Stereo chip** on a single-chip song, **Stereo chip 1** and **Stereo chip 2** on a two-chip song
- The sound controls preview live while the dialog is open - MONO, crosstalk, and volume apply to playing audio immediately, and the Two chips checkbox plus the stereo selects edit the song directly so they reroute playback at once; CANCEL restores the committed MONO/crosstalk/volume values while the song edits remain, as they are track data
- A compact volume slider also sits in the header's right-hand cluster on wide screens, directly before the octave selector - it applies and persists immediately without opening the dialog, and the compact layout hides it; the song title stays centered on the full header width
- OK applies the changes immediately, RESET restores defaults, and SAVE/LOAD exchange a settings file

**Theme:**

- Dark theme (default), light theme, and high contrast variant
- Toggle button in header panel
- Persists to localStorage

**Persistence:**

The following settings persist across sessions via localStorage:

- Theme preference (dark, light, or high contrast)
- Text size scaling
- Sound engine selection (Internal or Ayumi)
- Master volume (0-100%)
- MIDI configuration (input/output enable, device selection, volume ignore)
- Transpose settings (scope, track, instrument, amount)
- Export type and strategy
- Channel mute states
- Track background color toggle
- Instrument octave selection
- Paste track mode
- Debug mode

### Technical Specifications

**Performance:**

- Real-time synthesis at configurable frame rate (50 Hz or 60 Hz)
- Low-latency Web Audio rendering through an AudioWorklet sequencer clock

**File Formats:**

- YAML for human-readable song and instrument storage
- Custom binary formats (BIN, MAX with ZX0 compression)
- VGM standard chiptune format
- WAV 44.1 kHz 16-bit PCM audio

**Compatibility:**

- Web browsers (Chrome, Firefox, Safari, Edge)
- Desktop applications (Windows, macOS, Linux via Electron)
- Mobile responsive design
- Atari ST assembly integration via DOSOUND XBIOS export

**Development:**

- React 19 + TypeScript
- Web Audio API for real-time synthesis
- Zustand for state management
- Vite build system
- Electron desktop wrapper
- Vitest test runner
- Playwright end-to-end tests

## Core Concepts

This section describes core concepts used by this tool for both musicians and coders.

### Song, Patterns, Line (Playlist), Instruments

A **song** in DOSOUND Tracker is:

- **Metadata** – `title`, `author`, `year`, `speed`, `length` (pattern length).
- **Line (playlist)** – which pattern plays on each of the three channels per song line.
- **Patterns** – step lists that can be assigned to channel A, B, or C.
- **Instruments** – envelopes and mode settings describing how a note evolves over time.

Conceptually:

- **Patterns** = musical phrases.
- **Line (playlist)** = arrangement (which pattern plays where on channels A/B/C).
- **Instruments** = sound design.

### Time and Speed

Three clocks matter:

- **Replay rate (frame rate)**: configurable per song. 50 Hz (PAL, Atari ST default) → one tick = 20 ms. 60 Hz (NTSC) → one tick = 16.66 ms. Toggle in the Song information panel.
- **Chip clock**: configurable per song. 2 MHz (YM2149 default) or 1 MHz (AY-3-8910 range). Affects pitch: at 1 MHz, period values are half of the 2 MHz values for the same note. Toggle in the Song information panel.
- **Tracker speed** (`speed`): how many ticks per **row** in a pattern.

Rules (from the implementation):

- `speed` is clamped to **even** values (2, 4, 6, …).
- **Envelope steps** advance every **2 ticks** (40 ms at 50 Hz, 33.33 ms at 60 Hz).

Approximate pattern duration:

- Let `S` = `speed`, `L` = `length` (rows per pattern), `R` = frame rate (50 or 60).
- One row lasts `S * (1000 / R) ms`.
- One pattern lasts `L * S * (1000 / R) ms`.

Example:

- `speed: 4`, `length: 64`, `frame: 50` → `64 * 4 * 20 ms = 5120 ms ≈ 5.12 s` per pattern.
- `speed: 4`, `length: 64`, `frame: 60` → `64 * 4 * 16.66 ms = 4266 ms ≈ 4.27 s` per pattern.

The music will still be faster than your loader.

## Anatomy of a Song File

A song is written in human friendly **YAML** format.

Full format details live in `docs/FORMAT.md`. This section is a **gentle version** aimed at usage, not validation.

### Song Root

Conceptually:

- `title`: Optional; defaults to something generic if you forget.
- `author`: Optional; defaults to a placeholder.
- `year`: Optional; defaults to current year if missing. Range 1980-2030.
- `speed`: Required. Positive integer, forced to **even** and at least **2**. Range 2-255.
- `length`: Required. Pattern length, clamped to **4..256** rows.
- `loop`: Optional. 0‑based playlist index where playback loops (for exports that support looping).
- `frame`: Optional. Replay rate in Hz. Supported values: `50` (default) or `60`.
- `clock`: Optional. Chip clock in Hz. Supported values: `2000000` (2 MHz, default) or `1000000` (1 MHz).
- `chip`: Optional. Chip type: `"YM"` (YM2149, default) or `"AY"` (AY-3-8910 family).
- `stereo`: Optional. Per-chip channel placement for live playback and previews - `one` sets chip 1's mode and `two` sets chip 2's. Each accepts `L` (all left), `R` (all right), `C` (all centre), or an `ABC` permutation naming which channel sits left, centre, and right (`ABC` = first channel left, second centre, third right; `BAC`, `CAB`, etc. cover the rest). Without it a single-chip song plays centred while a two-chip song defaults to chip 1 left and chip 2 right. The Settings SOUND category also offers a MONO toggle (all channels centred) and a crosstalk slider that bleeds the stereo image toward mono.
- `line`: Required list of rows (arrangement).
  - Loader also accepts the legacy key `playlist`.
- `pattern` / `patterns`: Required list of pattern definitions.
- `instrument` / `instruments`: Required list of instruments.

If you mess something up, the loader will attempt to rescue your tune instead of throwing it into the nearest bit bucket.

### Arranging Patterns in Tracks

Music progression is stored as an **order list** in `song.line`.

Each entry in `line` chooses which pattern plays on each **YM 2149** channel for the next `length` rows:

- `A`: pattern number for channel A.
- `B`: pattern number for channel B.
- `C`: pattern number for channel C.

Pattern numbers are **quoted hex strings** like `"00"`, `"1A"`, `"3F"`.

Use `"--"` to mean “no pattern events on this channel for this segment”. This does not automatically stop sound; it simply leaves the channel unchanged (so a previously triggered note may keep playing until it is replaced or released).

### Monotrack Note Data

A pattern is a **single list of steps** (one lane of note events). The same pattern can be assigned to `A`, `B`, or `C` in the order list.

A pattern definition contains:

- `number`: pattern ID.
- `name`: optional.
- `step`: the row list (can be shorter than `length`).

#### Step Building Blocks

Each step describes what changes on that row. If a field is missing, the previous state continues.

- **`note`** – like `"C-3"` or `"C#4"`.
  - Format: `NOTE` + optional `#` + `-` + `OCTAVE`.
  - Examples: `C-3`, `D#2`, `G-5`.
- **`instrument`** – hex string like `"00"`, `"1A"`, `"FF"`. Defaults to `"00"`.
- **`volume`** – optional per‑row **volume nibble** (0..15) for this channel.
  - Can be number (**3**, **15**) or string (`"C"`, `"0C"`, `"$0C"`).
- **`wait`** – an empty row (no new note event).
  - `wait: true` → one empty row.
  - `wait: N` (N>0) → **N consecutive empty rows**.
  - Legacy key `space` is accepted as an alias.
- **`off`** – key release / note‑off.
  - `off: true` → release on this row.
  - `off: N` → **N consecutive releases** (expanded by the loader).
  - `note: "OFF"` is also accepted.

#### How Steps Expand

When loading YAML, the loader turns the `step` list into a fixed‑length pattern of `length` rows:

1. It **expands shorthand runs**:
   - `wait: N` → N empty rows.
   - `off: N` → N release rows.
   - If `volume` is present alongside `wait: N` / `off: N`, that volume value is copied into each expanded row.
2. It parses each row:
   - `note: "X-Y"` → parsed into note + octave.
   - `instrument` missing on a note row → `"00"`.
   - `volume` → parsed to 0..15 if possible.
3. If `step` has fewer than `length` rows, the remaining rows are treated as empty (`wait`).

## Instruments: Your Tiny Synthesizers

An **instrument** describes how a note evolves over time on the **YM 2149**. It contains **envelopes** for volume, pitch, noise, and mode.

Internally, an instrument has:

- `id` – hex slot index `00..FF`.
- `name` – label (optional, but friends don't let friends leave this empty).
- `base` – base key, e.g. `"C-4"`.
- `octave` – base octave for some exports.
- `sustain` – optional sustain index in the envelope (0‑based).
- `volume[0..31]` – 0..15 loudness per step.
- `shift[0..31]` – semitone offsets (approx. -24..+24).
- `pitch[0..31]` – raw divider delta, "vibrato / slide" in divider units.
- `noise[0..31]` – 0..31 noise period per step.
- `mode[0..31]` – 0 = tone, 1 = noise, 2 = tone+noise.

In YAML, each instrument element (inside `song.instrument` or `instrument.instrument`) looks like:

- `number`: hex slot index string, e.g. `"00"`, `"1A"`.
- `name`, `base`, `octave`, `sustain`.
- `volume`, `shift`, `pitch`, `noise`, `mode`: each is a **short list**; loader expands to **ENVELOPE_LENGTH = 32** steps.

### Volume Envelope (Loudness over Time)

- Values: **0..15** (hex `0x0..0xF`).
- Step 0 → note start; higher = louder.
- Each step is held for **40 ms** (2 ticks).

Typical shapes:

- **Pluck:** `[15, 12, 8, 4, 0]` – fast decay.
- **Pad:** `[8, 9, 10, 10, 9, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 0]` – gentle fade.
- **Perc hit:** `[15, 10, 4, 0]` – clicky and short.

The loader will extend the envelope to 32 steps by **repeating the last value**. Exporters stop early if your song does not need the full length.

### Arpeggio Envelope (Chords in One Channel)

- Values: **semitone offsets** relative to the played note.
- Range (from `constants/music.ts`): `ARPEGGIO_MIN = -24`, `ARPEGGIO_MAX = 24`.
- Positive values move pitch up, negative move down.

Examples:

- **Octave arp:** `[0, 12, 0, 12, ...]` → toggles between root and octave.
- **Major triad cycle:** `[0, 4, 7, 4, 0, ...]`.
- **Seventh stabs:** `[0, 4, 7, 10, 7, 4, 0, ...]`.

At each envelope step, the exporter computes:

- `frequency = baseFrequency * 2^(arpeggio/12)`.

This is how the tracker creates the illusion of full chords in a single square‑wave channel. SID fans call this cheating; we call it **optimal use of available resources**.

### Pitch Envelope (Fine Bends & Slides)

- Values: integers in range `PITCH_MIN = -128` to `PITCH_MAX = 128`.
- Applied directly to the **YM 2149** divider** (`period = (period - pitchDelta) & 0x0FFF`).

Use cases:

- **Portamento down:** gradually decreasing pitch envelope (small positive deltas reduce divider → raise pitch; negative deltas increase divider → lower pitch). See example instruments like `Slide Down` / `Slide Up` in `Arp_Loop.yaml`.
- **Vibrato:** oscillating pattern like `[0, 2, 0, -2, 0, 2, 0, -2, ...]`.

Rule of thumb:

- Small values (±1..±10) = subtle.
- Large values (±30..±100) = sci‑fi divebomb, intro to a demo, or _"I broke the tune on purpose"_.

### Noise Envelope (Percussion Texture)

- Values: `0..31` (`NOISE_MAX = 0x1F`).
- Higher values produce **faster / noisier** sounds.

Example uses:

- **Hi‑hat:** noise starts high and quickly drops to 0.
- **Snare:** mid noise that decays while volume also decays.
- **Kick with click:** noise at the beginning only.

### Mode Envelope (Tone / Noise / Both)

Per envelope step, the **mode** controls the **YM 2149** mixer bits for a channel:

- `0` → **tone only** (melodic).
- `1` → **noise only** (percussive).
- `2` → **tone + noise**.

Examples:

- Pure lead: `mode: [0]`.
- Hi‑hat: `mode: [1, 1, 1, 0]` (noise that switches to silence at end).
- Snare: `mode: [1, 0, 1, 1, 1, 1, 1, 1, 0]` (complex mix of tone+noise).

The exporter uses these values to set bits in register `R7` (mixer), per channel.

### Sustain Point

`sustain` is an optional **0‑based envelope index**.

- While a note is held, if the envelope step reaches `sustain`, it **stays there**.
- A note‑off (`off: true` in the pattern) marks the channel as **released**, and then the envelope continues advancing beyond the sustain index until the end.

This allows you to:

- Build **loop‑sounding** sustained notes without manually repeating values.
- Control **release tails** accurately.

Internally, the export logic:

- Freezes the envelope at `sustain` while not released.
- Once released, it increments steps on every second tick until the end of the envelope.

## Writing Patterns Like a Tracker Person

You can either use the UI or edit the YAML directly. This section focuses on the **musical meaning** rather than every key combo.

### Notes, Rests, and Offs

Symbols (conceptually):

- `C-3` – play C in octave 3 with the selected instrument.
- `---` – no event (space; continue whatever is already sounding).
- `===` – explicit note‑off: stop or release the current note.
  - In the tracker, **SHIFT + SPACE** writes `===` at the cursor, and pressing it again on a note‑off position clears the row.

In YAML steps:

- `note: "C-3"` → triggers the note.
- `wait: true` or `wait: N` → rest(s).
  - Legacy `space` is accepted.
- `off: true` or `off: N` → note‑off(s).
  - `note: "OFF"` is also accepted.

### Per‑Row Volume Column

Each pattern line can have an optional `volume` nibble (0..15). This acts as a **multiplier** on the instrument's volume envelope.

- Internally, the exporter computes:
  - `effectiveVolume = floor( instrumentVolume * volumeNibble / 15 )`.
- `volume: 15` → no change.
- `volume: 8` → roughly half.
- `volume: 0` → silence on that channel for this note.

Use cases:

- Accents: make some hits louder than others.
- Swell inside a pattern: gradually raise `volume` from 4 → 15.
- Quick mutes: `volume: 0` without changing the instrument.

### Example: Simple Bass Pattern

Imagine a 16‑row pattern (length = 16) with a simple bass every 4 rows:

- Rows 0, 4, 8, 12: `C-2` with instrument `01`.
- Everything else: wait.

The tracker will expand `wait: 3` etc. to fill up the remaining rows. You can then reuse this pattern across multiple line entries on different channels.

### Example: Melody + Bass + Drums

Strategy:

- **Pattern `00`** – lead/melody.
- **Pattern `01`** – bassline.
- **Pattern `02`** – drums.

Line (playlist):

- Row 0: `A: "00", B: "01", C: "02"`.
- Row 1: `A: "00", B: "01", C: "02"` (repeat or use other pattern IDs).

You can later swap `02` with a different drum pattern ID to get instant variations without touching the melody.

## Composer Workflow: From Idea to Finished Tune

### Step 1 – Choose Speed and Length

- Recommended starting values:
  - `speed: 4` (quite common for a moderate tempo).
  - `length: 64` (classic tracker pattern length).
- For faster songs, try `speed: 2`.
- For slower ones, `speed: 6` or `8`.

Don't worry about precise BPM at first. You are writing for a **YM 2149**, not for a metronome festival.

### Step 2 – Design a Few Instruments

Start with:

- **01 – Bass**
  - Volume: short decay.
  - Mode: tone only.
- **02 – Lead**
  - Volume: longer decay.
  - Arpeggio: optional chord movement.
- **03 – Kick**
  - Volume: tight exponential decay.
  - Noise: spike at the beginning.
  - Mode: noise+tone.
- **04 – Snare / Hat**
  - Volume: very short.
  - Noise: medium or high.
  - Mode: noise.

Use the on‑screen envelope views to sculpt the curves. If it looks like a ski slope, it will probably sound like one.

### Step 3 – Write a Bass Pattern

- Start with Track A in a blank pattern.
- Lay down a root note on row 0 (`C-2` with instrument 01).
- Add more hits every 4th or 8th row.
- Use the volume column to accent the first beat of each bar.

Seriously, a nice bass can carry half the track while you think about the melody.

### Step 4 – Add Melody and Harmonies

- New pattern for your lead.
- Use higher octaves and different instrument.
- Consider simple arpeggios first: repeating triads and scales.

### Step 5 – Drums and Percussion

- One pattern for kick + snare.
- Another for variations or fills.
- Add hi‑hat patterns with shorter, noisier instruments.

If your drums sound like a broken printer, you're close.

### Step 6 – Build the Playlist

- Start with a small set of rows, e.g. 8–16 playlist entries.
- Arrange intro, verse, chorus by selecting pattern IDs for each track.
- Use special playlist rows for breaks by leaving some tracks as `"--"`.

Remember: the playlist is cheap. Patterns are reusable. Go wild.

### Step 7 – Looping

- Set `loop` to the 0‑based index in the playlist where you'd like the song to loop.
- Exports that support looping (e.g. VGM) will mark this loop accordingly.

If you want a tune that never ends, set the loop somewhere before your sanity does.

### Step 8 – Export and Listen Outside the Editor

Use the UI commands corresponding to:

- **SAVE SONG** – YAML.
- **SAVE INST** – single instrument YAML.
- **EXPORT** – opens the Export dialog where you pick:
  - What: **Song**, **Pattern (current playlist position)**, or **Instrument (current)**.
  - Strategy: **SIMPLE DUMP**, **COMPLEX DUMP**, or **TIGHT DUMP**.
  - Format: **DATA**, **DUMP**, **BIN**, **VGM**, **MAX**, **WAV**, **MOD**, **MIDI**.

The strategy matters only for some formats: under the song and pattern scopes it drives DATA, BIN, VGM, and MAX (for VGM only **TIGHT DUMP** differs, and for MAX it selects the stream format), while under the instrument scope only MAX uses it. DUMP, WAV, MOD, and MIDI always ignore the strategy selection.

Then:

- Play the WAV on your favourite player.
- Put the assembly into your Atari ST project and call DOSOUND.

If it sounds good on tiny PSG, it'll sound legendary everywhere else.

## Technical Deep Dive: How Export to DOSOUND Works

This section is especially for **coders** (but musicians can peek to impress their local assembler wizard).

### Internal Simulation

The core export function (`exportToAssembly`) does this:

1. **Initialize registers**:
   - Mixer (`R7`) = `0x38` (tones enabled, noise off by default for all channels in this tracker's mapping).
   - Volumes (`R8`, `R9`, `R10`) = 0.
2. For each **line (playlist entry)** and **pattern row**:
   - Determine the note (if any) for each channel.
   - On the first tick of a row:
     - Detect new notes vs. note‑offs.
     - Apply **sustain** logic for instruments.
     - Update per‑channel **volume modifier** from the pattern line's `volume` (if provided).
   - Apply instrument envelopes:
     - Volume, arpeggio, pitch, mode, noise.
     - Compute a `toneMeta` helper for nicer `TA` comments.
   - Advance envelope step every **2 ticks** (40 ms) per active note.
3. For each relevant frame (usually every 2 ticks), capture:
   - The current **register map**.
   - Line index and tick index.
   - Tone metadata (note + pitch delta).
4. Pass the collected frames into `formatFramesToAssembly`.

Result: a list of frames each representing the **YM 2149** state at a given **DOSOUND tick**.

### DOSOUND Command Stream

In DOSOUND format (see classic Atari ST docs), commands are typically encoded as:

- **Register write**: two or more bytes.
- **Delay**: special command using `$FF` followed by a delay count.
- **End**: `$FF, 0`.

DOSOUND Tracker follows this convention in assembly export:

- `dc.b $reg, $value` for register writes.
- `dc.b $FF, N` for **delay N frames** (at the song's configured frame rate).
- `dc.b $FF, 0` at the end → **STOP marker**.

The following example illustrates this, with comments such as `TA D-4`, `VA`, etc.

```assembly
music:

    ; === LINE 00 ===

    ; --- PART 00 ---

    dc.b $7,$1c       ; MX T+T+N
    dc.b $1,$1,$0,$aa ; TA D-4
    dc.b $8,$C        ; VA
    dc.b $9,$0        ; VB
    dc.b $A,$0        ; VC
    dc.b $ff,1        ; DL 2
    dc.b $8,$8        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$4        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$2        ; VA
    dc.b $ff,1        ; DL 2

    ; --- PART 01 ---

    dc.b $1,$1,$0,$1c ; TA A-4
    dc.b $8,$C        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$8        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$4        ; VA
    dc.b $ff,3        ; DL 4

    ; --- PART 02 ---

    dc.b $1,$0,$0,$d5 ; TA D-5
    dc.b $8,$E        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$A        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$6        ; VA
    dc.b $ff,3        ; DL 4

    ; --- PART 03 ---

    dc.b $1,$1,$0,$aa ; TA D-4
    dc.b $8,$C        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$8        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$4        ; VA
    dc.b $ff,3        ; DL 4

    ; --- PART 04 ---

    dc.b $1,$1,$0,$1c ; TA A-4
    dc.b $8,$C        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$8        ; VA
    dc.b $ff,1        ; DL 2
    dc.b $8,$4        ; VA
    dc.b $ff,3        ; DL 4

    ; === END OF SONG ===

    dc.b $8,$0        ; VA
    dc.b $9,$0        ; VB
    dc.b $A,$0        ; VC

    dc.b $ff,0
```

With the **COMPLEX DUMP** and **TIGHT DUMP** strategies, only **changed registers** are written to keep the output small.

### Export Strategies: Simple vs Complex vs Tight

In the UI this is chosen as **Strategy** in the Export dialog.

- **SIMPLE DUMP** (`strategy: simple`):
  - Writes all relevant registers for every exported frame.
  - Easier to debug, larger output.
- **COMPLEX DUMP** (`strategy: complex`):
  - Tracks the last written register values.
  - Writes only registers that **changed** since the previous frame.
  - Inserts markers between playlist positions.
  - Forces tone registers (`R0..R5`) to be rewritten after markers so every playlist line starts well‑defined.
- **TIGHT DUMP** (`strategy: tight`):
  - Same register-diff approach with tighter packing.
  - Merges consecutive delay commands to reduce size, splitting runs longer than 256 frames so every delay count fits one byte.
  - Emits only the changed byte of a tone-period pair (`dc.b $00,$ll` or `dc.b $01,$hh` instead of the four-byte pair).
  - Skips mixer writes that only change the enable bits of silent (volume 0) channels.
  - Does not force tone-register rewrites after playlist-position markers.
  - Splits merged delays into commands of at most 256 frames so every delay count fits one byte.
  - Silences only the channels not already muted at the end of the stream.

In both cases, the stream ends by silencing channels (volumes to 0) and appending `dc.b $FF,0`.

### Binary Export

Export format **BIN** is implemented as:

1. Call `exportToAssembly(song, strategy)`.
2. Parse every `dc.b` line and extract `$XX` tokens.
3. Pack them into a `Uint8Array` of raw bytes.

This binary is exactly what a DOSOUND routine expects as its command stream.

### Register Summary

Relevant **YM 2149** registers used:

- `R0, R1` – Tone period channel A.
- `R2, R3` – Tone period channel B.
- `R4, R5` – Tone period channel C.
- `R6` – Noise period.
- `R7` – Mixer (enable/disable tone+noise per channel).
- `R8, R9, R10` – Volumes for A/B/C.
- `R11, R12` – Envelope period (fine and coarse).
- `R13` – Envelope shape.

In DOSOUND assembly export, envelopes are emulated in software and only tone, noise, mixer, and volume registers are written. In MAX export, all 14 registers (R0 through R13) are captured per frame.

## Have You Played ATARI Today?

This section assumes you already know how to:

- Assemble 68k code.
- Call XBIOS / DOSOUND or your own replay routine.

### Basic Workflow

1. In DOSOUND Tracker, use **EXPORT** to produce e.g. `music.s`.
2. Add `music.s` to your project and assemble it.
   - It defines a label like `music:` at the start of the data stream.
3. In your 68k code:
   - Call the DOSOUND function (via XBIOS or your own player) with the address of `music`.
   - The player processes the stream of register writes and delays until the stop marker.

Check your preferred Atari ST documentation for the exact function signature of DOSOUND or your playback routine. The important part is: **you pass a pointer to this `dc.b` stream**. When you start playback, it runs until `$FF,0`.

### Memory & Performance Tips

- Always use **complex dump mode** for release builds:
  - Smaller data.
  - Fewer register writes per frame.
- Group songs and sound effects:
  - Many short SFX can share instruments or patterns.
- Use volume‑based optimization:
  - When a channel is silent (volume 0) and stays that way, exports avoid wasting data on that channel.

If your demo still runs too slowly, it's not the music's fault. It's your 3D routine.

### Manual Tweaks to Exported Assembly

Because the export format is human‑readable assembly, you can:

- Rename the label from `music` to something else if your codebase demands.
- Split the data into sections (intro, loop) manually.
- Insert your own comments.

However, be careful when hand‑editing the **`$FF` delay commands** or register sequences, or you'll create mysterious "why is channel B screaming forever?" bugs.

## Steal My Instrument

At any time you may hit **RESET** button so default song will appear.

Sniff over instrument list. You may find examples that demonstrate:

- Use of **arpeggio envelopes** to build rich leads.
- Typical **kick, snare, and hi‑hat** configurations.
- Bass instruments with different volumes and base notes.
- Slide‑up and slide‑down FX using **pitch envelopes**.

If your own instruments start looking similar, congratulations: you've just reverse‑engineered the sound of the project.

## Troubleshooting & FAQ

### My Tune Is Too Quiet / Too Loud

- Check **per‑row volume**:
  - Are many rows using low `volume` nibble values like 3 or 4?
- Check **instrument volume envelope**:
  - If top values are like 5–7, it'll sound subtle.
  - Try raising peaks to 12–15.

### Notes Don't Stop When I Expect

- Ensure you actually send **note‑offs** (`off: true` in steps, or `===` in pattern view) when using **sustain**.
- Without sustain, note‑off rows will immediately set channel volume to 0.

### Exported Data Sounds Different from Live Playback

- Make sure the **song speed** matches your expectation; exports use the same logic as playback.
- Remember that **envelopes advance every 2 ticks**; extremely short notes may not traverse much of the envelope.
- Check that you did not accidentally set huge **pitch envelope** values.

### My Atari ST Crashes When Starting the Music

- Confirm that the **address** passed to DOSOUND points to the beginning of the exported data (`music:` label).
- Make sure the code is assembled and linked correctly into your program.
- Ensure that the memory region holding the music data is not overwritten by your own code or stack.

### Why Is Hex Everywhere?

Because music is a story in hexadecimal.

And it looks cooler in screenshots.

## Closing Words

DOSOUND Tracker is a love letter to:

- The **YM 2149**,
- The **Atari ST**,
- And everyone who ever thought, _"I can do better than this sample pack."_

Use this manual as a **field guide**:

- Composers: think in patterns and envelopes.

- Coders: think in registers and delays.

When both sides meet, what comes out of the monitor speakers is more than the sum of 16 volume levels and a few random bits of noise.

Now go write something that will make modern hardware jealous of 1985 silicon.
