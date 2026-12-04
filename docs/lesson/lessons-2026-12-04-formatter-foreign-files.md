# Session Findings

Durable lessons recorded when a session ends.

Each entry names a wound, its root cause, and the rule that now prevents it.

Entries use titles, never ordinal numbers - unnumbered entries reorder freely.

The appendix indexes rules that live in the owning document's body - it does not hold rules.

If no existing rule covers a lesson, add the rule to the owning document first, then index it here.

### Whole-Tree Formatter Foreign Files

Observed symptom: a whole-tree Prettier verification pass rewrote foreign in-flight files outside the current change set. A snapshot and byte-restore was needed for a non-restricted data file, while formatter-only table changes remained in restricted foreign planning records under the accepted restricted-directory rule.

Root cause: `npm run format` is a mutating whole-tree command, while the verification loop did not distinguish foreign in-flight files outside restricted directories from files owned by the active change.

Preventing rule: see "Clean Build Definition" in `docs/TESTING.md`.
