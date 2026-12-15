# Golden sweep, 15 Dec 2026 (lane E, item E5)

Ran every `*.private.test.ts` file (34 files) against the private goldens, from a cloud box, on main at the time of PR 88.
Result: **166 tests, 149 passed, 16 failed, 1 skipped.** No golden was re-blessed and no golden file was touched.

## Per golden (body boxes and cut lists)

All 14 goldens in `goldens/MANIFEST.json` pass their body, cut list, laser and hardware tests (13 rebuilt, plus the dropped shelving one still checks as dropped). No body or cut list differs from Fusion on any type: beds, case goods, consoles, wall panels, bars, kitchens, cabinets.

## The 16 failures: all in the box, none a golden miss

| Count | Where | Cause here | What it proves |
| --- | --- | --- | --- |
| 9 | `drawings/test/*.private`, `golden-bar` saw list | The golden PDFs read back through pypdf 6.17, which puts each table cell on its own line. The tests expect one row per line. | Nothing yet. Re-run on Dave's PC. |
| 4 | `shop/test/laser.private` | Python module `ezdxf` is not installed here. | Laser DXF line, arc and circle match is unchecked. |
| 2 | `mcp/test/e2e.private` | Blender 4.5 is not installed here; the shop files step stops. | Render and shop-file path unchecked. |
| 1 | `golden-bar` | Same PDF read as the first row. | Same. |

The 1 skip is the precedents test (no `precedent.py` in the private copy), named in the run as before.

## What this means for E7 (fix the first golden miss)

Nothing is a confirmed miss, so there is nothing to fix yet. The 16 need a run where ezdxf, Blender and the same PDF reader as Dave's PC are present. Until then the drawings and laser goldens are **unproven**, not green. The release gate (E19) needs that run.

## Next

- Run these 16 on Dave's PC (Remote Control) or install ezdxf and pin pypdf here. Either needs Dave's yes under the install rule.
