# Deep Football Pyramid — implementation gate

The current release implements the lower-tier exchange foundation only. Existing world data remains unchanged.

Proposed targets (fictional game formats, not official league structures): ENG 6; GER, ESP, ITA, FRA, BRA, ARG 4; POR, NED, JPN 3; ROU stays 4.

Before activating any new tier:

1. Version the world catalog for new careers; keep old careers on their original catalog. Add stable club keys and provenance, and ensure domestic IDs do not collide with foreign IDs starting at 100.
2. Replace fixed d1–d4 construction and countryDivisions with data-driven tier lists, including wizard and foreign league scheduling.
3. Extend DIVS, RO_ECON, MK_BOUNDS and finance parameters through tier 6; ensure finite values and adequate opening payroll.
4. Extend promotion zones, objectives, stadium risk, World Builder validation, takeover, cup formats and history. Preserve Romanian splits and closed leagues.
5. Test new careers, complete seasons and transitions, save/load, old saves and worker simulation with fixed seeds before enabling.

Tests in global-pyramid.test.mjs cover synthetic exchange plans, not playable expanded careers.
