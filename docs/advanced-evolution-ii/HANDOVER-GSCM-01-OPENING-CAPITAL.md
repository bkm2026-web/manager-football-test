# GSCM-01 — Global Starting Capital Model, isolated candidate
Date: 2026-12-14. Test only; base 150c8d6af2cf137b210ce7a788735679e29954f8.
## Design
One versioned candidate function for founders and existing clubs. Base development EUR 18,000; reserve 6 projected 30-day operating/payroll periods. National factor = (PPP per capita / arithmetic mean of 78 observed MFW association entries)^0.25, clamped 0.75..1.30; unknown Gibraltar neutral. League factor = 70% squared relative division rating + 30% squared relative top division rating, clamped 0.55..1.90; both reference means span the MFW catalogue. Club factor = (rating / division average)^1.2, clamped 0.75..1.30. Founder factor 0.85, existing club 1.0; founder receives the same formula as an established club with a smaller development tranche, not smaller reserve. Capital rounded UP to EUR 500. Projected wage = 18 * current engine wage at catalogue rating; actual roster payroll can differ. The projected six-period reserve is a planning amount within the same cash balance, NOT an enforced spending lock. Actual income, costs, transfers, annual grant policy, engine and roster remain unchanged. No direct mapping from GDP international dollars to in-game EUR; PPP is only a bounded index. Data is intentionally rounded 2024 WDI transcription, SMR 2023, UK proxy for four associations, GIB null, not an actual football club revenue dataset.
Sources: World Bank WDI NY.GDP.PCAP.PP.CD (CC BY 4.0) https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD ; WDI table transcription https://www.worldometers.info/gdp/gdp-per-capita/?metric=ppp&region=worldwide&source=wb&year=2024 ; Kosovo and San Marino historical values from WDI 2024 table https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD?end=2024&start=2020 . Snapshot is fixed; do not silently update it.
## Implementation boundary
scripts/gscm-v1.cjs calculates real candidate capital for every catalogue club and founder. scripts/gscm-candidate-engine.cjs creates separate normal and experimental instances of the actual current engine with precisely two in-memory opening hooks, no modifications to runtime assets, release, save format, user slots or production. Candidate saves are NOT valid for standard runtime; do not export, import or sync them. scripts/check-gscm-v1.mjs emits JSON report. New basic-current test is included in npm test automatically.
## Executed evidence
{
  "benchmarks": {
    "nationalMean": 49.5,
    "divisionMean": 56.28825700560617,
    "topMean": 61.8015923246936,
    "known": 78,
    "countries": 79,
    "divisions": 174,
    "clubs": 2590
  },
  "founders": {
    "min": 18000,
    "max": 31500,
    "mean": 23981,
    "distinct": 26
  },
  "clubs": {
    "min": 19000,
    "max": 58000
  },
  "pilots": [
    {
      "country": "ENG",
      "tier": 6,
      "old": 20000,
      "new": 22500,
      "estimatedReserve": 10836,
      "development": 11664,
      "actualMonthly": 1844,
      "actualRunway": 12.2,
      "aiMin": 24500,
      "aiMax": 29500,
      "macro": "UK-2024-proxy",
      "leagueRating": 37.5
    },
    {
      "country": "ROU",
      "tier": 4,
      "old": 26000,
      "new": 20500,
      "estimatedReserve": 10944,
      "development": 9556,
      "actualMonthly": 1857,
      "actualRunway": 11,
      "aiMin": 22000,
      "aiMax": 25500,
      "macro": "WDI-2024-rounded",
      "leagueRating": 38.9
    },
    {
      "country": "ESP",
      "tier": 4,
      "old": 26000,
      "new": 27000,
      "estimatedReserve": 11592,
      "development": 15408,
      "actualMonthly": 1998,
      "actualRunway": 13.5,
      "aiMin": 30000,
      "aiMax": 35000,
      "macro": "WDI-2024-rounded",
      "leagueRating": 51.5
    },
    {
      "country": "GER",
      "tier": 4,
      "old": 26000,
      "new": 28000,
      "estimatedReserve": 11592,
      "development": 16408,
      "actualMonthly": 1998,
      "actualRunway": 14,
      "aiMin": 31000,
      "aiMax": 36000,
      "macro": "WDI-2024-rounded",
      "leagueRating": 51.5
    },
    {
      "country": "AND",
      "tier": 2,
      "old": 42000,
      "new": 20000,
      "estimatedReserve": 11820,
      "development": 8180,
      "actualMonthly": 2008,
      "actualRunway": 10,
      "aiMin": 21500,
      "aiMax": 25500,
      "macro": "WDI-2024-rounded",
      "leagueRating": 34.5
    },
    {
      "country": "SMR",
      "tier": 1,
      "old": 50000,
      "new": 20500,
      "estimatedReserve": 12636,
      "development": 7864,
      "actualMonthly": 2156,
      "actualRunway": 9.5,
      "aiMin": 21500,
      "aiMax": 28000,
      "macro": "WDI-2023",
      "leagueRating": 41.1
    },
    {
      "country": "CAN",
      "tier": 1,
      "old": 50000,
      "new": 30000,
      "estimatedReserve": 13932,
      "development": 16068,
      "actualMonthly": 2376,
      "actualRunway": 12.6,
      "aiMin": 33000,
      "aiMax": 41000,
      "macro": "WDI-2024-rounded",
      "leagueRating": 61.4
    },
    {
      "country": "BRA",
      "tier": 4,
      "old": 26000,
      "new": 21500,
      "estimatedReserve": 11376,
      "development": 10124,
      "actualMonthly": 1948,
      "actualRunway": 11,
      "aiMin": 23500,
      "aiMax": 27000,
      "macro": "WDI-2024-rounded",
      "leagueRating": 47.5
    },
    {
      "country": "NGA",
      "tier": 2,
      "old": 42000,
      "new": 22000,
      "estimatedReserve": 12684,
      "development": 9316,
      "actualMonthly": 2203,
      "actualRunway": 10,
      "aiMin": 23500,
      "aiMax": 27500,
      "macro": "WDI-2024-rounded",
      "leagueRating": 51.5
    },
    {
      "country": "GIB",
      "tier": 1,
      "old": 50000,
      "new": 21000,
      "estimatedReserve": 12852,
      "development": 8148,
      "actualMonthly": 2203,
      "actualRunway": 9.5,
      "aiMin": 22500,
      "aiMax": 30000,
      "macro": "neutral-missing",
      "leagueRating": 47.3
    },
    {
      "country": "SOL",
      "tier": 1,
      "old": 50000,
      "new": 20000,
      "estimatedReserve": 13068,
      "development": 6932,
      "actualMonthly": 2237,
      "actualRunway": 8.9,
      "aiMin": 21500,
      "aiMax": 26000,
      "macro": "WDI-2024-rounded",
      "leagueRating": 48.8
    }
  ]
}
Formula coverage, positive finite capital, six-period reserve, monotonic intra-league ratings, founder <= equivalent established club, actual current creation, unchanged sporting start/RNG, AI accounts, grant unchanged, and candidate byte-for-byte pack/unpack verified in isolated JS execution for 11 pilots. Actual six-month runway verified for these pilots. Full Node CI, market transactions over time and 10-season cohorts not yet verified.
## Activation gate
GSCM-02: compare 1/5/10 seasons on low/medium/high football/economic profiles (same seeds/decisions), debt, insolvency, payroll, transfers, infrastructure progression, sporting outcomes, legacy and new format roundtrip. Then version and persist opening policy for new current careers only, share formula with AI replay, maintain old ledger validation and cash, expose read-only opening breakdown at founding/finance. Reserve enforcement is a separate gameplay policy, not silently introduced. Never mix candidate and historical saves. Production HOLD.
