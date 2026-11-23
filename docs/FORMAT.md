# Data Format Reference

This document describes the data formats produced by the following commands:

- `SAVE SONG`
- `SAVE INST`
- `COPY TRACK`
- `EXPORT DATA`
- `EXPORT DUMP`
- `EXPORT BIN`
- `EXPORT MAX`
- `EXPORT VGM`
- `EXPORT WAV`
- `EXPORT MOD`
- `EXPORT MID`
- `SAVE MIDI CONFIG`

Examples of the YAML formats can be found under:

- `src/assets/song/song.yaml`

Every YAML format below is a byte-level emission contract: the same in-memory data must produce the same text. The emitted output of each saver is pinned against golden files by `test/utils/yaml/yamlEmission.test.ts` (see `TESTING.md`).

## SAVE SONG

### Output file

- Text format: **YAML**.
- Typical extension: `.yaml`.
- Root key: `song`.
- This is the format consumed by `LOAD SONG` via `parseSongFromYaml`.

### Root structure

```yaml
song:
  title: 'Title' # optional string
  author: 'Author' # optional string
  year: 2025 # optional integer
  speed: 6 # required, positive integer (clamped and forced even)
  length: 64 # required, pattern length in rows (4..256)
  loop: 0 # optional, 0-based playlist index
  chip: 'YM' # optional, chip type: YM or AY (default "YM")
  chipCount: 2 # optional, chip count 1 or 2 (default: derived from D/E/F references)
  frame: 50 # optional, replay rate in Hz (default 50)
  clock: 2000000 # optional, chip clock in Hz (default 2000000)
  stereo: # optional stereo output settings
    one: 'ABC' # optional chip-1 mode: L, R, C, or an ABC permutation
    two: 'CAB' # optional chip-2 mode (two-chip songs): L, R, C, or an ABC permutation
  line: [...] # required playlist list (or `playlist` alias when loading)
  pattern: [...] # required list (or `patterns` alias when loading)
  instrument: [...] # required list (or `instruments` alias when loading)
```

Loader rules (from `parseSongFromYaml`):

- Input text larger than `MAX_IMPORT_BYTES` (1 MiB) is rejected before parsing.
- Run-length counts (`wait`, `space`, `off` numerics) expand only up to the remaining pattern length - counts beyond capacity are truncated.
- `title`, `author`: string values load trimmed of surrounding whitespace - empty or missing → defaults.
- `speed`: invalid or ≤0 → defaults to 6, then clamped to ≥2 and forced even.
- `length`: invalid → defaults to `PATTERN_LENGTH` (64), then clamped to `[4, 256]`.
- `loop`: numeric or numeric string - clamped to `[0, playlist.length-1]` - otherwise `null`.
- `chip`: missing or non-string → defaults to `"YM"` - string values are trimmed and uppercased. Supported values are `YM` (YM2149) and `AY` (AY-3-8910 family); an unsupported value is kept on the song and raises the import warning.
- `chipCount`: missing → the effective count derives from content - `2` when any playlist entry references a pattern on `D`/`E`/`F`, otherwise `1`. An explicit `1` or `2` (number or numeric string) wins over the derivation; other values fall back to the derivation.
- `frame`: missing or non-numeric → defaults to `50` - numeric values are floored to integers.
- `clock`: missing or non-numeric → defaults to `2000000` - numeric values are floored to integers.
- `stereo`: missing or malformed → absent. A mapping carries optional `one` and `two` mode keys. Each value is trimmed and uppercased; only `L`, `R`, `C`, and the six `ABC` permutations are accepted - anything else drops that key. Legacy `layout` and `A`-`F` pan members are ignored.

Each mode token resolves to three channel pans on the 0..1 scale: `L` all-left, `R` all-right, `C` all-centre, and an `ABC` permutation places its letters into the left, centre, and right slots in order (`ABC` = first channel left, second centre, third right). `one` feeds channels A-C and `two` feeds D-F. A missing `stereo` node - or a missing `two` key on a two-chip song - resolves to the chip-count default: centred for a single-chip song, chip 1 left and chip 2 right for a two-chip song.

Saver rules (from `buildSongYamlForExport`):

- `title` and `author` are written only when non-empty after trimming, and the stored value is trimmed of surrounding whitespace.
- `chip`, `frame`, and `clock` are always written. `chip` is normalised to uppercase (default `"YM"`). `frame` defaults to `50` when missing. `clock` defaults to `2000000` when missing.
- `chipCount` is written whenever the song carries an explicit value - `2` for two-chip songs and `1` when a song is forced single-chip despite D/E/F references; a song with no explicit value and no second-chip references emits no `chipCount` key.
- `stereo` is written only when the song carries stereo settings - `one` and `two` are emitted only when set.
- The saver emits `line`, `pattern`, and `instrument` lists only. `playlist`, `patterns`, `instruments`, `steps`, `lines`, `space`, `off`, and `arpeggio` are loader-accepted input aliases and never appear in emitted output.

### Stereo output

The `stereo` node is a live-render property: it places each channel in the stereo field during real-time playback and instrument previews. It never changes the exported data - the assembly, binary, dump, VGM, and MAX exports carry the same YM2149 register stream regardless of pan, the WAV export renders the same mono mixdown, and the MOD and MIDI exports carry no pan data.

The mode vocabulary is fixed: `L`, `R`, and `C` wire all three of a chip's channels to one side, and the six `ABC` permutations cover every assignment of the chip's channels to the left, centre, and right slots. The same tokens serve both chips - on chip 2 they address its channels D, E, and F positionally. The app-level MONO setting overrides every mode to centre, and the CROSSTALK setting crossfeeds the summed stereo bus independently of the song's modes.

### Playlist

Shape of each playlist row:

```yaml
song:
  line:
    - A: '00' # pattern ID used for track A
      B: '01' # pattern ID used for track B
      C: '02' # pattern ID used for track C
      D: '04' # optional, pattern ID used for track D (chip 2)
      E: '05' # optional, pattern ID used for track E
      F: '06' # optional, pattern ID used for track F
    - A: '03' # B-F omitted → treated as "--"
```

- The loader also accepts `playlist` as an input alias for `line`.
- `A`-`F` values should be strings (pattern identifiers such as `"01"`, `"1A"`). `D`/`E`/`F` appear only on two-chip songs; channels `A`-`C` belong to chip 1 and `D`-`F` to chip 2.
- Loader behaviour:
  - For each entry `e`:
    - `trackA = typeof e.A === 'string' ? e.A : '--'`.
    - Same for `B`/`C`/`D`/`E`/`F`.
  - An empty row (`- {}`) is valid and means all tracks are `"--"`.

### Patterns list

Each pattern node has:

```yaml
- number: '01' # pattern ID (string recommended)
  name: 'Pattern 01' # optional, written only when different from the default
  step: [...] # step list; loader also accepts `steps` or `lines`
```

- `number`:
  - If non-empty string → used as pattern ID (uppercased internally).
  - Otherwise loader assigns a hex string ID based on index.
- `name`:
  - Optional - defaults to `"Pattern ${number}"` if missing.
  - The saver writes `name` only when it differs from that generated default.
- `step` / `steps` / `lines`:
  - List of step objects (see below). The saver always writes `step` - `steps` and `lines` are loader-accepted aliases.

### Pattern steps

Each logical row in `trackA` is encoded as a **step** with these fields:

- `note: string` (optional)
  - Note in `C-4` or `C#4` style (dash before octave unless there is `#`).
- `instrument: string` (optional)
  - Instrument number (e.g. `"00"`, `"1A"`) - string values load trimmed and uppercased, an optional leading `$` is stripped, and a one-character hex id pads to two digits.
- `wait: boolean | number` (optional)
  - `true` → single empty row.
  - integer `N > 0` → run of `N` consecutive empty rows.
- `off: boolean | number` (input only)
  - `true` → explicit key-release row - integer `N` → run of `N` key-release rows. The saver never emits `off` - key-release rows are written as `note: 'OFF'`.
- `space: boolean | number` (input only)
  - Loader-accepted alias for `wait`.
- `volume: number | string` (optional)
  - Per-row volume nibble (0..15). Strings may be decimal or hex (optionally with `$` prefix) and are parsed by `parseVolumeNibble`.

Saver (`saveSong`) behaviour for each row:

- No note and no volume → `{ wait: true }`.
- No note but volume present → `{ wait: 1, volume: V }`.
- Note-off row → `{ note: 'OFF' }`.
- Note row → `{ note: "C-4", instrument: "01", [volume] }`.

Then it:

1. Trims trailing pure-wait steps (only `wait: true`).
2. Compresses runs:
   - Pure waits: `wait: N`.
   - Volume-only rows with `wait: 1` and `volume` set, no other keys:
     - Single row → `{ volume: V }`.
     - Run of N>1 with same V → `{ wait: N, volume: V }`.

Loader behaviour:

- Expands compressed runs (`wait: N`, `space: N`, and `off: N`, with or without `volume`).
- A bare `volume`-only node (`{volume: V}` with no `wait`, `space`, `off`, or `note` sibling) expands like `wait: 1` carrying the volume - one empty row keeping the nibble.
- For each expanded step (up to `length`):
  - `off: true` or `note: 'OFF'` → internal key-release (`note: '===', octave: 0, instrument: '00'`).
  - `wait: true` or `space: true` → empty cell.
  - `note` string → parsed via `parseBaseKey` into `note` + `octave`.
  - `instrument` missing/blank → defaults to `"00"`.
  - `volume` → parsed and clamped to nibble 0..15 if valid.

### Instruments list

Each instrument node has:

```yaml
- number: '00' # instrument ID (string recommended)
  name: 'Bass' # optional
  base: 'C-3' # optional base key
  octave: 1 # optional, clamped
  sustain: 8 # optional, >=0 integer index
  color: '#abc' # optional 3-digit hex color
  volume: [...] # required envelope (trimmed)
  shift: [...] # optional envelope (loader also accepts `arpeggio`)
  pitch: [...] # optional envelope
  noise: [...] # optional envelope
  mode: [...] # optional envelope
  midi: # optional MIDI configuration
    channel: 1 # MIDI channel (1-16)
    program: 0 # MIDI program (0-127)
```

Saver (`saveSong`) rules:

- Always writes `number` and `volume`.
- Writes `name` if non-empty.
- Writes `base` if different from `DEFAULT_BASE_KEY`.
- Writes `octave` if present and not default (clamped to `[MIN_OCTAVE, MAX_OCTAVE]`).
- Writes `shift`, `pitch`, `noise`, `mode` only when their trimmed envelope is not `[]` or `[0]`.
- Writes `sustain` if numeric and `>= 0`.
- Writes `color` if valid 3-digit hex color.
- Writes `midi` if channel or program is set.
- Envelopes are trimmed to remove trailing repetitions of the final value.

Loader (`parseSongFromYaml`) rules:

- `number` interpreted as hex slot index where possible - otherwise index-based fallback. String values load trimmed and uppercased, an optional leading `$` is stripped, and a one-character hex id pads to two digits.
- `base` parsed via `parseBaseKey` and normalized via `formatBaseKey`.
- `octave` read from number or numeric string, then clamped.
- `volume` / `shift` / `pitch` / `noise` / `mode` expanded to `ENVELOPE_LENGTH` values, padding with the last value. The `arpeggio` alias expands with looping semantics.
- `sustain` numeric or numeric string, floored and kept only if `>= 0`.
- `color` normalized to 3-digit hex format.
- `midi` channel/program parsed and clamped to valid MIDI ranges.

## SAVE INST

### Output file

- Text format: **YAML**.
- Typical extension: `.yaml`.
- Root key: `instrument`.
- Contains a single instrument definition, structurally similar to one element of `song.instrument`.

### Root structure

```yaml
instrument:
  type: 'dosound' # required format identifier
  version: 1 # required format version
  name: 'Lead' # optional
  base: 'C-4' # optional
  octave: 2 # optional
  sustain: 5 # optional
  color: '#abc' # optional 3-digit hex color
  volume: [...] # required envelope
  shift: [...] # optional envelope (loader also accepts `arpeggio`)
  pitch: [...] # optional envelope
  noise: [...] # optional envelope
  mode: [...] # optional envelope
  midi: # optional MIDI configuration
    channel: 1 # MIDI channel (1-16)
    program: 0 # MIDI program (0-127)
```

Behaviour:

- Saver (`saveInstrument`) trims and writes fields with the same rules as `SAVE SONG` instruments, but without `number`.
- Loader (`loadInstrument`) expects root `instrument` and applies the imported parameters to the **currently selected instrument slot**, using the same parsing rules as above.
- Includes `type: "dosound"` and `version: 1` fields for format identification.

## COPY TRACK

### Output data

- Text format: **YAML**.
- Destination: **system clipboard** (not a file).
- Root key: `step`.
- Semantics of each step match the pattern step format used in `SAVE SONG`.

### Clipboard structure

```yaml
step:
  - note: 'C-4'
    instrument: '00'
  - wait: 3
  - note: 'OFF'
  - volume: 12
  - wait: 2
    volume: 10
```

Details:

- Export (`handleCopyTrack`):
  - Operates on the currently selected pattern (monotrack data from `trackA`).
  - Builds raw steps exactly like `SAVE SONG` pattern steps (including `wait`, `note`, `instrument`, optional `volume`).
  - Trims trailing pure-wait steps.
  - Compresses runs of pure waits and volume-only rows using the same run-length encoding as `SAVE SONG`.
  - Serializes YAML with root `{ step: [...] }`.

- Import (`handlePasteTrack`):
  - Expects YAML with root `step: [...]`.
  - Expands run-length encoded steps (`wait: N`, `space: N`, `off: N`, with or without `volume`).
  - A bare `volume`-only node (`{volume: V}` with no `wait`, `space`, `off`, or `note` sibling) expands like `wait: 1` carrying the volume - one empty row keeping the nibble.
  - For each row up to the current pattern length:
    - `off: true` or `note: 'OFF'` → internal key-release (`note: '===', octave: 0, instrument: '00'`).
    - `wait: true` or `space: true` → empty.
    - `note: string` → parsed via `parseBaseKeyString` into note + octave - instrument defaults to `"00"` if missing.
    - Optional `volume` nibble 0..15.
  - Overwrites the monotrack data (`trackA`) and per-line `volume` for the selected pattern.

## EXPORT DATA

### Output file

- Text format: **68k assembly source**.
- Typical extension: `.s`.
- Produced by `exportToAssembly(song, strategy)`.
- Used as DOSOUND-compatible music data (XBIOS DOSOUND format in assembly form).

### Structure

- Starts with label:

  ```asm
  music:

      ; START
  ```

- Body is a sequence of `dc.b` lines, each encoding a set of YM2149 register writes or a delay, e.g.:

  ```asm
      dc.b $07,$38           ; MX T+T+T
      dc.b $09,$0F           ; VB 15
      dc.b $01,$02,$00,$34   ; TA C-4
      dc.b $FF,$01           ; DL 2  (delay in frames)
  ```

- Comments describe the logical meaning (mixer, tone period, volume, delay, etc.).
- In **simple dump** mode, all relevant registers are written every frame.
- In **complex dump** mode, unchanged registers are skipped for compactness.
- In **tight dump** mode, complex-mode output additionally merges consecutive delay commands and shrinks the stream further while staying replay-equivalent:
  - consecutive delay commands merge into one longer delay, split into commands of at most 256 frames each so every delay count fits the single delay byte;
  - tone-period writes emit only the changed byte of the coarse/fine pair, as a single-register `dc.b` when one half is unchanged;
  - the mixer byte emits only when the change touches an audible channel's enable bits or the I/O bits - a channel is audible while its volume nibble is non-zero;
  - playlist-position markers no longer force tone-register rewrites;
  - the END block emits a zero-volume write only for channels whose last written volume is non-zero.
- The DOSOUND formats (assembly, binary, and register dump) carry no chip declaration - the register stream is identical for every supported chip variant.
- Ends with lines that silence all channels and a STOP marker, for example:

  ```asm
      ; END

      dc.b $08,$00           ; VA 0
      dc.b $09,$00           ; VB 0
      dc.b $0A,$00           ; VC 0

      dc.b $FF,$00           ; STOP
  ```

## EXPORT DUMP

### Output file

- Text format: **68k assembly source**.
- Typical extension: `_dump.s`.
- Produced by `exportSongRegisterDump(song)`.

### Structure

- Label and header:

  ```asm
  music:
  ```

- For each simulated tick at DOSOUND timing, writes one `dc.b` line containing the full set of registers relevant to playback, in fixed order:

  ```asm
      dc.b $taFine,$taCoarse,$tbFine,$tbCoarse,$tcFine,$tcCoarse,$ns,$mx,$va,$vb,$vc
  ```

  where each placeholder is a byte value for the corresponding YM2149 register.

- No optimisation: every logical frame produces one line.
- The dump is intended for debugging/analysis of the raw register stream rather than for tight inclusion.

## EXPORT BIN

### Output file

- Binary format: **raw DOSOUND data bytes**.
- Typical extension: `.bin`.
- Produced by `exportToBinary(song, strategy)`.

### Structure

- Implementation: `exportToBinary` calls `exportToAssembly` (same content as `EXPORT DATA`), then `parseAssemblyToBinary`.
- `parseAssemblyToBinary`:
  - Scans each line for `dc.b`.
  - Extracts each `$XX` token, parses as hex, and appends the low 8 bits as one byte.
- The resulting `Uint8Array` is exactly the concatenation of all DOSOUND command bytes emitted in the assembly export.

## EXPORT MAX

### Output file

- Binary format: **MAX** (Music Audio eXchange), specification v1.7.
- Typical extension: `.max`.
- Produced by `exportSongToMax(song, strategy)` or `exportInstrumentToMax(instrument, song, strategy)`.
- Contains ZX0-compressed YM2149 register streams with metadata.

### Structure

- File header: magic `"MAX "` (4 bytes).
- Version chunk: `'V'` + size + version number (currently 1).
- Optional info chunk: `'I'` + metadata (title, author, year).
- Chip definition chunk: `'C'` + chip id from `song.chip` (`A9` YM2149, `A0` AY-8910 - the default is `A9`), panning, VBlank rate (from `song.frame`, default 50 Hz), and clock speed (from `song.clock`, default 2 MHz).
- Stream definition chunk: `'S'` + stream format, compression byte, 3-byte uncompressed stream size, and optional frame size.
- Data chunk: `'d'` + ZX0-compressed register stream.

### Frame capture

The export calls `simulateSong` directly and captures one register snapshot per tick. The tick rate is determined by the song's frame rate (default 50 Hz, 20 ms per frame - 60 Hz = 16.66 ms per frame). All 14 YM2149 registers (R0–R13) are included in every snapshot. Registers R11–R13 (envelope period and shape) default to 0 because the simulation does not yet model the hardware envelope generator. The simulation uses the song's chip clock for tone period calculations.

### Export strategies

Each strategy selects a stream format. All strategies apply ZX0 compression with a 1024-byte ring-buffer window (`maxOffset: 1023`) before writing the data chunk.

- **Simple**: RAW8 stream format (`0x08`). Flat dump of all 14 register values per frame, with no delimiters or differencing. The stream definition chunk includes a frame size of 14.
- **Complex**: REG7 stream format (`0x07`). Differential format that writes only registers whose values changed since the previous frame, followed by a single-byte frame delimiter. The player zeroes all registers before replay starts, so the first frame only writes registers with non-zero values. The stream definition chunk omits the frame size field.
- **Tight**: REG7 stream format (`0x07`) with delay optimization. Consecutive frame delimiters are coalesced into the minimal set of `0x80`–`0xFF` bytes, with runs longer than 128 frames split across multiple delimiters.

### REG7 frame delimiter encoding

The REG7 format uses a single delimiter byte with the high bit set:

| Value | Meaning                        |
| ----- | ------------------------------ |
| `$80` | End of frame, 1 frame delay    |
| `$81` | End of frame, 2 frames delay   |
| `$FF` | End of frame, 128 frames delay |

The low 7 bits encode `delay - 1`. Delays exceeding 128 frames are split across multiple consecutive delimiter bytes.

### ZX0 compression

The uncompressed stream is compressed with the ZX0 v2 optimal parser (Einar Saukas, BSD 3-Clause) ported in `src/utils/compression/zx0.ts`. The `maxOffset` parameter is set to 1023, constraining back-references to the 1024-byte ring-buffer window expected by hardware MAX players. The stream definition chunk records compression byte `0x08` and the uncompressed stream size as a 3-byte big-endian integer.

### Instrument export

- Creates a preview song with a single pattern containing the instrument's base note.
- Exports using the same MAX format as song export.

## EXPORT VGM

### Output file

- Binary format: **VGM** (Video Game Music) file.
- Typical extension: `.vgm`.
- Produced by `exportSongToVgm(song, strategy)`.

### Structure

- Fixed-size VGM header (0x100 bytes):
  - Signature `"Vgm "` at bytes 0–3.
  - EOF offset at 0x04.
  - Version 0x00000171 at 0x08.
  - Total sample count at 0x18.
  - Optional loop offset at 0x1C and loop sample count at 0x20.
  - VBlank rate at 0x24 (from `song.frame`, default 50).
  - Data offset (relative) at 0x34.
  - YM clock at 0x74 (from `song.clock`, default 2000000).
  - AY chip-type byte at 0x78: `0x10` (YM2149) for `YM` songs - the default - and `0x00` (AY8910) for `AY` songs.
- Data block starts at offset 0x100 and is a stream of commands:
  - `0xA0, reg, value` → AY/YM register write.
  - `0x63` → wait for 1/50 s (882 samples at 44100 Hz), used when frame rate is 50 Hz.
  - `0x62` → wait for 1/60 s (735 samples at 44100 Hz), used when frame rate is 60 Hz.
  - `0x61, nn, nn` → wait for N samples (16-bit little-endian), used for other frame rates.
  - `0x66` → end of data.
- Optional GD3 tag at end of file with metadata (title, author, year).

### Song mapping

- The exporter simulates playback over playlist, patterns, and envelopes similarly to the DOSOUND export.
- For each relevant frame, it:
  - Updates an internal register map (`regs`).
  - Writes `0xA0` commands only for registers whose value changed since the last frame (based on a small set of relevant registers).
  - Writes one wait command per simulated tick (`0x63` for 50 Hz, `0x62` for 60 Hz, `0x61` with explicit sample count for other rates).
- Loop handling:
  - If `song.loop` is set and within playlist bounds, the exporter records:
    - The command offset where the loop begins.
    - The sample offset at that point.
  - These values are encoded into `loop offset` and `loop sample` fields in the header.

This document does not attempt to fully describe the VGM specification - it documents only how this tracker maps its internal song representation into a VGM file.

## EXPORT WAV

### Output file

- Binary format: **RIFF/WAVE**.
- Typical extension: `.wav`.
- Produced by `exportSongToWav(song)`.

### Header

The exporter builds a standard PCM 16‑bit, mono WAV header using:

- Sample rate: `44100 Hz`.
- Channels: `1` (mono).
- Bit depth: `16`.
- Byte rate: `sampleRate * 2`.
- Standard `RIFF` and `fmt`/`data` chunks.

### Sample data

- Playback is simulated over playlist and patterns using the same YM2149 envelopes used for export and live playback.
- For each DOSOUND tick:
  - It updates YM2149 registers via `applyInstrumentToRegisters` using the song's chip clock for period calculations.
  - It generates `samplesPerTick` PCM samples at 44100 Hz using `synthTickSamples`, where `samplesPerTick = round(44100 / song.frame)` (882 at 50 Hz, 735 at 60 Hz). The frequency calculation uses the song's chip clock. It takes into account:
    - Tone periods and volumes for channels A/B/C.
    - Noise generator state.
    - Mixer (tone/noise enable per channel).
    - The amplitude curve matching the song's `chip` field - the AY table for `AY` songs, the YM table otherwise.
- Samples are clamped to [-1, 1] and written as signed 16-bit values.

The resulting WAV file is suitable for direct playback in standard audio players and provides a rendered version of the tracker song.

## EXPORT MOD

### Output file

- Binary format: **ProTracker module** (31-sample `M.K.` variant).
- Typical extension: `.mod`.
- Produced by `exportSongToMod(song)` or `exportInstrumentToMod(instrument, song)`.

### Header

- Bytes 0-19: song title, NUL padded.
- Bytes 20-949: 31 sample records of 30 bytes each. Slot 1 is `DSND SQUARE` - a 32-byte (16-word) looped square wave, volume 64. Slot 2 is `DSND NOISE` - a 512-byte (256-word) looped noise block from a fixed-seed LFSR, volume 64. Slots 3-31 are empty records.
- Byte 950: song length in positions, equal to the number of MOD patterns used.
- Byte 951: restart byte. When `song.loop` resolves, it holds the MOD pattern index containing the loop row - the restart lands on that pattern's first row. Otherwise it holds `0x7F`, the ProTracker filler convention, since MOD has no play-once mode.
- Bytes 952-1079: pattern order table - positions play patterns in sequence.
- Bytes 1080-1083: magic `M.K.`.
- Patterns from offset 1084, 1024 bytes each (64 rows x 4 channels x 4 bytes). Sample data follows the last pattern.

### Song mapping

- The exporter runs `simulateSong` at the song's chip clock and keeps the first tick of every row, so one tracker row becomes one MOD row.
- Tracker rows pack contiguously into 64-row MOD patterns. Positions are not padded - padding would alter the song's timing.
- Channels A, B, and C map to MOD channels 1-3. Channel 4 stays silent.
- A note event emits a cell: sample 2 when the channel is noise-only in that row, sample 1 otherwise. The tone period converts to an Amiga period through `modPeriod = 7093789.2 / (64 * freq)` with `freq = clock / (16 * ymPeriod)`, snapped to the nearest finetune-0 table entry (856..113). The 32-byte square loop makes each table period sound at the note's frequency. Noise notes use the fixed period 428.
- Every row emits `Cxx` set-volume from the channel volume register scaled `round(v * 64 / 15)` - always on note rows, on held rows only when the value changed.
- Release rows (`OFF`) emit effect `EC0` (note cut).
- Channel D, the always-empty fourth MOD channel, carries the `F` effects: row 0 sets the tick speed (clamped to 31), row 1 sets the BPM (`round(frame * 2.5)`, so 125 at 50 Hz and 150 at 60 Hz, clamped to 255).
- Songs producing more than 128 MOD positions are truncated.

### Reported losses

The export result's `warnings` list reports what the format cannot carry: all instruments approximate to the two generated samples, intra-row envelope movement drops, periods outside the Amiga range clamp, the fourth channel and song metadata are not carried, and any truncation is named.

## EXPORT MID

### Output file

- Binary format: **Standard MIDI File** (SMF type 1).
- Typical extension: `.mid`.
- Produced by `exportSongToMidi(song)` or `exportInstrumentToMidi(instrument, song)`.

### Header

- `MThd` chunk: format 1, division 96 PPQ, one conductor track plus one track per tracker channel.
- The conductor track holds a tempo meta event and a 4/4 time signature.

### Song mapping

- The exporter walks the playlist and patterns directly at note level.
- One tracker row equals 24 MIDI ticks - a sixteenth note at division 96.
- Tempo is `round(4 * speed * 1000000 / frame)` microseconds per quarter, clamped to `0xFFFFFF` - speed 6 at 50 Hz gives 125 BPM, at 60 Hz 150 BPM.
- A step note emits note-on and closes the channel's held note at the same tick. A release row (`OFF`) emits a note-off. A playlist position referencing a real pattern cuts the held note at its first row; `--` slots let the note sustain, matching playback simulation.
- Note numbers are `(octave + 1) * 12 + semitone`, clamped to 0..127 with a recorded warning.
- Velocity comes from the row's volume column: `max(1, round(v * 127 / 15))` with `v` defaulting to 15. Volume-column changes on a held note emit CC7.
- The MIDI channel is `instrument.midi.channel - 1` when valid (1-16), otherwise the tracker channel index. `instrument.midi.program` emits a program change on first use per channel.
- Events sort by tick with a fixed same-tick order - program change, CC, note-off, note-on - and encode as variable-length delta times.

### Reported losses

The export result's `warnings` list reports what MIDI cannot carry: volume, shift, pitch, noise, and mode envelopes drop, sustain and release rows become plain note-offs, out-of-range notes clamp, and chip, clock, and stereo metadata are not carried.

## MIDI CONFIGURATION

### Output file

- Text format: **YAML**.
- Typical extension: `.yaml`.
- Root key: `midi`.
- Contains MIDI input/output configuration settings.

### Root structure

```yaml
midi:
  version: 1 # format version
  input: # MIDI input configuration
    enable: true # enable MIDI input
    agnostic: false # ignore input volume
    device: 'device-id' # optional device identifier
  output: # MIDI output configuration
    enable: true # enable MIDI output
    agnostic: false # ignore output volume
    device: 'device-id' # optional device identifier
```

### Behaviour

- Saver (`buildMidiConfigYaml`) writes the current MIDI configuration with boolean flags and optional device identifiers.
- Loader (`parseMidiConfigFromYaml`) parses the YAML and applies settings to the current configuration.
- `version` values other than `1` raise `MidiConfigurationFormatError` - the same explicit-version rule the settings loader applies.
- Boolean values can be specified as `true`/`false`, `yes`/`no`, `y`/`n`, `1`/`0`, or numeric values.
- Device identifiers are optional strings that identify specific MIDI devices.
- The `agnostic` flag determines whether volume information should be ignored when processing MIDI events.

## SETTINGS

### Output file

- Text format: **YAML**.
- Typical extension: `.yaml`.
- Root key: `settings`.
- Produced by the settings modal SAVE action and consumed by its LOAD action.

### Root structure

```yaml
settings:
  version: 1 # required format version
  general:
    theme: 'dark' # 'dark', 'light', or 'contrast'
    textScale: '100' # '100', '125', or '150'
    trackBackground: true # per-track row backgrounds
    startupTone: true # startup test tone
    visibleTracks: 3 # 3 or 6
  editor:
    restoreCursor: true # restore the editor cursor on reload
    restoreView: true # restore the open view on reload
    pasteTrackMode: 'replace' # 'replace', 'overwriteAll', or 'overwriteEmpty'
    confirmPaste: false # confirm before fragment pastes overwrite data
  sound:
    engine: 'internal' # 'internal' or 'ayumi'
    mono: false # centre all channels
    crosstalk: 0 # 0-100 percent stereo crossfeed
    volume: 100 # 0-100 percent master gain
```

Loader rules (from `parseSettingsFromYaml`):

- Input text larger than `MAX_IMPORT_BYTES` (1 MiB) is rejected before parsing.
- Non-YAML input, a missing `settings` root, and a `version` other than `1` raise `SettingsFormatError`.
- Missing, unknown, or malformed members fall back to the settings defaults - recognized members round-trip.

The file represents a draft: LOAD fills the modal's draft and the values commit only when OK is pressed.
