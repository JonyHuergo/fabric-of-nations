# S1 diagnosis — why the 1900 world collapses

**Stage:** S1 (brief method step 4). **Branch:** `statecraft/s1-stable-economy` at `45b70d0`.
**Status:** written 2026-11-17; **waiting for the designer's approval** (§7). No simulation code
has changed.

Every run below: the 1900 world, seed 20261023, the default player, no player actions, summary
detail, simulation 0.32.0, data v16, 24 months unless stated. Tools: `packages/bench/src/longRun.ts`
and `flowOfFunds.ts` (tracked, step 4 and 5); outputs in the git-ignored `packages/bench/out/`.
The experiments ran in scratch worktrees outside the repository, never committed; each patch is
quoted in §3. Scratch analysis scripts are listed in §8.

## 1. Summary

The collapse is not one mechanism. In order of evidence, five structural faults combine:

1. **Production does not respond to prices in the short run.** The textile chain fails in the
   first quarter of 1900: textiles rise to six times their opening price in 50 days while
   clothing barely moves, and the clothing workshops keep buying at a loss until their cash is
   gone (day 70); the mills then lose their buyers. Only the monthly staffing ceiling reacts,
   late and hard (E4). §2.4.
2. **A money sink.** Building upkeep, trade freight and military procurement are paid into one
   system account that never spends: 13.4 bn of the world's 111.2 bn RUSD (12 %) leaves
   circulation in two years. Switching it off (E9) is the single change that improves incomes,
   textiles and population together. §2.2.
3. **The opening world is short of goods, so households cannot spend.** In the first week 30.8 %
   of the household demand that households fund goes unmet (clothing 46 %, household goods 81 %,
   sugar 63 %). The unspent money stays in household cash: in January households spend 23.3 bn
   of the 36.3 bn they plan. This, not chosen saving, is why the lower stratum's cash rises from
   36 to 65 bn (E1, no saving at all, changes nothing). Nothing turns that money or that unmet
   demand into new capacity. §2.3.
4. **The state runs out of money in nine months** in every run, AI on or off: income tax is its
   only revenue, and administration pays every assigned bureaucrat at the market wage, so the
   over-entry into the profession (H5) raises its payroll by 60 % in three months. Then schools
   and administration stop paying, and the salaried middle stratum loses its income. §2.5.
5. **The labour market amplifies the fall** (mobility, arrivals ahead of jobs, ceilings): E2, E3
   and E4 each lower unemployment at 24 months from 14.7 % to 8.6 % – 9.9 %, but none of them
   changes incomes. §2.6.

Two findings change the acceptance discussion (§2.1):

- **The P7 table's "0.1 % below subsistence" on 1 January 1900 is an artefact** of its script
  (it priced the basket at smoothed prices that are empty until the first day). At posted
  prices, **58.3 % of the lower stratum is below the committed basket on day 0**. The band
  "under 15 %" cannot be met by fixing dynamics alone.
- **The P7 price floor of 0.632** is every market sitting at the world bound
  `0.25 × basePrice1900RUSD`: 0.25 ÷ the mean opening multiplier 0.3957 = 0.6318. Eight markets
  open on that floor.

Rejected by experiment: saving out of income (E1), the price floor (E5: removing it is much
worse), the country AI (E7), asymmetric wages as a main cause (E6: modest), and the profit payout
stripping working capital (E10, my added hypothesis H7: no effect).

## 2. Evidence

### 2.1 Reproduction and the measures

The tracked tool reproduces the P7 table exactly for 1901 and 1902 (E0: population 1,581.1 and
1,551.5 M; unemployment 8.8 % and 14.7 %; below subsistence 77.4 % and 92.8 %; laborers 130.2 M at
14.5 % and 140.7 M at 24.5 %; peasants' labour force 181.6 and 164.2 M; grain and produce 0.66 /
0.64 and 0.63 / 0.63; cotton 0.81 and 0.51). The final world hash of E0 and E0b (the same run
with the cash-by-phase probe) is `4c0c967ac24784a4` in both: the probe changes nothing.

**Below subsistence on day 0.** The P7 script passes `market.priceSmoothedRUSD` to the demand
plan; on day 0 that array is empty, so the basket costs 0. Measured at posted prices (and after
the first day, at the simulation's own smoothed prices, with the same result):

| Lower-stratum profession | Income per head, day 0 → 1901 (RUSD a year) | Committed basket per head, day 0 → 1901 | Below, day 0 → 1901 |
|---|---:|---:|---:|
| Peasants | 76 → 47 | 51 → 52 | 82.4 % → 84.7 % |
| Laborers | 254 → 149 | 75 → 100 | 28.3 % → 67.3 % |
| Attendants | 169 → 114 | 122 → 437 | 78.9 % → 90.6 % |
| **World lower stratum (1,237.4 M)** | | | **58.3 %** on day 0 |

The tool is corrected (`45b70d0`). For comparison only (to verify before use): Bourguignon and
Morrisson (2002) put about two-thirds of the world's population in extreme poverty around 1910.
A world where most of the lower stratum is near the basket in 1900 is not implausible; a band of
"under 15 %" for 1900 to 1925 is (Q22).

**The price floor.** `updateMarketPrices` bounds prices to `[0.25, 4] × basePrice1900RUSD`, while
a market opens at `basePrice1900RUSD × initialPriceMultiplier` (0.25 to 1.435, mean 0.3957, eight
markets at exactly 0.25, the data validator's minimum). With every market at the floor the P7
index is 0.25 ÷ 0.3957 = 0.6318. Market 4's cotton, wool and produce sit at the bound from day 0
to the end of E0 (730 days).

### 2.2 Flow of funds: where the money goes

Designated cash is conserved to the cent in every month (111.17 bn RUSD). By holder class (E0,
bn RUSD):

| Class | Opening | 12 months | 24 months |
|---|---:|---:|---:|
| Households, lower | 36.4 | 61.0 | 65.4 |
| Households, middle | 32.3 | 27.0 | 20.4 |
| Households, upper | 1.5 | 6.7 | 8.7 |
| Buildings' operating cash | 31.3 | 4.3 | 1.9 |
| Treasuries | 8.6 | 0.0 | 0.0 |
| **System reserve (never spends)** | 0.0 | 11.1 | **13.6** |

**Cash moved by phase** (E0b, the probe sums cash by class at every phase boundary; first three
months, bn RUSD):

| Class | Market settlement | Month-end close (profit payouts) | Fiscal |
|---|---:|---:|---:|
| Farm buildings | +9.84 | −12.05 | |
| Service buildings | +3.02 | −6.31 | |
| Manufacturing | −7.50 | −1.15 | |
| Households, lower | **+14.83** | +2.48 | −2.18 |
| Households, middle | −17.18 | +13.38 | +3.16 |
| Households, upper | −3.79 | +6.01 | |
| System reserve | +4.93 (upkeep) | | |

- **The sink.** `settlement.ts` pays building upkeep into the one `system-reserve-cash`
  account; `trade.ts` pays freight and `military.ts` pays procurement into it; no code pays out
  of it. 2.09 bn in January 1900 (1.9 % of all money), falling with activity.
- **Lower-stratum cash is concentrated, not hoarded by the poor.** On 1 January 1901 laborers hold
  51.7 bn (25.4 bn on day 0), but 54 % of laborers live in blocks with under 1 RUSD a head. US
  laborers doubled their cash (9.2 → 18.0 bn, 445 RUSD a head, food sufficiency 0.96); the British
  Empire's laborers (149.5 M, India included) are at food sufficiency 0.41. By profession (1901):
  farmers 0.36, academics 0.22, attendants 0.48, clerks 0.50, laborers 0.69, peasants 0.91 (they
  eat their own produce).

### 2.3 Households cannot spend: the opening shortage

January 1900, planned against spent (the demand plan of the day result against the month's
consumption expense): lower 17.81 → 12.14 bn (68 %), middle 14.23 → 9.88 bn (69 %), upper
4.21 → 1.28 bn (30 %). First week at full detail: of 8,173.7 M RUSD of funded household demand,
2,516.2 M (30.8 %) is unmet. The largest gaps: clothing 561 M (46 % of its funded demand), food
products 272 M (33 %), transport services 232 M (29 %), household goods 189 M (81 %), commerce
178 M (21 %), dwellings 168 M (50 %), textiles 112 M (84 %), dairy 98 M (34 %), sugar 87 M (63 %),
coffee, tea and cocoa 65 M (80 %).

The plan funds a purchase; the market cannot fill it; the money stays in the household's cash
and is not spent on anything else that day. Producers lose that revenue. The household's later
spending follows its income, plus only 4 % a year of its cash above the reserve
(`WEALTH_CONSUMPTION_RATE_PER_YEAR`), so money kept this way stays out of circulation. This is the
brief's H1 in a different form: the saving is **forced by shortage**, not chosen, which is why E1
(propensity 1) has no effect. The design intent's channel still applies: unmet demand and idle
owners' cash should become capacity through investment.

### 2.4 Production ignores prices: the textile chain

World mean price ÷ the 1900 base (opening 0.40 everywhere), and the cash of the chain's
buildings (E0 world, first quarter):

| Day | Cotton | Textiles | Clothing | Workshops' cash | Peasant workshops' cash | Mills' cash |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0.40 | 0.40 | 0.40 | 3,850 M | 356 M | 1,870 M |
| 20 | 0.69 | 0.95 | 0.47 | 3,874 M | 292 M | 1,468 M |
| 40 | 1.11 | 1.99 | 0.50 | 2,435 M | 166 M | 1,510 M |
| 50 | 1.25 | 2.44 | 0.49 | 1,374 M | 59 M | 1,771 M |
| 70 | 1.25 | 1.78 | 0.64 | 210 M | 9 M | 1,230 M |
| 90 | 1.00 | 1.06 | 0.89 | 423 M | 40 M | 175 M |

A workshop turns 866.7 kg of textiles into 1,733.3 units of clothing per throughput unit. When
textiles cost six times their opening price and clothing 1.2 times, every unit loses money, yet
the workshop keeps buying its full input as long as it has cash: input purchases are funded from
operating cash (`day.ts`, `ratio = available / desiredCost`) with no test of the margin. The
monthly staffing ceiling (`STAFFING_CEILING_RATE × (R − 1)`) is the only response, and by the time
it acts the cash is gone. The mills' textile sales then fall from 3.76 bn in February to 1.06 bn
in March and 0.32 bn in April, their ceilings fall to about 0.3, and mill workers lose their
wages, which lowers demand again (H6). Textile output falls from 2.54 M to 0.11 M kg a day.

H4 (supply ignores gluts) is the other face of the same fault: produce keeps flowing into stocks
of 757 days by 1902 at the floor price.

### 2.5 The treasuries

| Month | Treasury cash (bn) | Income tax | Administration | Education | Welfare |
|---:|---|---:|---:|---:|---:|
| 1 | 8.57 → 8.26 | 0.98 | 0.89 | 0.36 | – |
| 3 | 7.63 → 6.40 | 0.80 | 1.42 | 0.39 | 0.19 |
| 6 | 3.50 → 2.06 | 0.47 | 1.37 | 0.38 | 0.13 |
| 9 | 0.04 → 0.00 | 0.47 | 0.42 | 0.01 | 0.07 |
| 24 | 0.00 | 0.32 | 0.26 | 0.00 | 0.06 |

The same in E7 (AI off). Administration's payroll rises 60 % in three months while the tax base
falls; the over-entry into bureaucracy (H5: 4.7 M → 30.5 M in P7) is the likely cause, to be
confirmed in the fix step (institutions pay each assigned worker; I have not yet traced whether
assignment is bounded by a budget).

### 2.6 The labour market

At 24 months: unemployment 14.7 % (E0) against 9.9 % without mobility (E2), 8.8 % without
arrivals ahead of jobs (E3), 8.6 % with ceilings frozen (E4). E3 and E2 keep 24 M more people
on the land (peasants' labour force 188.6 and 197.9 M against 164.2 M). None moves the share
below subsistence (92.0 % to 92.4 %). H3 and H5 are confirmed as amplifiers, not as the cause of
the income collapse. H2 (no income replaces a lost wage) is real in the broke blocks of §2.2, but
the money exists in the world; it is in the wrong places.

## 3. The experiment table

All at 24 months (1 January 1901 and 1902). Cash at the close of month 24, bn RUSD.

| Exp | Change | Unemployment 12 / 24 months | Below subsistence 12 / 24 | Textile output, kg a day, year 1 / year 2 | Product per head, 1900 RUSD, year 1 / 2 | Cash lower / middle / upper / buildings / treasuries / reserve | Population, 1902 (M) |
|---|---|---|---|---|---|---|---:|
| E0 | none | 8.8 % / 14.7 % | 77.4 % / 92.8 % | 2,543,472 / 114,511 | 290 / 142 | 65.4 / 20.4 / 8.7 / 1.9 / 0.0 / 13.6 | 1,551.5 |
| E1 | propensity to consume 1 | 8.7 % / 14.9 % | 77.1 % / 91.8 % | 2,630,891 / 167,934 | 296 / 157 | 60.7 / 21.2 / 11.9 / 2.3 / 0.0 / 13.9 | 1,549.4 |
| E2 | no mobility, no migration | 6.4 % / 9.9 % | 79.8 % / 92.0 % | 2,484,763 / 356,918 | 280 / 147 | 57.0 / 25.0 / 12.4 / 2.2 / 0.0 / 13.5 | 1,550.1 |
| E3 | no arrivals ahead of jobs | 7.0 % / 8.8 % | 78.7 % / 92.4 % | 2,172,953 / 118,805 | 282 / 148 | 61.0 / 22.9 / 10.2 / 2.4 / 0.0 / 13.5 | 1,553.5 |
| E4 | ceilings frozen after month 1 | 6.0 % / 8.6 % | 78.9 % / 92.2 % | 2,668,337 / 145,647 | 329 / 193 | 60.8 / 22.5 / 12.2 / 1.4 / 0.0 / 13.2 | 1,553.6 |
| E5 | no price floor | 21.5 % / 27.2 % | 83.7 % / 78.1 % | 1,325,430 / 0 | 165 / 50 | 68.2 / 26.6 / 3.5 / 1.3 / 0.0 / 10.5 | 1,521.5 |
| E6 | wages fall as fast as they rise | 7.9 % / 11.1 % | 78.9 % / 92.5 % | 2,415,393 / 206,114 | 294 / 166 | 60.8 / 22.6 / 10.8 / 2.1 / 0.0 / 13.8 | 1,553.3 |
| E7 | country AI off | 8.8 % / 13.2 % | 76.5 % / 91.3 % | 2,758,410 / 252,730 | 293 / 162 | 63.9 / 19.9 / 9.3 / 2.4 / 0.0 / 14.7 | 1,552.5 |
| E8 | E4 + E9 | 5.8 % / 7.9 % | 63.9 % / 85.2 % | 3,783,275 / 2,227,884 | 359 / 278 | 47.8 / 28.2 / 29.6 / 4.5 / 0.0 / 0.0 | 1,574.2 |
| E9 | no payments into the system reserve | 9.0 % / 14.0 % | 65.7 % / 86.0 % | 3,238,146 / 936,619 | 302 / 190 | 60.8 / 24.7 / 20.9 / 3.7 / 0.0 / 0.0 | 1,566.1 |
| E10 | payouts only from cash above one month of costs | 9.1 % / 14.9 % | 80.5 % / 89.1 % | 2,323,961 / 104,693 | 283 / 156 | 63.0 / 23.9 / 7.2 / 2.8 / 0.0 / 13.2 | 1,549.9 |
| **F1** | **fix: the sink closed (upkeep, freight and procurement are purchases; §9)** | 8.1 % / 13.8 % | 77.2 % / 92.0 % | 3,356,392 / 423,080 | 298 / 163 | 64.0 / 24.3 / 19.6 / 2.2 / 0.0 / 0.0 | 1,555.9 |
| **F2** | **fix: producers respond to prices (F1 + the daily margin and stock-cover rule, spoilage, the ceiling sees utilisation; §9)** | 11.5 % / 15.2 % | 76.2 % / 85.2 % | 3,377,079 / 910,098 | 256 / 126 | 54.2 / 22.4 / 27.9 / 5.5 / 0.0 / 0.0 | 1,555.5 |
| E11 | F2 with no alternative-income wage floor (plan §12.2, Q45) | 13.8 % / 16.2 % | 79.6 % / 91.2 % | 3,747,823 / 126,264 | 279 / 92 | 53.1 / 23.9 / 28.6 / 4.6 / 0.0 / 0.0 | 1,555.0 |
| **F3** | **fix: the state lives within its means (F2 + posts sized to the treasury's means; the AI's solvency test counts payroll, Q49 b; §9)** | 12.9 % / 17.0 % | 78.5 % / 90.8 % | 3,023,653 / 90,797 | 241 / 81 | 54.1 / 22.6 / 28.9 / 3.2 / 1.3 / 0.0 | 1,550.4 |
| E12 | F3 without the AI change of Q49 b (§9) | **failed on day 333** (a defect from before F3, §9) | | | | | |
| **F3 final** | **F3 with Q49 b reverted (Q53) and the emptied-lot fix (Q52); §9** | 12.9 % / 17.4 % | 78.0 % / 93.6 % | 3,271,226 / 196,963 | 250 / 83 | 60.2 / 26.6 / 18.6 / 3.7 / 0.9 / 0.0 | 1,551.7 |
| E13 | F3 final + F5 rule 1 (room for arrivals, Q55; §9) | 11.5 % / 12.3 % | 78.2 % / 84.9 % | 3,459,334 / 537,132 | 251 / 104 | 58.0 / 20.5 / 26.0 / 4.6 / 1.0 / 0.0 | 1,557.0 |
| E14 | E13 + F5 rule 2 (households compare income per person, Q56; §9) | 11.0 % / 12.0 % | 76.7 % / 89.3 % | 3,446,916 / 185,196 | 251 / 80 | 56.7 / 23.6 / 25.6 / 3.1 / 1.0 / 0.0 | 1,555.9 |
| E15 | F5 without rule 2 (rules 1 and 3; §9) | 8.9 % / 12.1 % | 75.2 % / 84.8 % | 3,882,155 / 646,917 | 286 / 113 | 51.8 / 22.1 / 30.4 / 4.8 / 1.0 / 0.0 | 1,556.8 |
| **F5** | **fix: labour flows to jobs (F3 final + room for arrivals, one basis for moves, the floor is what a worker earns on the land; §9)** | 9.4 % / 11.3 % | 75.6 % / 83.1 % | 3,962,789 / 786,487 | 286 / 130 | 51.5 / 23.0 / 29.1 / 5.4 / 1.0 / 0.0 | 1,559.3 |
| **F7a** | **fix: the textile chain (F5 + ranch wool solved to the 1900 clip, the Russian and Italian cotton mills at their 1900 share, the fibre rows Q11 found; data v18; §9)** | 10.4 % / 15.5 % | 77.1 % / 90.4 % | 4,381,333 / 491,890 | 289 / 96 | 55.0 / 25.2 / 24.8 / 4.6 / 1.0 / 0.0 | 1,556.5 |
| F5, seed 2 | F5 with seed 20261024 (§9 F7a) | 10.4 % / 12.1 % | 76.5 % / 89.9 % | 3,654,455 / 122,780 | 263 / 77 | 56.8 / 23.1 / 25.5 / 3.6 / 1.0 / 0.0 | 1,554.7 |
| F7a, seed 2 | F7a with seed 20261024 (§9 F7a) | 10.5 % / 14.0 % | 75.8 % / 94.5 % | 4,052,310 / 156,901 | 274 / 80 | 52.1 / 29.4 / 23.2 / 4.9 / 1.0 / 0.0 | 1,553.7 |
| **F7b** | **fix: the opening supply (F7a + producers' opening stock of one day of the market's demand, up to their output; the modelled import × transit days in the largest warehouse; data v18; §9)** | 10.2 % / 15.9 % | 76.6 % / 94.0 % | 4,323,488 / 575,741 | 284 / 95 | 54.7 / 28.0 / 20.7 / 6.1 / 1.0 / 0.0 | 1,558.4 |
| F7b, seed 2 | F7b with seed 20261024 (§9 F7b) | 9.7 % / 12.3 % | 76.6 % / 93.3 % | 4,026,489 / 520,150 | 281 / 105 | 51.3 / 25.9 / 26.4 / 5.8 / 1.0 / 0.0 | 1,559.1 |
| **F7c** | **fix: the family farms (F7b + peasant-owned farms hire laborers until the wage bill is the labour share of value added, within the territory's free laborers; data v18; §9)** | 8.7 % / 13.0 % | 76.8 % / 92.4 % | 5,117,371 / 1,197,836 | 310 / 125 | 45.8 / 23.8 / 34.3 / 5.7 / 1.0 / 0.0 | 1,558.3 |
| F7c, seed 2 | F7c with seed 20261024 (§9 F7c) | 8.7 % / 12.5 % | 76.4 % / 91.6 % | 5,210,649 / 932,118 | 321 / 122 | 45.6 / 27.4 / 30.6 / 5.8 / 1.0 / 0.0 | 1,560.3 |
| E17 | F7c with the middle and upper strata's propensity to consume at the lower's 0.94 (plan Q85; §9) | 9.0 % / 12.4 % | 77.0 % / 88.9 % | 5,201,579 / 1,039,030 | 312 / 124 | 50.1 / 23.9 / 29.9 / 5.7 / 1.0 / 0.0 | 1,559.2 |
| E18 | E17 + wealth consumption 0.25 a year instead of 0.04 (plan Q85; §9) | 8.4 % / 13.3 % | 75.1 % / 92.2 % | 5,246,027 / 1,034,629 | 312 / 120 | 52.7 / 27.7 / 23.1 / 6.0 / 1.0 / 0.0 | 1,559.6 |
| E19 | F7c without the staffing ceiling's utilisation cap c × ū (plan Q87; §9) | 6.4 % / 7.5 % | 74.9 % / 81.8 % | 5,003,323 / 1,738,014 | 321 / 170 | 49.2 / 21.7 / 33.7 / 4.9 / 1.0 / 0.0 | 1,568.7 |
| E19, seed 2 | E19 with seed 20261024 (§9 Q88) | 6.6 % / 6.8 % | 74.3 % / 80.4 % | 5,254,443 / 1,886,359 | 332 / 189 | 48.9 / 26.3 / 28.5 / 5.7 / 1.1 / 0.0 | 1,570.7 |
| E20 | F7c without the cap; the profitability rule at the month's utilisation, R × ū (plan Q88; §9) | 8.6 % / 11.5 % | 77.4 % / 86.5 % | 4,849,625 / 544,972 | 298 / 106 | 59.7 / 22.3 / 24.4 / 3.1 / 1.0 / 0.0 | 1,559.1 |
| E20, seed 2 | E20 with seed 20261024 (§9 Q88) | 7.6 % / 8.4 % | 77.0 % / 82.1 % | 5,076,317 / 2,249,174 | 322 / 176 | 44.0 / 23.9 / 35.2 / 6.5 / 1.0 / 0.0 | 1,567.6 |
| **F7f** | **fix: the staffing ceiling (F7c + the ceiling follows the profitability rule alone, F2's cap c × ū removed; simulation 0.34.0, data v18; §9)** | 6.4 % / 7.5 % | 74.9 % / 81.8 % | 5,003,323 / 1,738,014 | 321 / 170 | 49.2 / 21.7 / 33.7 / 4.9 / 1.0 / 0.0 | 1,568.7 |
| F7f, seed 2 | F7f with seed 20261024 (§9 F7f) | 6.6 % / 6.8 % | 74.3 % / 80.4 % | 5,254,443 / 1,886,359 | 332 / 189 | 48.9 / 26.3 / 28.5 / 5.7 / 1.1 / 0.0 | 1,570.7 |
| E21 | F7f with the strike factor held at 1 (plan Q94; §9) | 6.2 % / 7.1 % | 73.6 % / 81.3 % | 5,196,626 / 2,075,877 | 331 / 216 | 47.5 / 22.9 / 32.8 / 6.3 / 1.0 / 0.0 | 1,571.9 |
| E21, seed 2 | E21 with seed 20261024 (§9 Q94) | 6.5 % / 6.7 % | 74.0 % / 80.3 % | 5,385,252 / 3,105,570 | 337 / 255 | 45.1 / 22.7 / 34.6 / 7.1 / 1.1 / 0.0 | 1,581.2 |
| E16 | F7f with the price bound relative to each market's opening price, [0.25, 4] × opening (plan Q98; §9 F7e) | 14.8 % / 14.6 % | 79.8 % / 85.0 % | 2,435,329 / 31,775 | 225 / 88 | 70.3 / 25.3 / 11.1 / 2.8 / 1.0 / 0.0 | 1,566.4 |
| E16, seed 2 | E16 with seed 20261024 (§9 F7e) | 14.7 % / 14.7 % | 79.8 % / 86.2 % | 2,495,751 / 12,279 | 222 / 87 | 71.7 / 26.4 / 8.7 / 2.7 / 1.0 / 0.0 | 1,566.0 |
| E22 | F7f with short time and a full-cost daily rule, Q37 (A) (plan Q70; §9 Q37) | 6.9 % / 8.4 % | 78.9 % / 88.1 % | 3,446,286 / 265,100 | 236 / 77 | 58.1 / 20.3 / 22.5 / 8.6 / 1.0 / 0.0 | 1,552.1 |
| E22, seed 2 | E22 with seed 20261024: **failed on day 80** (monetary phase, one ulp; C15) | – | – | – | – | – | – |
| E22, seed 2, after F7g | E22 with seed 20261024 on F7g's code (§9 F7g) | 6.9 % / 7.4 % | 78.3 % / 88.8 % | 3,848,844 / 280,694 | 251 / 90 | – | 1,553.8 |
| **F4** | **fix: private investment (F7g + owners expand buildings profitable for a year, staffed, at full output, with a return of 5 % a year; schema 38, simulation 0.35.0; §9 F4)** | 6.4 % / 7.9 % | 74.9 % / 86.6 % | 5,003,323 / 1,032,798 | 321 / 132 | 54.2 / 23.4 / 29.0 / 2.9 / 1.0 / 0.0 | 1,561.2 |
| F4, seed 2 | F4 with seed 20261024 (§9 F4) | 6.6 % / 7.2 % | 74.3 % / 83.8 % | 5,254,443 / 1,781,220 | 332 / 178 | 50.7 / 27.9 / 26.9 / 4.0 / 1.1 / 0.0 | 1,571.0 |
| E23 | F4 with each expansion buying its materials at the pace of its wages (at most the quantity ÷ 365 a day; plan Q113; §9 F4) | 6.4 % / 7.6 % | 74.9 % / 83.6 % | 5,003,323 / 1,528,660 | 321 / 158 | 53.4 / 21.9 / 30.4 / – / – / 0.0 | 1,569.6 |
| E23, seed 2 | E23 with seed 20261024 (§9 F4) | 6.6 % / 7.0 % | 74.3 % / 82.0 % | 5,254,443 / 1,875,345 | 332 / 186 | – | 1,571.8 |
| **F4 final** | **fix: private investment with E23 adopted (Q114 (a): an expansion buys at most each material's quantity ÷ 365 a day and pays its wages while its materials arrive; commits `19abea4`, `fd0c1d3`; schema 38, simulation 0.35.0; byte-identical to E23; §9 F4)** | 6.4 % / 7.6 % | 74.9 % / 83.6 % | 5,003,323 / 1,528,660 | 321 / 158 | 53.4 / 21.9 / 30.4 / 3.8 / 1.0 / 0.0 | 1,569.6 |
| F4 final, seed 2 | F4 final with seed 20261024 (§9 F4) | 6.6 % / 7.0 % | 74.3 % / 82.0 % | 5,254,443 / 1,875,345 | 332 / 186 | 49.1 / 27.9 / 26.7 / 5.8 / 1.1 / 0.0 | 1,571.8 |
| **F4 final, Q115** | **fix: F4 final with Q115 (a): an expansion's labour runs at most one day's share ahead of its scarcest material; one that can pay no wage for want of materials waits for them, with no workers, and may be abandoned; commits `c49504e`, `87757c9`; schema 38, simulation 0.35.0; §9 F4)** | 6.4 % / 7.7 % | 74.9 % / 82.0 % | 5,003,323 / 1,587,238 | 321 / 162 | 51.0 / 21.7 / 32.8 / 4.0 / 1.0 / 0.0 | 1,569.5 |
| F4 final, Q115, seed 2 | F4 final, Q115 with seed 20261024 (§9 F4) | 6.6 % / 7.0 % | 74.3 % / 81.8 % | 5,254,443 / 1,732,282 | 332 / 170 | 52.4 / 27.1 / 26.0 / 4.1 / 1.0 / 0.0 | 1,565.8 |
| **F6a** | **fix: the family works its own land (F4 final with Q115 + a family farm counts its owner block's work-sharers as labour, (s + σ)^α, day 0 normalised; commits `c84b486` to `710c57b`; plan §31.9: the family farms stop hiring)** | 7.2 % / 7.4 % | 77.2 % / 81.0 % | 5,031,225 / 1,643,267 | 307 / 154 | 51.4 / 21.6 / 31.3 / 5.3 / 1.0 / 0.0 | 1,557.6 |
| F6a, seed 2 | F6a with seed 20261024 (plan §31.9) | 7.0 % / 8.1 % | 76.2 % / 83.9 % | 5,161,640 / 1,684,909 | 324 / 152 | 52.3 / 26.8 / 25.7 / 4.6 / 1.0 / 0.0 | 1,565.6 |
| E25 | F6a with one rule for the family farm: all its workers plus its sharers ÷ its jobs, and the ceiling values hired labour at α (c + σ)^(α−1) (plan Q126 (a), §31.10) | 7.9 % / 10.0 % | 76.2 % / 86.7 % | 4,884,115 / 1,090,314 | 302 / 119 | 47.8 / 21.8 / 34.9 / 5.0 / 1.0 / 0.0 | 1,556.2 |
| **F6b** | **fix: casual trade and carrying in towns (F4 final with Q115 + the idle town workers of the lower stratum's wage professions sell commerce and transport services into unmet demand, at a tenth of formal productivity; commits `3892349`, `db9a3a0`; plan §32.8: the money goes to savers)** | 6.6 % / 8.1 % | 75.0 % / 82.0 % | 5,023,527 / 851,944 | 303 / 123 | 74.9 / 13.8 / 18.5 / 2.3 / 1.0 / 0.0 | 1,556.4 |

"Below subsistence" in this table is the P7 measure (its 1900 value is the artefact of §2.1; the
12- and 24-month values are correct). Textile output in year 1 is the mean of 1900, in year 2 of
1901; the collapse begins in March 1900, so year 1 hides it. E8 combines the two switches that
changed the most (E4 on employment and output, E9 on incomes and population).

**Reading.** The combination E8 removes most of the unemployment and the textile collapse and
lets population grow, but leaves 85 % below the basket and the treasuries empty: the switches
treat symptoms. The remaining causes (production at a loss, the opening shortage, the fiscal
drain) are not switched off by any of E1 to E10.

**Patches** (each against `288f7bc`, one file or three):

- E1 `population/constants.ts`: `MARGINAL_PROPENSITY_TO_CONSUME = { lower: 1, middle: 1, upper: 1 }`.
- E2 `economy/mobility.ts`: `runMobility(...)` and `runLabourMigration(...)` in
  `runLabourMonthPhase` guarded by `if (Number.NaN > 0)` (never run).
- E3 `economy/constants.ts`: `MOBILITY_AHEAD_OF_JOBS_SHARE = 0`.
- E4 `economy/labourMarket.ts`: `updateStaffingCeilings` called only while
  `world.labourMarket.history.length === 0` (the first labour month).
- E5 `economy/constants.ts`: `M3_PRICE_MIN_RATIO = 1e-6`.
- E6 `economy/constants.ts`: `WAGE_FALL_PER_GAP = 0.1` (= `WAGE_RISE_PER_GAP`).
- E7 no code change: `world.countryAI.enabled = false` before the first day (`longRun --ai off`).
- E9 `settlement.ts` upkeep returns before posting; `trade.ts` freight posting skipped;
  `military.ts` `postMilitaryProcurement` returns at once. The payer keeps the money.
- E10 `economy/profit.ts`: `distributed = min(target, max(0, availableCash − (the month's input +
  wage + upkeep expense)))`.

## 4. The hypotheses

| # | Hypothesis | Verdict |
|---|---|---|
| H1 | Saving has no way back into spending | **Confirmed in a different form**: the saving is forced by unmet demand (30.8 % in week 1), not chosen (E1 no effect); no channel turns it into capacity |
| H2 | Nothing replaces a lost wage | **Real but secondary**: broke blocks go hungry (food sufficiency 0.22 to 0.69 outside peasants), while money sits elsewhere |
| H3 | Mobility overshoots | **Confirmed as an amplifier** (E2, E3: −5 to −6 points of unemployment, 24 to 34 M more on the land); no effect on incomes |
| H4 | Supply ignores gluts | **Confirmed, and wider**: production ignores prices altogether (§2.4); E5 shows that free prices alone make it worse |
| H5 | Salaried professions over-entered | **Confirmed, with a fiscal effect** (§2.5); entry tests against vacancies |
| H6 | The demand spiral through ceilings | **Confirmed as an amplifier** (E4: unemployment 8.6 %, product per head +36 %) |
| H7 (added) | The payout strips working capital | **Rejected** (E10: no change) |
| H8 (found) | The system reserve is a money sink | **Confirmed** (E9; 12 % of money in two years) |
| H9 (found) | The opening world is short of goods | **Confirmed** (§2.3); a calibration question |
| H10 (found) | No short-run supply response to margins | **Confirmed** (§2.4) |
| H11 (found) | The treasuries empty in nine months | **Confirmed** (§2.5) |

## 5. The mechanism in plain words

The world opens with more money chasing goods than the workshops, mills and shops can supply.
Households keep what they cannot spend. Prices of scarce inputs climb fast, but the producers who
use them keep producing at a loss until their cash runs out, and then stop; their suppliers lose
their buyers and stop too, and their workers lose their wages. The state, paying a growing number
of clerks and bureaucrats from a shrinking income tax, runs dry and stops paying them. Meanwhile
every repair bill and freight charge sends money into an account that never spends it. The money
that remains collects in the households of the few places that still pay well, which cannot buy
more because the goods are not there, and in a reserve nobody draws on. Elsewhere people have no
cash, buy less food and die sooner. Labour mobility and the staffing ceilings make each step
larger, but they do not start it.

## 6. Proposed fixes (structural; in this order; each with a cause-isolating test)

| # | Fix | What it changes | Cost |
|---|---|---|---|
| F1 | **Close the sink.** Upkeep becomes real purchases: the building buys the maintenance goods and services its upkeep stands for in its own market (the RUSD value of `dailyUpkeepRUSDAtLevelOne` split over goods and services in a data table, sourced or provisional), so the money reaches producers. Freight is bought as transport services from the origin market's transport producers. Military procurement buys armaments in the home market until S19 replaces it. The system reserve then receives nothing; its opening balance is zero | `settlement.ts`, `trade.ts`, `military.ts`; a data table; one more production-demand row per building and day at the existing tier 5 | Small; well inside 10 % of the day (one row per building, the maintenance-input path exists) |
| F2 | **Producers respond to prices.** Each day a building's throughput is limited to the level at which its variable cost at today's prices (inputs, and wages at its paid wage) is covered by its output's price, with a stock-cover target per good and spoilage for perishable goods (produce, dairy, fish; sourced rates or provisional). Subsistence and own-consumption farms are exempt. This replaces the monthly ceiling's role as the only response; the ceiling stays for hiring | `day.ts` production demand, `production.ts`; constants; data (perishability) | Medium; the cost is computed today already (`desiredCost`); a margin test per building per day |
| F3 | **The state lives within its means.** Administration (and the other institutions) hire up to what their budget funds; over-entry into bureaucracy then fills vacancies only (with F5). To be confirmed in code before the change | `labourMarket.ts` institution assignment, `fiscal.ts` | Small |
| F4 | **Investment closure** (Q13, first slice of S10): an owner whose building has been profitable for twelve months, is staffed to its ceiling and faces unmet demand or a price above its cost orders an expansion at the month's close, paid from the owner's cash above the reserve, built by the construction system (materials and labour bought in the market) | `construction.ts`, `types.ts` (owner and payer on a project, an expansion project), schema 37 | Medium; a month-close pass over buildings (19,500), measured |
| F5 | **Labour flows to jobs.** Entry into salaried professions against vacancies (H5); arrivals ahead of jobs small and stated; movers compare real incomes on one basis (in kind and local prices); a return flow to the land (H3); and (plan Q45) the peasant alternative-income wage floor measured correctly: labour income per eligible worker, in kind at local prices, smoothed from a day-0 value, instead of the whole income ÷ assigned workers copied raw (plan §12.2; E11 shows that removing the floor is worse) | `mobility.ts`, `labourMarket.ts` (the floor), constants | Small (monthly) |
| F6 | **Relief and informal work** (H2), only if F1 to F5 leave broke blocks hungry: the relief law of Q12 and the Lewis fallback of the brief. Evidence for its scope (plan Q60): at day 333 of the final F3 run the lower stratum holds 55.9 bn RUSD (36.4 on day 0), half of it in 4.7 % of its persons (laborer blocks of the high-wage provinces), while peasants' cash falls from 5.50 to 0.36 bn and 94 % of the stratum is below subsistence; with the buffer-stock question (§6, below), decided after F5's results | as the plan | as the plan |
| F7 | **Opening calibration** (H9, the data items). Added by plan Q61: the one subsistence farm of each of 17 UK and Australian provinces opens with 18,000 to 63,000 RUSD a year of value added per worker, which sets F5's floor far above laborers' wages there (80 % of the 101.5 bn a year it adds on day 0). Then: measure, per good, day-0 funded household and input demand against supply and against the sourced 1900 consumption, and report which side is off; the eight markets opening at the price floor; the US first week (Q9); the Russian and Italian mills (Q10); fibre coverage (Q11); then reconsider F2's wage choice (plan Q37: (B) inputs-only daily rule chosen; (A) short time with a full-cost rule to revisit once opening prices are set against wages); and (plan Q50) the opening deficit: P2b sizes the appropriations from a GNP revenue share (7.8 %) of covered value added, but applies the same 7.8 % as an income tax on wages alone, so the 1900 appropriations are 1.9 times revenue (21.9 against 11.5 bn RUSD a year) | data generators, v17 | Data work; no day cost |

Not proposed: changing the propensity to consume, the wealth drawdown rate, wage speeds, the price
bounds or the AI. If the 24-month runs after F1 to F5 show the cash still idle in households, a
buffer-stock spending rule (spend cash above a target buffer over a stated time) would be the
structural candidate, and I would bring it to you with its evidence rather than add it.

After each fix: a 24-month run against E0 and the previous fix, reported in the commit and the
report. Then the 10- and 25-year runs of the brief.

## 7. Questions

**Q21. Approve the diagnosis and the fixes F1 to F7 in this order?** **Recommended: yes.** F1, F2,
F4 and F5 are the brief's design intent (investment, supply response, mobility on one basis); F3
and the sink are new and structural.

**Q22. The subsistence band.** On day 0, 58.3 % of the lower stratum is below the committed basket
by the P7 measure, so "under 15 % for 1900 to 1925" cannot be met by stopping the collapse. Options:
(a) keep the measure and the band, and make the 1900 incomes or the basket a data question (F7);
(b) keep the measure, and change the band to "no rise of more than 5 points above the 1900 level
outside war and famine, and falling by 1913"; (c) measure hunger rather than income: the share
of lower-stratum persons whose food sufficiency is below 0.9, under 15 % outside war and famine.
**Recommended: (b) and (c) together**: (b) because the start is the calibrated 1900 world and
history is a reference, not a target (Q17), and (c) because it measures what the player would call
subsistence (people fed), which the P7 measure does not (a household below the line still buys its
basket from cash).

**Q23. The opening shortage (F7).** If the per-good measurement shows the demand side too high
(committed quantities or opening incomes) rather than supply too low, may the demand data change?
Supply cannot rise by placing buildings beyond sourced output (your rule of 2026-11-10).
**Recommended: measure first in F7, and bring the per-good table to you before any data change.**

**Q24. F1's design.** Upkeep as purchases of maintenance goods and services in the building's
market, freight as transport services, military procurement as armaments bought at home until
S19. **Recommended: yes.** The alternative (the system account spends its receipts back as
household income) would be a transfer with no payer in reality, which the brief forbids.

**Q25. F2's design.** A daily margin test with a stock-cover target and spoilage, subsistence farms
exempt. **Recommended: yes.** It is the supply curve the model lacks; the staffing ceiling stays
for hiring and firing.

**Q26. The relief law (F6) waits** until F1 to F5 are measured. **Recommended: yes**, so it is
added only if the evidence still asks for it.

## 8. Commands

| Command | Result |
|---|---|
| `node dist/longRun.js --years 2 --out out/e0 --funds --checkpoints` (packages/bench) | 730 days, no failure; 519 s for the first year; hash `4c0c967ac24784a4` |
| The same for E1 to E10 from their worktrees (E7 with `--ai off`, E0b with the phase probe) | all 730 days, no failure |
| Scratch, `out/*.mjs` (git-ignored): `checkpoint-blocks`, `cash-by-country`, `planned-vs-actual`, `unmet-by-good` (7 days at full detail), `quarter-prices` (90 days), `subsistence-by-profession` | the tables of §2 |

## 9. Fix results

### F1 — the sink closed (2026-11-17)

Design and answers: plan §10 and §0 (Q24, Q27 to Q36). Run: `node --max-old-space-size=4096
dist/longRun.js --years 2 --out out/f1 --funds` in `packages/bench`, simulation 0.33.0, data v17,
730 days, no failure, 923 s; final hash `342db259323a6c93`. The same run on the final code (after the table-driven booking below) gives the same hash and table (919 s).

- **The money stays in circulation.** The system reserve is gone; designated cash is 111.17 bn
  RUSD at every month end, as in E0. Buildings bought 20.54 bn of maintenance in 24 months
  (E0: 13.44 bn paid as money to the reserve, plus maintenance goods booked as inputs), and
  0.145 bn of freight.
- **Better than E0, short of E9.** Unemployment 13.8 % at 24 months (E0 14.7 %, E9 14.0 %);
  textile output in year 2 is 3.7 times E0's (423,080 against 114,511 kg a day) but under
  half of E9's; product per head 163 RUSD (E0 142, E9 190); population 1,555.9 M (E0 1,551.5,
  E9 1,566.1); below subsistence 92.0 % (E0 92.8 %, E9 86.0 %). E9 was not a fix: its payers
  kept the money and paid no real cost for half their upkeep. In F1 buildings pay all of it
  to producers, so their cash still drains; the purchases fall from 1.31 bn in month 1 to
  0.27 bn in month 24 as the cash ratio bites. The remaining collapse is that of §2.3 to §2.5
  (F2 to F5).
- **What upkeep asks for.** At reference prices the 1900 buildings ask for 4.07 bn of upkeep
  a month (machinery 40.9 %, construction materials 27.5 %, commerce and transport services
  11.7 % each, finance services 5.8 %, ships 2.1 %, electrical equipment 0.3 %). Opening
  prices are about 0.4 of reference, so the 1.31 bn bought in month 1 is most of it. Machine
  works exist in only 10 of 63 markets; the per-good fill is a question for F7.
- **The ordinary day.** `perfPhases 2 12`, three runs, after the settlement booking was made
  table-driven: 1,017.7, 1,023.8, 1,038.7 ms, median **1,023.8 ms**, under the stage ceiling
  of 1,042.6 ms (+7.5 % on 952.4 ms, the median of the unchanged code measured the same
  afternoon: 952.4, 941.4, 967.3). Before that change the median was 1,088.9 ms. The cost is in
  market clearing (+60 ms: the second production wave in every market and more purchase
  rows), settlement (+7 ms) and production demand (+14 ms). **F2 to F7 have about 19 ms of the
  stage's budget left.**

### F2 — producers respond to prices (2026-11-18)

Design and answers: plan §11 and §0 (Q25, Q37 to Q43). Run: `node --max-old-space-size=4096
dist/longRun.js --years 2 --out out/f2 --funds` in `packages/bench`, simulation 0.33.0, data v17,
730 days, no failure, 955 s; final hash `a937da0eea9e2434`. Versions unchanged; the save gains
fields within schema 37 (plan §11.6), the protocol is unchanged.

- **What changed.** Each day, before the market clears, every production building runs at
  `u = min(u_margin, u_cover)` of its capacity. `u_margin` ramps from 0 at `R = 1` to 1 at
  `R = 1.1`, where `R` is output value ÷ input cost at the posted prices (Q37 (B), Q39).
  `u_cover` stops output at twice a good's stock-cover target (Q40). It buys inputs for that
  share only. An own-consumption farm still grows what its household keeps (Q42 (a)). Produce,
  dairy and fish spoil, in markets and in transit (Q41). The labour month caps a ceiling at
  `ceiling × ū` when the building ran below capacity (Q38).
- **The gluts are gone.** Stock cover at month 24, world stock ÷ the month's use, F2 against F1:

  | Good | F2 (days) | F1 (days) |
  |---|---:|---:|
  | produce | 4 | 567 |
  | dairy | 4 | 192 |
  | fish | 1 | 259 |
  | livestock | 40 | 446 |
  | sugar | 217 | 3,132 |
  | clothing | 27 | 502 |
  | textiles | 20 | 84 |
  | cotton | 930 | 18,225 |

  `produceStockDays` is 2.0. Cotton is still 15 times its 60-day target. It is stock made
  before the rule bites, in markets that use little of it. It does not spoil, and trade does
  not take it to the mills. That is not investigated here.
- **Outcomes against F1, E0 and E9** (§3):
  - Below subsistence at 24 months falls to **85.2 %** (F1 92.0 %, E9 86.0 %).
  - Textile output in year 2 is **910,098 kg a day**, 2.2 times F1 and close to E9's 936,619.
  - Population is 1,555.5 M, as in F1.
  - Unemployment is **15.2 %** at 24 months (F1 13.8 %, E0 14.7 %): worse. Labourers' is
    25.1 % (F1 22.5 %).
  - Product per head falls to 126 RUSD (F1 163). The measure values output, not sales, and
    F1's gluts counted in it.
  - Buildings hold 5.5 bn of cash at the close (F1 2.2 bn).
- **Where the released workers come from.** At month 24, 3,148 farms have a ceiling below 1,
  at a mean of 0.25 (F1: 1,095 at 0.54). These are the farms the cover rule slows, and their
  workers are released as Q38 intends. Nobody hires them. Demand is the cause, which is F3 to
  F5's ground.
- **Prices at a bound** barely move: lower / upper bound in 1,680 / 757 market-good pairs at
  month 24 (F1 1,727 / 833). The rule removes oversupply, not the floor-priced goods that have
  no local buyers.
- **The §2.4 textile chain, first quarter** (`out/f2-quarter.txt`):
  - Cotton rises to 1.06 of its 1900 price by day 60. Textiles reach 0.88, clothing 0.46.
  - From about day 20, the workshops' clothing is worth less than their textiles. The margin
    rule then holds them back: 2,167 workshop levels on day 30, 775 on day 90.
  - Utilisation through the quarter: workshops 0.72 to 0.99, textile mills 0.53 to 0.99,
    peasant workshops 0.24 to 0.91.
  - Cash still falls over the quarter: workshops 3,850 M → 2,145 M, mills 1,870 M → 400 M.
    Under (B) the rule weighs inputs only, and a building paid its wage bill until the next
    labour month (Q37: reconsider in F7).
- **Spoilage over the first quarter**, as a share of marketed production: fish 1.7 %, dairy
  10.4 %, produce 4.6 %.
- **A defect found and fixed.** The first 24-month run (`out/f2-ratchet`) applied Q38 literally,
  `min(rule, ceiling × ū)`. At `ū = 1` that stopped every ceiling from rising, so it fell month
  after month:
  - unemployment 17.3 % / 22.4 % at 12 / 24 months;
  - labourers 46.8 %;
  - product per head 98;
  - 4,194 farms at a mean ceiling of 0.18.

  The cap now binds only when `ū < 1` (plan §11.4), and a regression test covers it.
- **The ordinary day.** `perfPhases 2 12`, three runs each, F1's commit and F2 alternated in one
  sitting (the per-phase medians differ only where shown):

  | Phase | F1 (ms) | F2 (ms) |
  |---|---:|---:|
  | Runs | 997.2, 1,016.3, 1,037.5 | 1,037.0, 1,031.2, 1,012.3 |
  | **Median** | **1,016.3** | **1,031.2** |
  | market-supply-response (new) | 0.0 | 32.4 |
  | market-production-demand | 48.6 | 23.4 |
  | market-clearing | 271.3 | 266.0 |
  | settlement | 147.6 | 141.6 |
  | offtake (new) | 0.0 | 0.8 |
  | spoilage (new) | 0.0 | 0.3 |

  - The median day costs +14.9 ms (+1.5 %), under the stage's 1,042.6 ms guide. That is
    within the runs' spread: F1's three span 40 ms.
  - Most of the new phase is capacity computed earlier. It is cached for the day, and
    production demand falls by 25 ms. The rule itself costs about 7 ms.
  - One waste was removed: the technology factor is now cached per (definition, country)
    with the rule, not computed per building.
  - A first set of runs earlier that day gave 1,070.7 ms (1,092.7, 1,070.7, 1,069.2). The
    unchanged phases were up as much as the new one, so that was the machine, not F2.
  - **F3 to F7 have about 11 ms of the guide left** at today's F2 median.
- **For S2.** The rule fits the market week unchanged (plan §11.5; the two-cadence test
  passes). Three proposals:
  1. Decide `u` once a round, not once a day.
  2. Smooth offtake and spoil stocks per round.
  3. Most of all, keep building capacities between rounds and recompute them only when
     staffing or levels change. Capacity is most of the 32 ms, and today it is recomputed
     every day.
- **Tests.**
  - Added: `packages/tests/src/economy/supply-response.test.ts`, 21 tests. They cover the
    margin, the cover, the exemption, spoilage in markets and in transit, the ceiling (with
    the regression), the two cadences, conservation, determinism, the save round trip and
    rejection, the data and seven days of the 1900 world.
  - The 1900 world's determinism is checked outside Jest: two 7-day runs give equal hashes,
    `623a836b8eaaf095`. The suite's 900 MB heap holds only one 1900 world.
  - Two older tests failed because their fixtures built producers that lose money on
    inputs, which F2 now stops: M3f "releases unused production inputs" and P5b "the consumer
    buys the same day's output". With the designer's answer to plan Q44, each fixture now
    prices the output so `R ≥ 1.1`, and every assertion is unchanged. Both pass.
  - The hash pins fail until the re-recording commit (Q6).

### F3 — the state lives within its means (2026-11-18)

Design and answers: plan §12 and §0 (Q45 to Q51). Run: `node --max-old-space-size=4096
dist/longRun.js --years 2 --out out/f3 --funds` in `packages/bench`, at `29f5bba`, simulation
0.33.0, data v17, 730 days, no failure, 952 s; final hash `2bc9245f394129b5`. No version, save,
data or protocol change (Q51).

- **What changed.** At each employment refresh, every country's institution posts are sized
  to `s × appropriation`, where `s = clamp((R + max(0, C − Z) ÷ 1 year − X) ÷ A, 0, 1)`:
  - `R` is last month's revenue, annualised;
  - `C` is the treasury's cash and `Z` its reserve target;
  - `X` is welfare and interest, met first;
  - `A` is the five institutions' appropriations.

  Staff above the new posts are released. Under Q49 (b) the AI's solvency test also counts the
  institutions' payroll.
- **The treasuries no longer empty.** Cash is 8.26 bn at month 1, 6.60 at month 6, 3.91 at
  month 12 and 1.28 at month 24. In F2 it was 0 from month 9. Payroll is always paid in full.
  The means share (weighted by appropriation) falls from 0.89 in month 1 to 0.41 in month 12 and
  0.195 in month 24, as revenue falls. By month 24, 65 of 67 countries are below 1.
- **Institutions shrink with revenue.** Staff (M), month 1 → 12 → 24:
  - administration 3.99 → 3.63 → 2.18;
  - schools 4.34 → 2.57 → 1.52;
  - all five institutions 9.41 → 6.77 → 3.98.

  From month 8 there are no vacancies: posts are below staff, and each refresh releases the
  difference. Bureaucrats' unemployment reaches 62.8 % at month 12 and 78.8 % at month 24
  (teachers 41.6 % and 61.9 %). Their over-entry (H5) continues and is F5's.
- **Outcomes, against F2** (§3):
  - unemployment 12.9 % / **17.0 %** at 12 / 24 months (F2 11.5 % / 15.2 %);
  - laborers 24.6 % / 28.4 % (F2 22.2 % / 25.1 %);
  - below subsistence 78.5 % / 90.8 % (F2 76.2 % / 85.2 %);
  - textile output in year 2 **90,797** kg a day (F2 910,098);
  - product per head 241 / 81 (F2 256 / 126);
  - population 1,550.4 M (F2 1,555.5 M).

  F2's rise in unemployment is not undone; it grows by another 1.8 points at 24 months.
- **The AI's taxes are the main cause.** With payroll counted (Q49 b), every AI is in
  "restore solvency" from its first decisions after 1 February. It raises income tax by one point
  per decision: the mean rate is 11.6 % in month 2, 20.0 % in month 4, and 24.7 % from month 6
  (65 countries at 20 % or more). In F2 it reached that level in month 12. In that state the AI
  never enters "relieve hardship", so no welfare is paid at all (F2: 1.0 to 2.7 bn a year).
  Lower-stratum income tax is 1.13 bn in month 5 (F2 0.52). Lower-stratum consumption is 1.89 bn
  in month 12 (F2 2.91). Textile sales are 0.03 bn in month 12 (F2 0.20), and textiles and
  clothing pile up: stock cover 226 and 195 days at month 12 (F2 18 and 30).
- **E12, F3 without the AI change** (scratch worktree at `29f5bba`, the payroll term removed
  from `annualOutlays`; deleted after the run). It **failed on day 333** (below), so it has
  months 1 to 10 only:

  | Month | Run | Unemployment | Treasury cash (bn) | Mean income tax | Welfare paid (bn) | Means share | Institution staff (M) | Lower consumption (bn) | Textile sales (bn) |
  |---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
  | 6 | F2 | – | 2.17 | 8.4 % | 0.13 | – | – | 3.69 | 0.64 |
  | 6 | F3 | 7.3 % | 6.60 | 24.6 % | 0.00 | 0.746 | 8.63 | 4.07 | 0.59 |
  | 6 | E12 | 7.6 % | 5.00 | 8.4 % | 0.12 | 0.389 | 4.71 | 4.19 | 0.76 |
  | 9 | F2 | – | 0.00 | 16.1 % | 0.09 | – | – | 3.55 | 0.33 |
  | 9 | F3 | 10.7 % | 5.26 | 24.7 % | 0.00 | 0.571 | 7.97 | 3.25 | 0.19 |
  | 9 | E12 | 10.7 % | 3.68 | 8.7 % | 0.11 | 0.237 | 3.45 | 3.61 | 0.35 |

  (F2's monthly unemployment was not recorded; the probe gained it in F3.) Without the AI
  change, the rule alone keeps the treasury solvent and the households' consumption and textile
  sales near or above F2's. It cuts the institutions harder: at an 8 % tax the revenue is
  small, so `s` is 0.24 by month 9.
- **A defect found: a failed day, from before F3.** E12 failed on 30 November 1900 (day 333)
  with `missing seller lot 31:7358` in `runProductionCore`. F2's build (`d0ae931`) fails on the
  same saved state, so the defect predates F3; this trajectory reached it. The cause, logged
  from the scratch build:
  - A steel works' lot of 14.899545405332473 was reserved by four buyers.
  - Three reservations (3.7249 + 3.7249 + 7.4498) sum to 14.899545405332474, one part in 10¹⁶
    more than the lot, within the reservation check's tolerance.
  - Consuming them takes the lot just below zero, and production removes it (`remaining <= 0`).
  - The fourth reservation, 1.78 × 10⁻¹⁵ of steel (rounding dust from the clearing), then finds
    no lot.

  The F3 run itself did not meet this state. A fix means a tolerance rule in production (plan,
  next question), so it waits for the designer.
- **Ceilings** below 1, buildings and mean ceiling, month 24, F3 against F2: agriculture
  3,490 at 0.23 (3,148 at 0.25), food processing 644 at 0.18 (683 at 0.38), textiles 993 at 0.16
  (764 at 0.15), manufacturing 1,623 at 0.24 (1,938 at 0.22), mining 998 at 0.12 (969 at 0.15),
  energy 464 at 0.07 (458 at 0.26), services 955 at 0.18 (816 at 0.13).
- **Prices at a bound**, lower / upper, month 24: 1,594 / 845 (F2 1,680 / 757).
- **The caveat of Q45.** Wages are still inflated by the alternative-income floor where it binds,
  so every F3 figure is measured on those wages until F5 corrects the floor.
- **Cost.** `institutionMeansShares` takes 0.16 ms on the 1900 world; it runs at each refresh
  (four times on a labour month's first day), and not on an ordinary day. A first version read
  the revenue with `governmentPeriodTotals`, which scans every account of the summary: 50.8 ms a
  call. The revenue is now read from each country's own accounts. The ordinary day: `perfPhases 2 12`,
  three runs each, alternated in one sitting with F2's commit (d0ae931, a temporary worktree):
  F2 1,145.6 / 1,121.8 / 1,119.3 ms, median 1,121.8; F3 1,202.8 / 1,133.3 / 1,118.4 ms, median
  1,133.3 (+1.0 %). Days 2 to 11 hold no refresh, so the new code does not run on them; the
  largest phase differences (household demand +8.1, clearing +5.8, settlement +5.5 ms) are in
  phases F3 does not touch, and F3's first run is the outlier. Both medians are above the
  1,042.6 ms guide on this sitting, F2's own by 7.6 % (it measured 1,031.2 ms on 2026-11-17), so
  the sitting was slow, not F3. For S2: compute the means share once when a period closes and
  keep it with the summary, as a scheduled job, instead of at each refresh.
- **Tests.**
  - Added: `packages/tests/src/economy/fiscal-means.test.ts`, 18 tests. They cover the formula,
    day 0, posts = `floor(s × appropriation ÷ wage)`, release and recovery, cash above the
    reserve, 60 days within the means (the treasury stays above its reserve, nobody unpaid, the
    schools paid), conservation of cash and people, determinism, the save round trip, and the
    AI's observation and decision.
  - The 60-day test fails with the rule switched off (a payroll shortfall of 35.8 RUSD), so it
    tests the rule.
  - The 1900 world's determinism is checked outside Jest: two 33-day runs, crossing the first
    capped refresh on 1 February, give equal hashes, `34bbeac4af04d276`.
  - `country-ai.test.ts` gains the new observation field in its three literals (0), with no
    expectation changed.
  - The hash pins fail until the re-recording commit (Q6). The full suite (`pnpm test`, 6,545 s):
    121 suites, 115 pass and 6 fail; 1,627 tests, 1,621 pass and 6 fail. Each failure is a hash
    pin: `perf-hash-equality` (D-165/D-166), `naming-audits` (M14), `replay`, `tick-validation`
    (D-125/D-126), `economy-roundtrip` (M3a digest) and `population/calibration` (line 277).
    `replay`, `tick-validation` and `economy-roundtrip` fail at F2's commit too (checked); the
    other three were not run at F2's commit.

#### F3 final: Q49 (b) reverted and the emptied lot fixed (Q52, Q53)

Commit `301e672`. Run: `node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/f3b
--funds`, 730 days, no failure, 963 s; final hash `ed45ec874feb3291`. Versions unchanged.

- **Q53.** The AI's solvency test no longer counts the institutions' payroll; the observation
  field and its tests are removed (`ai.ts` and `country-ai.test.ts` are F2's again).
- **Q52.** Every reservation's use is taken from its lot by one helper, `takeFromSellerLot`. On a
  lot already emptied and removed that day, a use within `QUANTITY_TOLERANCE × max(1, use)` of
  zero takes nothing and its reservation is released; a larger use still fails. Two regression
  tests in `production.test.ts` fail without the fix; E12's saved day 333 runs on this build.
  The economy suites (299 tests) pass.
- **Outcomes against F2 and the first F3 run** (§3): unemployment 12.9 % / **17.4 %** (F2
  15.2 %, F3 17.0 %); laborers 23.9 % / 29.5 %; below subsistence 78.0 % / 93.6 %; textile output
  in year 2 196,963 kg a day (F2 910,098); product per head 250 / 83 (F2 256 / 126). F2's rise
  in unemployment is still not undone.
- **The tax stays low and the revenue falls.** The mean income tax is 7.8 % to month 3 and
  11.1 % at month 24 (2 countries at 20 % or more). Income-tax revenue falls from 1.07 bn in
  month 2 to 0.16 bn in month 12 and 0.11 bn in month 24 (F2 0.67 and 0.41, at its higher
  rates). Welfare is paid (0.05 to 0.21 bn a month).
- **The means share follows the revenue down.** The terms, bn a year, month 2 → 12 → 24:
  revenue `R` 13.92 → 1.87 → 1.33; welfare and interest `X` 1.28 → 1.13 → 0.62 (the welfare
  actually paid, so the rule does not over-reserve); drawdown 7.78 → 2.77 → 0.95; appropriations
  21.91 throughout. The share is 0.810 → 0.160 → 0.076, every country below 1 from month 4.
- **Institutions.** Staff 9.41 M in month 1, 2.53 M in month 12, 1.28 M in month 24; payroll
  0.15 bn a month at month 24 (F2 0.34). Bureaucrats' unemployment 83.2 % and 90.4 % at 12 and
  24 months, teachers' 73.6 % and 83.4 %. Treasury cash 2.77 bn at month 12, 0.95 at month 24.
- **Reading.** The rule does what it says: the state pays everyone it employs and stays above
  its reserve. But the state the 1900 world opens with costs more than it raises (21.9 bn a
  year of appropriations against 13.9 bn of revenue in month 2; Q50, F7), so the rule halves it
  within three months, and the released bureaucrats and teachers have no
  route to other work (F5). F2 instead spent its 8.6 bn of cash within nine months and then
  paid out what it took in; that spending kept the tax base higher. Stock cover at month 24
  (F2): cotton 13,665 days (930), clothing 403 (27), timber 1,581 (86).

### F5 — labour flows to jobs (2026-11-18)

Design and answers: plan §13 and §0 (Q55 to Q62). Three commits, one per rule (Q59):
`0234563` (rule 1), `b293049` (rule 2), `339491c` (rule 3). Run: `node --max-old-space-size=4096
dist/longRun.js --years 2 --out out/f5 --funds` in `packages/bench`, on a scratch worktree whose
simulation package equals `339491c` (checked with `git diff`), simulation 0.33.0, data v17,
730 days, no failure, 1,090 s; final hash `f858afbe8c80ec14`. No version, save, data or protocol
change (Q59).

- **What changed.**
  - *Rule 1 (Q55).* Arrivals into a profession, by mobility or by migration (including into a
    block that exists), are limited to `vacancies + max(0, u_f × labour force − unemployed)`,
    `u_f` = `FRICTIONAL_UNEMPLOYMENT_RATE` = 0.04 (PROVISIONAL). `MOBILITY_AHEAD_OF_JOBS_SHARE`
    is deleted. Mobility and migration share one tally of the room used in a month.
  - *Rule 2 (Q56).* A household move compares income per person:
    `ln((E_b·e_b) ÷ (E_a·e_a)) − θ`, `e` the household's earners per person in each profession
    (`e_a` its eligible workers ÷ persons; `e_b` its working-age persons × the destination's
    participation ÷ persons). A literate individual's move still compares per worker. A household
    uses room at `e_b` workers per mover.
  - *Rule 3 (Q57 (b), Q61, Q62).* The wage professions' floor is what a worker earns on the land:
    the value added of the province's family farms (buildings a subsistence block owns and
    works) ÷ (the subsistence blocks' eligible workers + the hired workers on those farms).
    Value added is the month's realised throughput (capacity × mean utilisation) × (outputs ×
    technology factor − inputs) at smoothed prices, a year of days (`measureLandIncome`,
    `landIncome.ts`). The world opens at the day-0 measure (farms at capacity); each labour month
    moves it 1/12 of the way to the month's measure. The old measure (the subsistence blocks'
    whole income ÷ their assigned workers, profit paid out included) is deleted.
- **Outcomes, against F3 final** (§3): unemployment 9.4 % / **11.3 %** at 12 / 24 months (F3
  final 12.9 % / 17.4 %); laborers 18.7 % / 22.5 % (23.9 % / 29.5 %); below subsistence 75.6 % /
  83.1 % (78.0 % / 93.6 %); textile output 3,962,789 / 786,487 kg a day (3,271,226 / 196,963);
  product per head 286 / 130 (250 / 83); population 1,559.3 M (1,551.7 M). The lower stratum's
  wage income in month 24 is 2.23 bn (F3 final 1.86). F5 is the best of the fixes so far at
  24 months on unemployment, the share below subsistence and population, and it ends F3's rise
  in unemployment; it does not end the decline: product per head still halves in year 2 and
  83 % of the lower stratum is below subsistence.
- **The rules separated** (scratch instruments, each a 24-month run from a temporary worktree,
  deleted after the run):

  | Run | Rules | Unemployment 3 / 6 / 12 / 18 / 24 months | Laborers 12 / 24 | Clerks in the labour force, 24 months (M), unemployed | Hash |
  |---|---|---|---|---|---|
  | F3 final | none | 8.8 / 7.6 / 12.9 / 14.8 / 17.4 % | 23.9 / 29.5 % | 20.13, 68.7 % | `ed45ec874feb3291` |
  | E13 (`0234563`) | 1 | 8.5 / 6.8 / 11.5 / 11.6 / 12.3 % | 25.2 / 24.7 % | 9.63, 35.1 % | `af708c3a39f74a24` |
  | E14 (`b293049`) | 1, 2 | 8.5 / 6.8 / 11.0 / 11.2 / 12.0 % | 23.8 / 24.4 % | 9.63, 35.9 % | `ee645e2e355d2a90` |
  | E15 (`339491c` with rule 2's mobility change reversed) | 1, 3 | 7.9 / 6.3 / 8.9 / 11.5 / 12.1 % | 17.8 / 24.2 % | 9.49, 33.1 % | `7116aef13691b13b` |
  | F5 (`339491c`) | 1, 2, 3 | 7.9 / 6.4 / 9.4 / 10.3 / 11.3 % | 18.7 / 22.5 % | 9.48, 32.4 % | `f858afbe8c80ec14` |

  - *Rule 1 does most of the work.* It halves the clerks' over-entry (H5) and cuts unemployment
    at 24 months by five points. Bureaucrats and teachers stay mostly unemployed (87.6 % and
    81.9 % at 24 months in F5): their posts shrink with revenue (F3), and nothing takes them out
    of those professions faster than the pressure rule does.
  - *Rule 2 depends on rule 3.* On F3's floor (E14 against E13) it cost year-2 textile output
    (185,196 against 537,132 kg a day) and product per head (80 against 104) for 0.3 points of
    unemployment. With rule 3 (F5 against E15) it is better on every column at 24 months:
    unemployment 11.3 % against 12.1 %, below subsistence 83.1 % against 84.8 %, textile output
    786,487 against 646,917, product per head 130 against 113. Rule 2 stays. Year-2 textile
    output varies widely between runs of nearby rules, so the textile column is the weakest
    evidence; one seed.
  - *Rule 3 acts in year 1.* With it, unemployment at 12 months is 8.9 to 9.4 % against 11.0 to
    11.5 % without it, and laborers' 17.8 to 18.7 % against 23.8 to 25.2 %. The old floor began
    at 0 and, in the first labour month, would have floored 79 M workers (about +190 bn a year
    of wage bill, measured on F3's day 0); the new one floors 15.7 M on day 0 (+101.5 bn), 80 %
    of it in 17 UK and Australian provinces whose one subsistence farm adds 18,000 to 63,000
    RUSD a year per worker (Q61: their opening data are F7's). Measured on day 333 of F3 final,
    the new rule floors 0.18 M.
- **Stock cover and bounds**, month 24, F5 against F3 final: cotton 785 days (13,665),
  clothing 125 (403), timber 351 (1,581), sugar 373 (1,962); market-good pairs at a lower /
  upper price bound 1,727 / 735 (1,627 / 815).
- **Cost.** `perfPhases 2 12` and `perfPhases 0 32`, three runs each, alternated in one sitting with
  F3's commit (`301e672`), both from temporary worktrees (`out/f5-perf.txt`).
  - Ordinary days (2 to 11): F3 1,041.3 / 1,053.8 / 1,048.1 ms, median 1,048.1; F5 1,073.7 /
    1,066.4 / 1,054.1 ms, median 1,066.4 (+1.7 %). None of F5's code runs on those days (the
    labour phase runs on a labour month's first day). The difference is in market clearing
    (+11.2 ms, mean of three runs) and trade dispatch (+7.3 ms): rule 3 opens the world with the
    floor, so wages, and with them demand and trade, differ from day 0. F5's median is 2.3 %
    above the 1,042.6 ms guide; F3's own is 0.5 % above it on this sitting.
  - The labour month (days 0 to 31; day 31 is 1 February): mean day F3 1,186.3 / 1,154.6 /
    1,156.6 ms, F5 1,163.2 / 1,159.5 / 1,155.4 ms; day 31 F3 4,179.3 / 4,147.8 / 4,188.7 ms
    (median 4,179.3), F5 4,209.7 / 4,146.1 / 4,132.0 ms (median 4,146.1, −0.8 %). The phase that
    holds the floor's measure (`labor-month-start`, mean over the 32 days) is 2.84 / 2.80 / 2.86
    against 2.87 / 2.95 / 2.86 ms, about 1 ms on day 31; the labour phase (`migration`) is
    74.4 / 74.9 / 74.3 against 73.7 / 72.7 / 73.0 ms. `measureLandIncome` visits every building
    once a month, inside the labour phase; for S2 it is a monthly job of its own.
- **Tests.** Added in `packages/tests/src/economy/labour-flows.test.ts`, 13 tests: rule 1 five
    (the room formula, a profession above the frictional rate gains nobody while vacancies draw
    movers, migration into an existing block, determinism), rule 2 two (the pressure formula,
    households weigh their earners), rule 3 six (worked by hand on the M5 world, hired workers,
    profit and cash do not enter while utilisation and prices do, what is a family farm, the
    monthly smoothing, conservation and determinism). The rule 1 and rule 2 fixtures were checked
    to fail with the old rule restored (19 migrants; 59 peasants leaving). Changed (Q62 (a)):
    `money-calibration.test.ts`, the day-0 wage. The touched suites (15, 176 tests) pass. The
    full suite (`pnpm test`, 6,405 s): 122 suites, 116 pass and 6 fail; 1,640 tests, 1,634 pass
    and 6 fail. Each failure is a hash pin (Q6): `perf-hash-equality`, `naming-audits`,
    `replay`, `tick-validation`, `economy-roundtrip` and `population/calibration`, the same six
    as F3.
- **Departures from the plan** (also in the plan's progress notes):
  - Mobility and migration share one tally of the room used (`PhaseIndex.roomUsed`), so the
    two cannot fill the same vacancies twice; §13.3 did not say.
  - A household mover uses room at the destination's earners per person (`e_b`), not at the
    participation rate.
  - Rule 3 was implemented before its tests, to measure Q57's stop condition on day 0 (it
    fired: Q61). Its six tests came after, against the built rule.
  - Q62 (a) changes an older test, `money-calibration.test.ts`: the day-0 wage (base and paid)
    is the larger of the table wage and the floor where the floor applies.

### F7a — the textile chain (2026-11-19)

Design and answers: plan §14 (F7), §15 (the F7a plan note) and §0 (Q64 (a), Q10 (b), Q11, Q72
to Q76). Commit `5bcb6ab`, data version `m3-economy-v18` (Q71; it covers all of F7);
simulation 0.33.0, schema 37 and protocol 26 unchanged. Run: `node --max-old-space-size=4096
dist/longRun.js --years 2 --out out/f7a --funds` in `packages/bench`, on a scratch worktree at
`5bcb6ab`, 730 days, no failure, 949 s; final hash `d112048712f1a125`.

- **What changed** (all in the generator; `node scripts/p7/build-labour-1900.mjs`).
  - *Wool (Q64 (a), Q72 (a)).* The ranch's joint wool per throughput unit is no longer typed in
    (`TEXTILE_CALIBRATION.ranchWool.solvedTo = "woolWorld1900"`). After the placement
    converges, it is solved so that world wool at the placed ranch capacity, fully staffed and
    with the technology factor, equals the 1900 clip (913 M kg, Cherington 1916, D-148 item 12):
    28,033.18 throughput units a day give **89.2369 kg a unit** (was 34.4), 913.08 M kg a
    year. The ranch's value added rises with it, and D-135 A3 re-solves its level, not its
    technique: ranch levels 12,196 → 13,982 (+14.6 %). Modelled cotton ÷ the sourced crop moves
    from 0.893 to 0.925 (inside its band). At the generator, the mills' wool demand is 1.009
    of world output.
  - *The Russian and Italian cotton mills (Q10 (b), Q74 (a)).* Each market's cotton share is
    the sourced fibre share `s = cotton spun ÷ (cotton spun + bast spun)`, the cotton spun
    being imports plus the home crop (`cottonSpinning1900`, Board of Trade foreign abstract 29,
    table 20). Bast mills are placed only for `(1 − s)` of the market's textile demand.
    Russia: s = 0.4277, bast mills 256,697 kg a day (cut 716,484), cotton mills 192,090.
    Italy: s = 0.4741, bast 165,761 (cut 159,961), cotton 147,389. No textile mill is replaced.
  - *Fibre coverage (Q11, Q75 (a)).* Five production rows were found and added, all sourced:
    United States hemp 5.33 M kg (the 1900 census abstract), Japanese hemp 9.95 M kg (the
    Japanese financial and economic annual of 1906), Formosan ramie 0.61 M kg and jute 0.89 M kg
    (the same table), and Swedish flax and hemp together, 1.65 M kg (the Swedish statistical
    yearbook of 1917). Nothing was found for German, Italian or Japanese flax, Chinese hemp, or
    ramie elsewhere; no estimate and no later-year figure was added. The fibre farms' 1900
    outputs are now the production rows summed (2,464.4 M kg), checked in the generator.
- **The opening week** (`out/f7-goods.mjs`, `f7-days.mjs`, `f7-chain.mjs`, `f7-wool.mjs`;
  `4cdef11` → `5bcb6ab`; short is the share of funded demand not met, at opening prices):

  | Good | Short day 0 | Short day 1 | Short, mean of days 0 to 6 | Markets short > 10 %, day 0 |
  |---|---|---|---|---|
  | wool | 63 % → **20 %** | 94 % → **42 %** | 80 % → **38 %** | 20 → 10 |
  | cotton | 37 % → 37 % | | 39 % → 44 % | 12 → 13 |
  | bast fibre | 51 % → 52 % | | 65 % → 64 % | 6 → 6 |
  | textiles | 2 % → 2 % | 69 % → 50 % | 70 % → **54 %** | 5 → 5 |
  | clothing | 1 % → 1 % | 0 % → 0 % | 31 % → **18 %** | 0 → 0 |
  | household goods | 18 % → 20 % | 26 % → 19 % | 78 % → **63 %** | 10 → 10 |

  World output on days 0 to 5, M RUSD a day: wool 10.9 … 12.6 → 28.2 … 28.5; textiles 101.6,
  31.0, 32.3, 33.6, 35.3, 39.6 → 101.6, **48.4**, 51.3, 51.5, 54.0, 59.5; clothing 177.5,
  151.3, 61.4 … 80.3 → 177.5, 151.5, 94.1 … 99.4. On day 0, world wool output is 874 M kg a
  year against the mills' funded 865 M kg; the shortage left on day 1 (42 %) is the ranches and
  the mills being in different markets (Q73 (a): reported here, asserted in F7b).
- **Outcomes, against F5** (§3): unemployment 10.4 % / **15.5 %** at 12 / 24 months (F5
  9.4 % / 11.3 %); laborers 21.8 % / 33.9 % (18.7 % / 22.5 %); below subsistence 77.1 % / 90.4 %
  (75.6 % / 83.1 %); textile output 4,381,333 / 491,890 kg a day (3,962,789 / 786,487); product
  per head 289 / 96 (286 / 130); population 1,556.5 M (1,559.3 M). Stock cover at month 24:
  cotton 22,484 days (785), textiles 702 (27), clothing 342 (125), livestock 3 (46). The two
  runs track each other to month 12 (unemployment within 1 point); in January 1901 F7a's rises
  from 10.4 % to 13.7 % (F5 9.4 % to 9.9 %) and stays near 15 %. In month 12, manufacturing's
  revenue is about half of F5's (0.96 against 1.86 bn), and services' and mining's wage bills
  are lower; textile revenue reaches zero by month 24.
- **A second seed** (the designer's choice after the first run). Seed 20261024; F5 at
  `2b22a6f` and F7a at `5bcb6ab`, two runs in parallel; hashes `8c527bafc51deed5` and
  `0940011a391bf8e0`; no failure.
  - Unemployment 10.4 % / 12.1 % against 10.5 % / **14.0 %**.
  - Laborers at 24 months 24.9 % against 30.1 %.
  - Below subsistence 89.9 % against 94.5 %.
  - Textile output 3,654,455 / 122,780 against 4,052,310 / 156,901 kg a day.
  - Product per head 263 / 77 against 274 / 80.

  Year 1 is better with F7a on both seeds (textile output +10 %, product per head equal or
  higher). Unemployment at 24 months is worse on both, by 4.2 and 1.9 points, almost all of
  it laborers and attendants. On seed 2 the gap opens from about month 16 and grows steadily.
  Year-2 textile output and product per head depend more on the seed than on F7a: F5's year-2
  textile output is 786,487 on one seed and 122,780 on the other.

  **Reading.** F7a's data are right by their rule, and they improve the first year. But the
  textile chain still collapses in year 2 on both seeds (textile revenue near zero from
  month 18, cotton and textiles piling up unsold), and F7a leaves 2 to 4 points more
  unemployment at 24 months. The cause is not established. One guess is that larger ranches and
  more wool feed mills that fail anyway, so the year-2 collapse idles more workers. The
  regression is left open for F7b to F7e: the market-level fibre shortage, the opening
  shortage, and F2's wage choice. The designer accepted F7a on this record (option (a)).
- **Cost.** `perfPhases 2 12` and `perfPhases 0 32`, three runs each, alternated in one sitting
  with F5's commit (`2b22a6f`), both from temporary worktrees (`out/f7a-perf.txt`; Windows 11
  Pro, AMD Ryzen 5 2600, 8 GB, Node 24.22.1). F7a changes data only; no code runs differently.
  - Ordinary days (2 to 11): F5 1,102.6 / 1,102.4 / 1,117.4 ms, median 1,102.6; F7a 1,091.0 /
    1,099.2 / 1,050.9 ms, median 1,091.0 (−1.1 %).
  - The labour month (days 0 to 31): mean day F5 1,175.9 / 1,170.2 / 1,273.0 ms (median
    1,175.9), F7a 1,163.2 / 1,208.0 / 1,223.7 ms (median 1,208.0, +2.7 %). Day 31: F5
    4,287.9 / 4,347.0 / 4,503.2 ms (median 4,347.0), F7a 4,173.7 / 4,571.2 / 4,450.7 ms (median
    4,450.7, +2.4 %). The spread within each commit (F5's mean day 1,170 to 1,273 ms) is larger
    than the difference between them; the phases differ by what the changed opening data
    shift: market clearing, settlement and migration.
  - Both ordinary-day medians are above the 1,042.6 ms guide on this sitting (F5 +5.8 %, F7a
    +4.6 %); F5 measured 1,066.4 on its own sitting.
- **Tests.** Added in `packages/tests/src/data/world-1900.test.ts`: four tests, each checked to
  fail on `4cdef11`'s data.
  - World wool at day-0 capacity, fully staffed, equals the clip (within 0.5 %; the
    generator's own report within 1e-5).
  - The mills' wool demand is covered on day 1 (world opening stock against funded production
    demand).
  - The Russian and Italian cotton mills keep their share: s is recomputed from the sources;
    bast cloth = (1 − s) × demand within 1e-6, and cotton cloth is within 2 % of s × demand.
  - The fibres Q11 found are sourced production rows, and the fibre farms' outputs are their
    sums.

  Changed (Q76): the ranch's wool line in the same file now asserts the solved value instead
  of 34.4. The touched suites (20, 324 tests) pass except the allowed Q6 pin in `naming-audits`
  (expected `d5ff5c1cdfd51d46`, received `166bfb02af4da3ac`). The full suite (`pnpm test`, 6,413 s): 122 suites, 116 pass and 6 fail;
  1,644 tests, 1,638 pass and 6 fail. Each failure is a hash pin (Q6): `perf-hash-equality`,
  `naming-audits`, `replay`, `tick-validation`, `economy-roundtrip` and `population/calibration`
  (line 277), the same six as F5.
- **Departures from the plan** (also in the plan's progress notes):
  - The day-1 test is defined on the world's opening stock of wool against the mills' funded
    demand, not on `sellableSupply`, which is net of producers' funded demand.
  - Tolerances: 2 % for the cotton mills' cloth, because the D-166 P2b scaling leaves Italy at
    0.986 of `s × demand`; 0.5 % for world wool measured from the world, because the world's
    capacity and the generator's differ by about 0.3 % (rounded levels).
  - The Swedish row is flax and hemp together, as the source gives them; ramie and the Swedish
    row are not in the bast fibre's price weights (no price was found for them).
  - Formosan jute was added because it is in the same table as the ramie row.
  - `s` is the fibre share, as approved; a share by cloth would give about 0.49 for Russia and
    0.54 for Italy.
  - `scripts/m11/build-world-data.mjs` has no check mode; run with `--check`, it rewrote the
    M11 files. They were restored from `4cdef11`, and only the version line was changed.
  - `out/f7-wool.mjs` hard-codes 34.4 kg in its "at capacity" line. That line is stale; the
    measured day-0 lines are the ones used here.
  - A second-seed pair (F5 and F7a) was run at the designer's request; the brief named one run.

### F7b — the opening supply (2026-11-19)

Design and answers: plan §16 (the F7b plan note) and §0 (Q77 (b), Q78 (a), Q79 (a), Q80 (a)).
Commits `5382929` (generator, data, tests) and `06fd007` (worker scenario and bundle); data
version `m3-economy-v18` (Q71), simulation 0.33.0, schema 37 and protocol 26 unchanged. Runs:
`node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/f7b --funds` and the same
with `--seed 20261024 --out out/f7b-s2`, in `packages/bench` on a scratch worktree at `06fd007`,
two runs in parallel, 730 days each, no failure, 1,065 s and 1,055 s; final hashes
`e4f1989e8113f180` and `f19a6a6c3d2534d6`.

- **What changed** (generator only, `scripts/p5b/placement.mjs` step 7; the routes are passed in
  from `p2b/trade_routes_1900.json`). For each storable good and market, d is the day's demand at
  the generator's balance (producers' inputs, upkeep and counted optional inputs, plus the
  households' planned quantities) and o the market's own output.
  - *Producers (Q77 (b)).* They open with min(d, o) × `opening-stock-days` (1), split by output.
    Before, they held one day of producer demand only, so households, who buy first (tier 1),
    took the stock the processors needed.
  - *Imports (Q78 (a)).* Where d > o, the largest warehouse holds (d − o) × the transit days of
    the shortest route to a market whose output exceeds its demand (else to any maker; else 1
    day). This replaces D-148's merchant stock, which covered only goods the market made none
    of, for one day. Transit days: 1 for 1,271 market-good pairs, 2 for 13, 3 for 3, 4 for 1,
    5 for 4. The import is the trade the placement assumes, not a sourced flow (§16.2).
  - The placement report records every figure (`calibration_1900.json`,
    `placement.openingStock`). Lots 5,337 → 9,708; opening stock of storable goods 359.5 →
    1,331.6 M RUSD at opening prices. The warehouses' capacity per level (C-19) follows the
    larger import stocks: two goods' capacities rise (good 29: 1,258 → 1,288; good 34: 113 →
    157).
- **The opening week** (`out/f7b-short.mjs`, at `5bcb6ab` → `06fd007`; short is the share of
  funded demand not met at opening prices, households' unmet funded quantity plus producers'
  funded quantity not used; %, days 0 / 1 / 2 / 3 / 6):

  | Good | F7a | F7b |
  |---|---|---|
  | grain | 35 / 9 / 10 / 11 / 12 | **0 / 1 / 4** / 10 / 13 |
  | food products | 53 / 35 / 23 / 26 / 34 | **2 / 5 / 16** / 29 / 35 |
  | dairy | 100 / 23 / 28 / 26 / 27 | **1 / 4 / 16** / 39 / 35 |
  | livestock | 7 / 16 / 11 / 8 / 12 | **0 / 2** / 8 / 21 / 17 |
  | produce | 11 / 32 / 20 / 16 / 21 | **1 / 5 / 17** / 29 / 29 |
  | sugar | 59 / 66 / 66 / 66 / 60 | **2 / 40** / 64 / 69 / 55 |
  | clothing | 18 / 34 / 36 / 41 / 39 | **2 / 5 / 17** / 32 / 38 |
  | household goods | 26 / 41 / 77 / 88 / 80 | **5 / 11 / 52** / 85 / 85 |
  | textiles | 2 / 18 / 48 / 48 / 44 | 0 / **2** / 53 / 56 / 50 |
  | wool, cotton | 0 / 50 / 47 / 48 / 41; 0 / 51 / 49 / 52 / 45 | the same within 5 points |
  | machinery | 31 / 51 / 58 / 54 / 62 | **27 / 33** / 51 / 55 / 56 |
  | ships, electrical equipment | 50 / 70 / 69; 50 / 82 / 97 | the same |
  | fertiliser | 42 / 66 / 88 / 99 / 99 | 42 / 51 / 87 / 100 / 100 |
  | rubber, tin, silk | 0 on day 0, 78 to 98 after | the same |

  The opening stock covers the first one to two days; from day 3 the shortages are back at
  F7a's level or a few points above it. Rubber, tin and silk were already covered on day 0 by
  D-148's merchant stock, and they are empty from day 1 on both, because their makers ship only
  their own surplus. The upkeep goods (machinery, ships, electrical equipment) and fertiliser
  stay short on day 0: the simulation's day-0 demand for them is larger than the generator's
  (fertiliser: the farms buy it where the generator does not count it, C-9), so the import
  stock, sized on the generator's demand, covers only part.
- **The tested day 0.** Dairy farms and food processors produce on day 0 in every market that has
  them (before: 41 markets with dairy farms made none). Every market's wool covers its mills'
  funded wool demand on day 0 (62 markets). On day 1 (Q80 (a), reported, `out/f7b-wool1.mjs`),
  26 of the 62 are short: the United States 66 %, Britain 93 %, the Netherlands 61 %, Australia
  65 %, Mexico 68 % and others; the world total still covers the mills (the F7a test).
- **Q79 (a), the food processors' grain.** The opening grain now covers both households and
  processors on day 0 and day 1 (grain short 0 % and 1 %). From day 3 it is back near 10 %:
  each day's opening stock is the previous day's closing stock, and Pass A still serves
  households' subsistence (tier 1) before the processors' inputs (tier 5). Carried on as a
  simulation question.
- **Outcomes, against F7a** (§3): unemployment 10.2 % / 15.9 % at 12 / 24 months (F7a 10.4 % /
  15.5 %); laborers 21.7 % / 36.6 % (21.8 % / 33.9 %); below subsistence 76.6 % / 94.0 %
  (77.1 % / 90.4 %); textile output 4,323,488 / 575,741 kg a day (4,381,333 / 491,890); product
  per head 284 / 95 (289 / 96); population 1,558.4 M (1,556.5 M). Seed 2: unemployment 9.7 % /
  **12.3 %** (F7a 10.5 % / 14.0 %); laborers at 24 months 25.5 % (30.1 %); below subsistence
  76.6 % / 93.3 % (75.8 % / 94.5 %); textile output 4,026,489 / 520,150 (4,052,310 / 156,901);
  product per head 281 / 105 (274 / 80).
  - By month (`out/f7a-months.mjs`, seed 1): F7b's unemployment is lower in months 2 and 3
    (3.7 % and 5.5 % against 6.3 % and 7.8 %) and in months 13 to 17 (by 1 to 3 points), and
    equal from month 18.
  - Stock cover at month 24: livestock 0 days (F7a 3), cotton 933 (22,484), textiles 46 (702),
    clothing 61 (342). Pairs at a price bound at month 24: 1,665 lower / 811 upper (1,691 / 780).

  **Reading.** F7b does what it was for: the empty opening shelves are filled, and the first
  months have less unemployment. It does not change the 24-month outcome beyond the seeds'
  spread (−1.7 points on seed 2, +0.4 on seed 1), and the year-2 regression left open by F7a is
  still open. The shortages that remain after day 2 are daily ones: the purchase order of Pass A,
  trade that ships only own surplus, and upkeep and fertiliser demand larger than the generator
  plans for. None of them is opening data.
- **Cost.** `perfPhases 2 12` and `perfPhases 0 32`, three runs each, alternated in one sitting
  with F7a's commit (`5bcb6ab`), both from temporary worktrees (`out/f7b-perf.txt`; Windows 11
  Pro, AMD Ryzen 5 2600, 8 GB, Node 24.22.1). F7b changes data only.
  - Ordinary days (2 to 11): F7a 1,074.4 / 1,050.2 / 1,038.9 ms, median 1,050.2; F7b 1,065.8 /
    1,054.0 / 1,039.7 ms, median 1,054.0 (+0.4 %).
  - The labour month (days 0 to 31): mean day F7a 1,160.0 / 1,152.2 / 1,155.8 ms (median
    1,155.8), F7b 1,166.6 / 1,163.7 / 1,171.0 ms (median 1,166.6, +0.9 %). Day 31: F7a 4,104.9 /
    4,218.9 / 4,112.9 ms (median 4,112.9), F7b 4,152.7 / 4,125.1 / 4,168.0 ms (median 4,152.7,
    +1.0 %).
  - Both ordinary-day medians are within 1 % of the 1,042.6 ms guide on this sitting (F7a
    +0.7 %, F7b +1.1 %).
- **Tests.** Added in `packages/tests/src/data/world-1900.test.ts`, `S1 F7b`: four tests.
  - Producers hold min(d, o) of each good, split by output (lots against the placement report;
    tolerance 1e-6 relative plus 0.0005 a generator lot, the lots' rounding).
  - Every import of at least 0.0005 units a day is stocked by the market's warehouses at
    (d − o) × the transit days, the transit days recomputed from the routes file.
  - Every market's wool covers its mills' funded demand on day 0.
  - Dairy farms and food processors produce on day 0 in every market that has them.

  The first, second and fourth fail on `5bcb6ab`'s data; the wool test already passed there
  (F7a's wool), so it was not seen to fail first. The touched suites (21, 345 tests) pass
  except the allowed Q6 pin in `naming-audits`.
- **The full `pnpm test`** (111 min 40 s): 122 suites, 1,610 tests; 1,604 pass, and the 6 that
  fail are the allowed Q6 pins (`perf-hash-equality`, `naming-audits`, `replay`, `tick-validation`,
  `economy-roundtrip`, the population `calibration` WPP test). One more suite did not run:
  `world-1900.test.ts` ran out of its 900 MB heap (reported by jest as SIGTERM), because the new
  day-0 tests kept the whole world and its day-0 snapshot alive for the rest of the suite. The
  tests now keep only the figures they assert, with the assertions unchanged; run alone under the
  same command and heap, the suite passes (38 tests, 988 s).
- **Departures from the plan** (also in the plan's progress notes):
  - Q77 (b) is read as "one day of the market's demand, at most the producers' own output":
    where a market makes less than it uses, the rest is the import of Q78 in the warehouse.
    Read literally, (b) would stock the imported part twice (with the producers and with the
    warehouse), and a market making 1 % of a good would have its producers hold 100 days of
    their output.
  - The plan note expected (b) to give "about the size of day-0 demand". It gives that as
    opening stock; with the day's output on top, day-0 supply of a good the market makes is
    about twice its demand (grain: stock 243.5, output 188.1, funded 195.3 M RUSD), as (a)
    would have. The stock stays below the goods' cover targets (grain 60 days), and the grain
    stock holds level over days 0 to 2 (243.5, 243.1, 244.5); dwellings' grows (174.4, 237.6,
    268.3; funded 53.7).
  - §16.3's "302 pairs with no supply all week" used `sellableSupply`, which is net of
    producers' funded demand, so a stock that exactly meets producers' inputs counts as none.
    The table above uses demand met instead. The F7a opening-week table used `sellableSupply`
    too, so the two are not comparable.
  - A residual below 0.0005 units a day (dwellings in 32 markets, fuel oil in one) is a rounding
    of the balance, not an import, and is not stocked or tested.
  - A second seed was run for F7b, as for F7a; the brief named one run.

### F7c — the family farms (2026-11-19)

Design and answers: plan §18 (the F7c plan note) and §0 (Q81 (a), Q82 (a), Q83 (a); Q67 (a)).
Commits `f4b8968` (generator, data, tests) and `952b59c` (worker scenario and bundle); data
version `m3-economy-v18` (Q71), simulation 0.33.0, schema 37 and protocol 26 unchanged. Runs:
`node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/f7c --funds` and the same
with `--seed 20261024 --out out/f7c-s2`, in `packages/bench` on a scratch worktree at `952b59c`,
two runs in parallel, 730 days each, no failure, 1,062 s and 1,046 s; final hashes
`21e8677d84bf67a7` and `6ea9f355a1039eb7`.

- **What changed** (generator only, `restoreFamilyFarmLabourShare` in `scripts/p7/labour-build.mjs`,
  called after R8 in `build-labour-1900.mjs`). A peasant-owned subsistence or peasant commercial
  farm whose wage bill W (its jobs at their province wages) is below the agricultural labour
  share (0.5) of its value added VA, both at opening prices and the reference throughput as in
  S12, hires laborers at the province's laborers' wage w: hires wanted = (0.5 × VA − W) ÷ w
  (Q81 (a)). A territory's hires are scaled to its free laborers, 95 % of its laborer workforce
  less the laborer jobs already placed (S12's limit, Q82 (a)). The level rises to a whole number
  of levels and the technique falls by the same factor; owner, output and the jobs held before
  are unchanged, and the added jobs are laborers. The placement report records the hires
  wanted, the room and the scale by territory, and each farm's figures (`calibration_1900.json`,
  `p7.placementSteps.familyFarmHires`).
  - 749 farms want hires (8.78 M workers). Nine territories have room: Britain (wants 426,000,
    room 1.94 M), Belgium, Switzerland, Germany, New Zealand, Iceland, Khiva and Bukhara in full,
    Australia at a scale of 0.140. 58 farms are raised (Britain 38, Belgium 10, Australia 5, New
    Zealand 3, Khiva and Bukhara 1 each), and 459,000 laborer jobs are added. The others are in
    territories where P7 has already placed 95 % of the laborers (C8).
  - The generator's day-1 unemployment, Britain / world: 15.1 % / 2.0 % → 10.9 % / 1.9 %. The
    hires are laborers P7 had placed nowhere; R3's conserving split moves them inside the
    territory to the farms' provinces (the P7 pops and demography files change).
- **The floor on day 0** (`out/f7c-farms2.mjs`, at `0aa3c86` → `952b59c`; each province's floor
  against its own laborers' wage):

  | | F7b | F7c |
  |---|---:|---:|
  | Provinces with floor > laborers' wage | 128 | 126 |
  | Provinces with floor > 2 × the wage | 53 | **16** |
  | Ratio quartiles (provinces above) | 1.16 / 1.54 / 3.79 / 8.74 | 1.16 / 1.44 / 1.73 / 5.53 |
  | Britain: provinces above / highest ratio | 46 / 8.4 | 46 / 2.8 |
  | Australia (New South Wales and others) | 6.2 to 8.7 | 3.9 to 5.5 |

  By country after F7c: Britain 46, the Netherlands 11, the Ottoman Empire 10, the United States
  7, Canada 6, Switzerland, Brazil and Australia 5, Belgium and Venezuela 4, Germany and New
  Zealand 3, and 15 others. The committed data gives the prototype's figures (plan §18.3). Where
  the rule applies in full the floor sits near twice the wage (Q83 (a), C9); the Netherlands,
  Canada, the Ottoman Empire and Brazil have no room and are unchanged (C8).
- **Outcomes, against F7b** (§3): unemployment 8.7 % / **13.0 %** at 12 / 24 months (F7b 10.2 % /
  15.9 %); laborers 17.7 % / 27.3 % (21.7 % / 36.6 %); below subsistence 76.8 % / 92.4 %
  (76.6 % / 94.0 %); textile output 5,117,371 / 1,197,836 kg a day (4,323,488 / 575,741);
  product per head 310 / 125 (284 / 95); population 1,558.3 M (1,558.4 M). Seed 2: unemployment
  8.7 % / 12.5 % (F7b 9.7 % / 12.3 %); laborers 18.1 % / 26.1 % (20.4 % / 25.5 %); below
  subsistence 76.4 % / 91.6 % (76.6 % / 93.3 %); textile output 5,210,649 / 932,118 (4,026,489 /
  520,150); product per head 321 / 122 (281 / 105); population 1,560.3 M (1,559.1 M).
  - By month (`out/f7a-months.mjs`; `out/f7c-months.txt` and `out/f7c-months-s2.txt`). Seed 1:
    F7c's unemployment is lower in every month, by 0.3 to 0.7 points in months 1 to 11, 1.5 at
    month 12 and 2.9 to 3.7 from month 18. Seed 2: lower by 0.3 to 0.9 points in months 1 to 7
    and 0.2 to 1.7 in months 12 to 20, within 0.1 in months 8 to 11, and 0.1 to 0.8 points
    higher in months 21 to 24.
  - At 24 months, seed 1, by profession: laborers 27.3 % (36.6 %), clerks 34.5 % (41.6 %),
    attendants 29.9 % (32.2 %), engineers 47.6 % (58.2 %); teachers 82.0 % (78.8 %) and
    bureaucrats 87.2 % (84.8 %) a little higher.
  - Cash at month 24, agricultural buildings: 3.60 bn RUSD on seed 1 (F7b 3.91) and 3.71 on
    seed 2 (3.61). The raised farms keep their opening operating cash unchanged, as S12's buildings
    do, though their wage bill grows; their cash by farm was not measured.
  - Stock cover at month 24 (`out/compare-f2.mjs`, seed 1): livestock 0 days (F7b 0), cotton
    10,508 (933), textiles 48 (46), clothing 84 (61). Pairs at a price bound at month 24: 1,666
    lower / 787 upper (1,665 / 811); at month 12: 1,592 / 731 (1,697 / 668).

  **Reading.** F7c does what it was for where the territory has the workers: the family farms
  of Britain, Belgium and New Zealand pay half their value added in wages, the floor there falls
  from up to 8.4 times the laborers' wage to at most 2.8, and the laborers P7 had left without a
  job in Britain are placed on the farms. On seed 1 the year-2 rise of C5 is smaller (24 months
  13.0 % against 15.9 %); on seed 2 the 24-month figure is unchanged within the seeds' spread
  (12.5 % against 12.3 %), lower through month 18. Most of the world's high floors are in
  territories with no laborers to hire (C8), and where the rule applies the floor sits near twice
  the wage (C9).
- **Cost.** `perfPhases 2 12` and `perfPhases 0 32`, three runs each, alternated in one sitting
  with F7b's commit (`0aa3c86`), both from temporary worktrees (`out/f7c-perf.txt`; Windows 11
  Pro, AMD Ryzen 5 2600, 8 GB, Node 24.22.1). F7c changes data only (58 farms' levels and jobs).
  - Ordinary days (2 to 11): F7b 1,052.6 / 1,039.3 / 1,036.7 ms, median 1,039.3; F7c 1,096.2 /
    1,037.4 / 1,072.8 ms, median 1,072.8 (+3.2 %). The runs overlap (F7c's second is below
    F7b's first); F7c's spread is wider than F7b's on this sitting.
  - The labour month (days 0 to 31): mean day F7b 1,201.5 / 1,173.0 / 1,166.5 ms (median
    1,173.0), F7c 1,171.1 / 1,176.2 / 1,171.8 ms (median 1,171.8, −0.1 %). Day 31: F7b 4,331.8 /
    4,415.2 / 4,102.7 ms (median 4,331.8), F7c 4,144.2 / 4,252.4 / 4,215.4 ms (median 4,215.4,
    −2.7 %).
  - Against the 1,042.6 ms guide, the ordinary-day medians are F7b −0.3 % and F7c +2.9 %.
- **Tests.** Added in `packages/tests/src/data/world-1900.test.ts`, `S1 F7c`: three tests.
  - Every raised farm keeps its level × technique (within the technique's 7-digit rounding) and
    every job it held, and its added jobs are laborers.
  - Every peasant-owned farm in a territory with room for all its hires pays the labour share of
    its value added within one level of jobs at the laborers' wage; in a territory short of
    laborers its hires are its wanted hires × the territory's scale, within one level.
  - Each territory's scale is min(1, room ÷ wanted), and its hires added are within its room
    plus half a level a raised farm (the rounding to whole levels).

  All three fail on `0aa3c86`'s data, through the missing report; checked separately on the old
  buildings, 48 farms in territories with room fail the labour-share assertion. The touched
  suites (21, 348 tests) pass except the allowed Q6 pin in `naming-audits` (77 min 15 s).
- **The full `pnpm test`** (107 min 19 s): 122 suites, 1,651 tests; 1,645 pass, and the 6 that
  fail are the allowed Q6 pins (`perf-hash-equality`, `naming-audits`, `replay`, `tick-validation`,
  `economy-roundtrip`, the population `calibration` WPP test). `world-1900.test.ts` ran inside
  the full suite this time (41 tests, 958 s), with F7b's smaller day-0 cache.
- **Departures from the plan** (also in the plan's progress notes):
  - §18.4 named the report `placement.familyFarmHires`; it is under `p7.placementSteps`, with
    S12's report. It adds about 350 KB to `calibration_1900.json` (1.25 → 1.60 MB), mostly the
    749 farms' entries.
  - The second test's first draft required a report entry for a farm in a territory short of
    laborers even where the farm already pays the share; corrected before the commit, the
    assertion unchanged.
  - §18.5's test "no territory's laborer jobs exceed 95 % of its laborer workforce" is written as
    the hires added within the room plus the rounding to whole levels, since a level-1 farm
    raised to 2 can pass the room by half a level.
  - The day-0 floor is reported, not asserted (§18.5).

### Q85 — the money in the upper households (E17, E18; 2026-11-19)

Plan §19 (Q85 (a)) and §20. Two instruments on F7c (`0254cc0`, data v18), each in its own
scratch worktree with one constant changed in `packages/sim/src/population/constants.ts`, not
committed: E17, `MARGINAL_PROPENSITY_TO_CONSUME` middle and upper 0.85 and 0.60 → 0.94 (the
lower stratum's); E18, E17 plus `WEALTH_CONSUMPTION_RATE_PER_YEAR` 0.04 → 0.25. Runs:
`node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/e17 --funds` (and `e18`),
seed 20261023, in parallel, 730 days each, no failure, 1,083 s and 1,072 s; final hashes
`569094ac7e464ee6` and `d52c847a25b04fa8`. Comparison: `out/e17-compare.mjs` →
`out/e17-compare.txt`.

| At month 24 (month 12) | F7c | E17 | E18 |
|---|---:|---:|---:|
| Upper households' cash, bn | 34.3 (24.0) | 29.9 (22.3) | 23.1 (20.6) |
| Lower households' cash, bn | 45.8 (44.5) | 50.1 (45.8) | 52.7 (46.8) |
| Middle households' cash, bn | 23.8 (29.8) | 23.9 (29.5) | 27.7 (30.8) |
| Household consumption, bn a month | 5.25 (8.98) | 4.54 (9.61) | 4.95 (9.24) |
| Buildings' sales, bn a month | 4.90 (10.12) | 4.04 (10.49) | 4.13 (10.29) |
| Wages paid, bn a month | 2.75 (4.29) | 2.64 (4.52) | 2.84 (4.69) |
| Revenue, bn a year | 1.84 (2.80) | 1.84 (3.27) | 1.95 (3.26) |
| Means share | 0.091 (0.207) | 0.096 (0.219) | 0.105 (0.223) |
| Unemployment | 13.0 % (8.7 %) | 12.4 % (9.1 %) | 13.3 % (8.4 %) |
| Product per head, 1900 RUSD, year 2 (year 1) | 125 (310) | 124 (312) | 120 (312) |
| Pairs at a price bound, lower / upper | 1,666 / 787 | 1,683 / 746 | 1,672 / 776 |

- **The hypothesis of plan §19.2 is refuted.** Spending more out of income and wealth moves the
  upper households' cash (34.3 → 23.1 bn at month 24), but it ends in the lower households'
  cash (45.8 → 52.7 bn), and consumption, sales, wages paid, revenue and unemployment move by
  less than the run-to-run spread (F7c's two seeds: unemployment 13.0 % and 12.5 %). E18's
  lower households hold 52.7 bn and could spend a quarter of it a year above their reserve; they
  spend 4.95 bn a month.
- **The collapse is in real output.** Product per head at 1900 prices falls from about 310 to
  about 120 in all three runs, and household consumption follows sales, not cash. The money is
  not spent because, by month 3, 690 to 790 market-good pairs sit at the upper price bound (short,
  and unable to ration by price) and 1,100 to 1,700 at the lower bound (unsold at the floor).
  The rising cash is where unspendable money ends, not the cause of the fall.
- **What the instruments do not show:** why output falls. The buildings' cash falls from 31.5
  to 5.7 bn in every run, and settlement pays wages and inputs from it; whether producers are
  limited by inputs, cash, workers or demand is not in the runs' records (plan §20, Q86).

### Q86 — what limits production (2026-11-19)

Plan §20 (Q86 (a)) and §21. One F7c run with checkpoints, `node --max-old-space-size=4096
dist/longRun.js --years 2 --out out/probe --funds --checkpoints` (seed 20261023, 730 days, no
failure, final hash `21e8677d84bf67a7`, the F7c run's), then two scratch scripts, no code
committed. `out/probe-production.mjs` (→ `out/probe-production2.txt`) ticks one day with full
detail from the worlds of days 0, 31, 365 and 730 and splits each production building's lost
output, valued at 1900 base prices, into layers. `out/probe-ceilings.mjs` (→
`out/probe-ceilings.txt`) reads each building's staffing ceiling c and its profitability R
(`buildingProfitability`, the ceiling rule's own measure: value added per throughput unit at
smoothed prices ÷ wage bill).

- **The layers** (% of nameplate output, N = reference throughput × level × technique, 3,070 M
  RUSD a day at 1900 base prices; 19,339 producing buildings):

  | Day | Output | Staffing ceiling | Workers short below it | Other capacity factors | Utilisation (margin / cover) | Inputs: cash | Inputs: not in the market |
  |---:|---:|---:|---:|---:|---:|---:|---:|
  | 0 | 104.1 | 0.0 | 6.5 | −12.9 | 0.1 / 0.0 | 0.0 | 2.2 |
  | 31 | 74.7 | 5.9 | 5.9 | −13.0 | 4.7 / 1.9 | 0.1 | 19.9 |
  | 365 | 28.9 | 31.7 | 1.2 | 11.2 | 0.6 / 3.7 | 0.3 | 22.4 |
  | 730 | 20.0 | 39.0 | 0.4 | 14.6 | 0.0 / 2.5 | 0.2 | 23.2 |

  "Other capacity factors" is N × condition − capacity − the staffing loss: farm land and
  weather, the professions' productivity, hours and training (negative where they exceed 1, as
  on the farms on day 0); condition stays 1 throughout. At day 730 by sector, the ceiling
  withholds textiles 81 %, mining 85 %, energy 55 %, agriculture 42 %, manufacturing 36 %, food
  processing 31 % and services 12 %; inputs not in the market withhold food processing 49 %,
  services 42 %, energy 35 %, manufacturing 31 % and textiles 7 %.
- **Workers, cash and margins do not bind.** Buildings staffed below their ceilings lose at most
  1.2 % after month 1; inputs short of cash 0.3 %; F2's margin rule 0.6 % at day 365 and none at
  day 730.
- **The ceilings** (day 730, % of nameplate withheld, by the building's R):

  | Sector | Withheld | R < 0.5 | 0.5 to 1 | 1 to 2 | R ≥ 2 |
  |---|---:|---:|---:|---:|---:|
  | agriculture | 42.7 | 0.0 | 3.4 | 5.3 | 34.0 |
  | energy | 52.1 | 0.3 | 34.7 | 0.6 | 16.6 |
  | food processing | 44.2 | 15.3 | 9.1 | 5.4 | 14.4 |
  | manufacturing | 40.9 | 7.8 | 12.0 | 17.1 | 3.9 |
  | mining | 86.8 | 0.8 | 45.9 | 31.0 | 9.1 |
  | services | 10.8 | 2.2 | 7.8 | 0.7 | 0.0 |
  | textiles | 80.8 | 51.8 | 15.0 | 10.8 | 0.9 |
  | all | 41.6 | 7.5 | 11.7 | 10.2 | 11.9 |

  Below R = 1 the ceiling falls as the rule intends: the building cannot pay its wages from its
  value added (19.2 points; textiles 67 of its 81). At R ≥ 1 the profitability rule raises the
  ceiling by 0.5 × (R − 1) a month, so a ceiling still low at R ≥ 2 (11.9 points; agriculture
  34.0) is held by F2's utilisation cap, min(the rule, c × ū) (Q38). Every month in which the
  building's utilisation ū was below 1, for its margin or its market's unsold stock, multiplies c
  by ū, and c then rises only by the profitability rule. Between R = 1 and 2 (10.2 points) the
  cap and the slow rise cannot be told apart from one world. E4 (ceilings frozen after month 1,
  before F1) is the best row of §3 (unemployment 6.0 % / 8.6 %, product per head 329 / 193).
- **Not identified.** "Other capacity factors" rise from −13 to +15 points (manufacturing −1.5 →
  23.7, services −4.4 → 19.6): one of productivity, hours or training falls, unmeasured. The
  count of "buildings staffed below their ceiling" in `probe-production2.txt` is doubled (counted
  once for the sector table and once for the country table); the shares are not affected.

### Q87 — E19, the staffing ceiling without its utilisation cap (2026-11-19)

Plan §21 (Q87 (a)) and §22. F7c (`f5122a3`, data v18) with one comparison changed in a scratch
worktree, not committed: in `updateStaffingCeilings` (`labourMarket.ts`) the ceiling is the
profitability rule alone, `min(1, max(0, c + 0.5 × (R − 1)))`, without F2's cap c × ū (Q38).
Run: `node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/e19 --funds
--checkpoints`, seed 20261023, 730 days, no failure, 956 s, final hash `a4739ed8be5bddd2`.
The probes of §9 Q86 ran on its checkpoints inside the same worktree (`out/e19-production.txt`,
`out/e19-ceilings.txt`); the money comparison is `out/e19-compare.txt`.

| | F7c | E19 |
|---|---:|---:|
| Unemployment, 12 / 24 months | 8.7 % / 13.0 % | **6.4 % / 7.5 %** |
| Laborers unemployed, 12 / 24 months | 17.7 % / 27.3 % | 10.9 % / 13.4 % |
| Below subsistence, 12 / 24 months | 76.8 % / 92.4 % | 74.9 % / 81.8 % |
| Product per head, year 1 / 2 | 310 / 125 | 321 / 170 |
| Population, 1902 (M) | 1,558.3 | 1,568.7 |
| Wages paid, month 24, bn a month | 2.75 | 4.18 |
| Revenue, month 24, bn a year | 1.84 | 2.52 |
| Bureaucrat / teacher posts, month 24, M | 0.71 / 0.71 | 1.39 / 1.14 |
| Output, % of nameplate, day 365 / 730 | 28.9 / 20.0 | 34.8 / 23.9 |
| Pairs at a price bound, month 24, lower / upper | 1,666 / 787 | 1,774 / 636 |

- **The layers at day 730** (% of nameplate; F7c in brackets): staffing ceiling 17.5 (39.0),
  workers short 2.3 (0.4), other capacity factors 18.8 (14.6), utilisation by margin 1.3 (0.0)
  and by stock cover 12.3 (2.5), inputs short of cash 0.7 (0.2), inputs not in the market 23.2
  (23.2). Agriculture: ceiling 4.4 (42.2), cover 29.8 (5.1), output 55.6 (48.8).
- **The ceilings that remain** (day 730, 18.9 points withheld): R < 1 12.3, 1 ≤ R < 2 4.9,
  R ≥ 2 1.5. Without the cap, what the ceilings hold back is almost all in buildings that cannot
  pay their wages from their value added (textiles 43 of its 49, mining 24 of its 29).
- **Reading.** The cap's monthly ratchet was most of the year-2 unemployment (C5): without it
  the profitable farms keep their workers, and their output is held by the day's utilisation
  instead (stock cover, 30 points in agriculture). Output rises less than employment (day 730:
  +3.9 points of nameplate), so the workers kept are partly idle at the day's utilisation. More
  wages paid lift consumption, sales, wages paid and revenue by 20 to 50 % at month 24. Real output still
  falls, to 24 % of nameplate: inputs not in the market (23 points), unidentified capacity
  factors (19) and unsold stock (12) remain. One seed only.

### Q88 — E20, and E19 on the second seed (2026-11-20)

Plan §22 (Q88 (a)) and §23. Two scratch worktrees at `f030850` (data v18), one comparison
changed in `updateStaffingCeilings` (`labourMarket.ts`), not committed. E19 as in "Q87": the
ceiling is the profitability rule alone. E20: no cap, and the rule reads the month's
utilisation, `min(1, max(0, c + 0.5 × (R × ū − 1)))`. Runs: `longRun.js --years 2 --funds`
(E20 seed 20261023 also `--checkpoints`), 730 days each, no failure; final hashes E20
`1794b741525e5833`, E20 seed 2 `3bff78a9e27a4c33`, E19 seed 2 `303ca53a0cc3dbec`. The probes
ran on E20's checkpoints inside its worktree (`out/e20-production.txt`, `out/e20-ceilings.txt`;
the ceiling probe's bands read R at full capacity, not E20's R × ū).

| At 12 / 24 months | F7c | E19 | E20 |
|---|---|---|---|
| Unemployment, seed 20261023 | 8.7 % / 13.0 % | **6.4 % / 7.5 %** | 8.6 % / 11.5 % |
| Unemployment, seed 20261024 | 8.7 % / 12.5 % | **6.6 % / 6.8 %** | 7.6 % / 8.4 % |
| Laborers unemployed, 24 months, seeds 1 / 2 | 27.3 % / 26.1 % | 13.4 % / 11.9 % | 23.7 % / 15.1 % |
| Below subsistence, 24 months, seeds 1 / 2 | 92.4 % / 91.6 % | 81.8 % / 80.4 % | 86.5 % / 82.1 % |
| Product per head, year 2, seeds 1 / 2 | 125 / 122 | 170 / 189 | 106 / 176 |
| Output, % of nameplate, day 730, seed 1 | 20.0 | 23.9 | 16.3 |
| Buildings' cash, month 24, bn, seeds 1 / 2 | 5.7 / 5.8 | 4.9 / 5.7 | 3.1 / 6.5 |

- **E19 holds on both seeds**, with the smallest spread between them (24-month unemployment
  7.5 % and 6.8 %).
- **E20 is between F7c and E19, and seed-dependent.** At day 730 on seed 1 its ceilings
  withhold 34.4 points of nameplate (F7c 39.0, E19 17.5) and its output is 16.3 % of nameplate,
  below F7c's: R × ū still falls below 1 for a building held by its stock cover, the ceiling
  falls, and the ratchet returns through the rule.
- **Idle staff.** Without the cap a building below capacity keeps paying its staff. E19's
  buildings hold 4.9 and 5.7 bn at month 24 (F7c 5.7 and 5.8) and no day failed; the cost of
  idle staff is visible in the cash, not in failures.

### F7f — the staffing ceiling (2026-11-20)

Plan §23 (Q90 to Q93, all (a)). Commits `9be439f` (the rule, the tests, simulation 0.34.0) and
`11d9f1a` (the worker bundle). `updateStaffingCeilings` (`labourMarket.ts`) sets each hiring
building's ceiling by the profitability rule alone, c' = clamp(c + 0.5 × (R − 1), 0, 1); F2's
cap c × ū (Q38) is gone. The utilisation record is still taken and reset each labour month: F5's
land-income floor reads it (`peekMonthUtilisation`), which plan §23.1 first missed (corrected
there). The two tests that asserted the cap are replaced (Q91); data v18 unchanged.

Runs from a scratch worktree at `11d9f1a`: `longRun.js --years 2 --funds` (seed 20261023 also
`--checkpoints`), 730 days each, no failure; final hashes `a61743e3484e7bc1` and, seed 20261024,
`404d9c55ba4395d3`. **Both runs are byte-identical to E19's (`funds.jsonl`, `cmp`), as are the
production and ceiling probes on days 365 and 730**; only the hashes differ, which encode the
simulation version. The tables of "Q87" and "Q88" (E19) are therefore F7f's:

| At 12 / 24 months | F7c | F7f |
|---|---|---|
| Unemployment, seed 20261023 | 8.7 % / 13.0 % | **6.4 % / 7.5 %** |
| Unemployment, seed 20261024 | 8.7 % / 12.5 % | **6.6 % / 6.8 %** |
| Laborers unemployed, 24 months, seeds 1 / 2 | 27.3 % / 26.1 % | 13.4 % / 11.9 % |
| Below subsistence, 24 months, seeds 1 / 2 | 92.4 % / 91.6 % | 81.8 % / 80.4 % |
| Product per head, year 2, seeds 1 / 2 | 125 / 122 | 170 / 189 |
| Revenue, month 24, bn a year, seed 1 | 1.84 | 2.52 |
| Wages paid, month 24, bn a month, seed 1 | 2.75 | 4.18 |
| Output, % of nameplate, day 730, seed 1 | 20.0 | 23.9 |

What is still open (plan §17, C5 and C10; Q89): revenue still falls fivefold over two years
(13.1 to 2.5 bn a year); at day 730 the ceilings still withhold 17.5 points of nameplate, the
inputs not in the market 23.2, the stock cover 12.3 and the unidentified capacity factors 18.8.

Timing (`perfPhases.js`, three runs each, alternated with the parent `b27e0fa`; Windows 11 Pro,
Ryzen 5 2600, 8 GB, Node 24.22.1; the means of the runs' mean days):

| Days | `b27e0fa` | F7f |
|---|---:|---:|
| 2 to 11 (`2 12`) | 1,166.7 / 1,116.5 / 1,211.3 ms (mean 1,164.8) | 1,098.6 / 1,138.4 / 1,095.1 ms (mean 1,110.7) |
| 0 to 31 (`0 32`) | 1,265.2 / 1,242.2 / 1,285.0 ms (mean 1,264.1) | 1,246.7 / 1,332.9 / 1,256.3 ms (mean 1,278.6) |

The difference is within the spread between runs: the rule does one comparison less per building
a labour month.

### Q89 — the capacity factors (2026-11-20)

Plan §24 (Q89 (a)). Scratch scripts only, on F7f's run (seed 20261023): the fresh world (day 0)
and the checkpoints of days 365 and 730. `out/probe-capacity.mjs` recomputes each production
building's capacity (`computeBuildingCapacity`) and splits the production probe's "other
factors" layer, N × condition × s − capacity, into its multipliers, each building's loss
attributed by ln f; the product of the identified factors reproduces every building's capacity to
6.7e-16 in ln, so the hours factor is 1 everywhere and nothing is left unidentified.
`out/probe-crisis.mjs` reads the crisis stages and `crisisPressure` (D-076); `out/probe-unmet.mjs`
ticks each world one day and bands the population by the subsistence tier's spent ÷ desired cost.
Outputs `out/f7f-capacity.txt`, `out/f7f-crisis.txt`, `out/f7f-unmet.txt`.

**The "other factors" layer, % of nameplate at 1900 base prices (positive a gain, negative a loss):**

| Day | Net | Strikes | Land | Deposit quality | Profession | Farm labour | Weather | Qualification, training |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | +13.0 | 0.0 | +11.9 | −1.4 | +1.6 | +0.9 | 0.0 | 0.0 |
| 365 | −10.2 | −19.9 | +8.8 | −1.1 | +1.1 | +1.0 | −0.2 | 0.0 |
| 730 | −17.6 | −27.0 | +8.7 | −1.0 | +1.1 | +0.6 | −0.1 | 0.0 |

The production
probe's "other factors" (18.8 points at day 730) is this net loss measured after the day's tick.

- **Strikes are the factor.** `productionStrikeFactor` (`politics.ts`) halves the output of every
  province with unrest ≥ 0.6 in a country at the strike, crisis or revolution stage
  (`STRIKE_OUTPUT_FACTOR` 0.5, `STRIKE_UNREST_THRESHOLD` 0.6). On day 0 no province is struck; on
  day 365, 53.0 % of world nameplate is; on day 730, 68.3 % (the United States, France, Russia,
  China, Italy and Austria 100 %, Britain 26 %). At day 730, 19 countries are at the strike stage
  and 38 at the crisis stage; six reached revolution in the last 90 days (Belgium, Serbia, Cuba,
  Afghanistan, Liechtenstein, Japan).
- **What drives them is hunger.** Crisis pressure is 0.35 militancy + 0.25 unrest + 0.2 unmet +
  0.15 exclusion + 0.05 overload; militancy moves toward 0.02 + 0.8 × min(1, unmet subsistence
  days ÷ 90). The shortfall is real, not the all-or-nothing counter:

  | Day | Subsistence not fully met | Spending under ¼ of the basket | ¼ to 0.9 | 0.9 to 1 | kcal a head a day | Mean militancy |
  |---|---:|---:|---:|---:|---:|---:|
  | 0 | 7.6 % | 3.5 % | 0.1 % | 4.0 % | 2,533 | 0.082 |
  | 365 | 65.8 % | 43.6 % | 17.6 % | 4.6 % | 1,782 | 0.465 |
  | 730 | 99.1 % | 55.9 % | 37.0 % | 6.1 % | 1,512 | 0.763 |

  Strikes are therefore a consequence of the fall in incomes and a feedback on it: they halve the
  output, and so the wages and sales, of the provinces where hunger is worst.
- **The land factor is a gain.** Farms' land factor averages 1.49 in agriculture (day 0 1.51):
  the farms produce about half as much again as their nameplate, so the probes' "share of
  nameplate" understates agriculture's output and its headroom.
- **Minor:** deposit quality (mines 0.76 to 0.79), the professions' productivity modifiers (1.1 to
  1.15 for clerks, shopkeepers, engineers), farm labour's diminishing returns; qualification and
  training are 1.000 to three decimals.
- **Seen in passing (to verify).** On day 0, 55.9 M people spend under a quarter of their
  subsistence basket's cost, nearly all of them in Britain's territories (shopkeepers 14.0 M,
  bureaucrats 4.5 M, clerks 4.2 M, academics, capitalists, teachers): middle and upper strata
  whose market cannot supply the basket on the first day. And food intake falls to 1,512 kcal a
  head a day while population falls 1.0 % in two years.

### Q94 — E21, the strikes held at 1 (2026-11-20)

Plan §24 (Q94 (a)) and §25. A scratch worktree at `da1629c` (F7f, simulation 0.34.0, data v18),
one line added at the top of `productionStrikeFactor` (`politics.ts`): `return 1`, not
committed. The crisis stages, unrest and revolutions run as in F7f. Runs: `longRun.js --years 2
--funds` (seed 20261023 also `--checkpoints`), 730 days each, no failure; final hashes
`b06ae6b916381dff` and, seed 20261024, `f8af58cdac56bf0f`. The production, subsistence and crisis
probes ran on E21's day-730 world inside its worktree (`out/e21-production.txt`,
`out/e21-unmet.txt`, `out/e21-crisis.txt`).

| | F7f | E21 |
|---|---|---|
| Unemployment at 12 / 24 months, seed 20261023 | 6.4 % / 7.5 % | 6.2 % / 7.1 % |
| Unemployment at 12 / 24 months, seed 20261024 | 6.6 % / 6.8 % | 6.5 % / 6.7 % |
| Product per head, year 2, seeds 1 / 2 | 170 / 189 | 216 / 255 |
| Output, % of nameplate, day 730, seed 1 | 23.9 | **37.8** |
| Withheld by the stock cover / by the inputs' supply, day 730, seed 1 | 12.3 / 23.2 | 19.5 / 33.9 |
| Buildings' sales, month 24, bn a month, seeds 1 / 2 | 6.36 / 7.83 | 6.95 / 9.96 |
| Wages paid, month 24, bn a month, seeds 1 / 2 | 4.18 / 4.59 | 3.85 / 5.24 |
| Revenue, month 24, bn a year, seeds 1 / 2 | 2.52 / 3.81 | 2.31 / 4.76 |
| Subsistence not fully met, day 730, seed 1 | 99.1 % | 85.4 % |
| kcal a head a day, day 730, seed 1 | 1,512 | 1,615 |
| Countries at the strike stage or later, day 730, seed 1 | 57 | 52 |

- **Strikes take output, not jobs.** Without them output at day 730 is 58 % higher, but the
  extra output is not sold: the stock cover withholds 7.2 points more and the inputs' supply 10.7
  more; sales rise 9 % (seed 1) and 27 % (seed 2), wages fall 8 % and rise 14 %, and unemployment
  moves by under half a point on either seed.
- **The crisis runs on without them.** Hunger, militancy (0.764 against 0.763) and the crisis
  stages are as in F7f: the strikes are a symptom of the fall in incomes, not its cause.

### F7e — E16, the bound relative to each market's opening price (2026-11-20)

Plan §26 (Q98 (a)) and §27. A scratch worktree at `ffffc28` (F7f, simulation 0.34.0, data v18),
not committed: `updateMarketPrices` keeps each market's prices from its first update (day 0,
the opening prices) and bounds each price to `[0.25, 4] ×` that opening price; the bench's two
bound counters (`flowOfFunds.ts` `pairsAtBound`, `longRun.ts`) measure the same bound. Data
unchanged (the eight markets open at 0.25). Runs: `longRun.js --years 2 --funds` (seed 20261023
also `--checkpoints`), 730 days each, no failed day; final hashes `aed2e1a55c469043` and, seed
20261024, `afb70880e3e2a4be`.

| | F7f | E16 |
|---|---|---|
| Unemployment at 12 / 24 months, seed 20261023 (monthly record) | 6.4 % / 7.5 % | **14.9 % / 14.6 %** |
| Unemployment at 12 / 24 months, seed 20261024 | 6.6 % / 6.8 % | **14.7 % / 14.7 %** |
| Laborers unemployed, 24 months, seed 1 | 13.4 % | 32.3 % |
| Product per head, year 2, seeds 1 / 2 | 170 / 189 | 88 / 87 |
| Textiles, kg a day, 1 January 1902, seed 1 | 1,738,014 | 31,775 |
| Buildings' sales, month 24, bn a month, seed 1 | 6.36 | 1.96 |
| Wages paid, month 24, bn a month, seed 1 | 4.18 | 1.66 |
| Revenue, month 24, bn a year, seed 1 | 2.52 | 1.10 |
| Household consumption, month 24, bn a month, seed 1 | 6.39 | 2.50 |
| Lower stratum's cash, month 24, bn, seed 1 | 49.2 | 70.3 |
| Pairs at the lower / upper bound, month 1, seed 1 | 1,003 / 36 | 420 / 705 |
| Pairs at the lower / upper bound, month 24, seed 1 | 1,774 / 636 | 1,235 / 971 |
| Longest run at a bound, days, 1 January 1902 | 730 | 703 |

- **E16 deepens the slump on both seeds.** From month 2 sales, wages and consumption fall faster
  than in F7f; unemployment doubles by month 9 and stays there.
- **Both sides of the bound move against it.** The floor is lower (0.25 × the opening price, so
  0.0625 to 0.36 × base instead of 0.25 × base): prices fall further, the buildings' sales and
  cash fall with them (2.77 against 4.94 bn at month 24), and the profitability rule lowers the
  staffing ceilings while wages fall slowly. The ceiling is also lower in the cheap markets (4 ×
  an opening price of 0.25 to 0.4 × base, instead of 4 × base): 705 pairs reach it in the first
  month (F7f 36), so a good in shortage cannot draw supply by its price.
- **Prices still reach the floor**, at any floor: 1,235 pairs at the lower bound at month 24.
  Prices at a bound are a symptom of the fall in demand, not its cause.
- **Seen in passing.** The lower stratum's cash rises to 70.3 bn (F7f 49.2) while it consumes 2.50
  bn a month and 85.0 % of it is below subsistence: the money is held by few (plan Q60's
  concentration), or the goods it would buy are not supplied (the upper bound). To verify in F6.

### Q37 — E22, short time with a full-cost daily rule (2026-11-20)

Plan Q37 (A), Q70 and §28. A scratch worktree at the commit after `269af15` (F7f, simulation
0.34.0, data v18), not committed: the daily rule's cost per throughput unit is the inputs plus
the building's hired wage bill of the last settlement ÷ its capacity, `c = I + W ÷ K` (§11.2,
option A; day 0 has no bill yet and runs as F7f); settlement owes each hired worker `wage × u`,
u the building's utilisation of the day (an owner block's residual unchanged). Runs:
`longRun.js --years 2 --funds` (seed 20261023 also `--checkpoints`).

**Seed 20261023** ran 730 days, final hash `309e07ba7bb87fa0`. **Seed 20261024 failed on day
80** in the monetary phase: `insufficient funds; posting would make asset account 450352
negative: 189103.23372242055 + -189103.23372242058 < 0`. Account 450352 is the reserve of
Mexico's silver peso (currency 38, convertible); the mint's purchases spend the reserve to its
last unit and the batch exceeds the balance by one ulp (item C15).

| Seed 20261023 | F7f | E22 |
|---|---|---|
| Unemployment at 12 / 24 months | 6.4 % / 7.5 % | 6.9 % / 8.4 % |
| Laborers unemployed, 24 months | 13.4 % | 15.7 % |
| Below subsistence, 12 / 24 months | 74.9 % / 81.8 % | 78.9 % / 88.1 % |
| Product per head, years 1 / 2 | 321 / 170 | 236 / 77 |
| Textiles, kg a day, 1 January 1902 | 1,738,014 | 265,100 |
| Wages paid, month 1 / month 24, bn a month | 19.16 / 4.18 | 12.56 / 2.26 |
| Household consumption, month 1 / month 24, bn a month | 21.69 / 6.39 | 14.56 / 3.14 |
| Buildings' cash, month 24, bn | 4.94 | 8.56 |
| Population, 1 January 1902, M | 1,568.7 | 1,552.1 |

- **Short time cuts a third of the wages in the first month** (12.56 against 19.16 bn), as Q37
  foresaw (food processing and most mills have R below 1 at full cost at opening prices); sales
  and consumption fall with them, and the buildings keep the difference as cash.
- **Every outcome is worse than F7f's**, on the one seed that ran.

### F7g — the mint's last purchase (2026-11-20)

Plan §29 (Q104 (a)). Commits `b80cfc0` (the guard, the tests) and `0c2def2` (the worker bundle).
`amountWithinCash` (`mint.ts`) keeps each of the day's postings on an account within its opening
cash as the monetary phase's batch sums them, from zero in posting order; it is applied to the
mint's purchases from the reserve, its sale to the bullion dealer and demonetisation's sale
(`currencyActions.ts`). An amount changes only where the old code would overdraw.

- **The regression test reproduces C15 on the old code.** `metal-standard.test.ts`, "a reserve
  spent over two sellers' lots": on the code before `b80cfc0` it fails with `insufficient funds;
  posting would make asset account 450352 negative: 189103.27154306727 + -189103.2715430673 < 0`,
  E22's error; with the guard it passes. The sale test ("a sale limited by the dealer's cash")
  passes on both: in the 1900 world no market is the home of two metal authorities, so a dealer
  never serves two currencies in one day and the sale side cannot overdraw today; the guard is
  kept for when one does (a currency adopted or established, D-150).
- **F7f's runs are unchanged.** Both 24-month runs at `0c2def2` are byte-identical to F7f's
  (`funds.jsonl`, `cmp`), with the same final hashes (`a61743e3484e7bc1`, `404d9c55ba4395d3`).
- **E22 seed 20261024 now runs.** The E22 patch applied to `0c2def2` in a scratch worktree runs
  730 days (final hash `7e462da1b9331d9f`): unemployment at 12 / 24 months 6.9 % / 7.4 % (F7f
  6.6 % / 6.8 %), below subsistence 78.3 % / 88.8 % (74.3 % / 80.4 %), product per head 251 / 90
  (332 / 189), textiles 280,694 kg a day at 24 months (1,886,359): worse than F7f, as on the
  first seed (Q102 (a)).

### F4 — private investment (2026-11-20)

Plan §30 (Q105 to Q112, all (a)). Commits `6b45c2e` (the rule, the expansion project, the save, the
tests), `f45a529` (hiring a block's workers at once; the bench's expansion figures) and `199d6ec`
(the worker bundle). Runs from a scratch worktree at `199d6ec`: `longRun.js --years 2 --funds`
(seed 20261023 also `--checkpoints`), 730 days each, **no failed day**; final hashes
`f44340022975039c` and, seed 20261024, `5b73007ba6238c8d`. Year 1 is F7f's to the digit (no
building has a year of profit before 31 December 1900). **Year 2 is worse than F7f on both
seeds.**

| At 12 / 24 months | F7f | F4 |
|---|---|---|
| Unemployment, seed 20261023 | 6.4 % / 7.5 % | 6.4 % / **7.9 %** |
| Unemployment, seed 20261024 | 6.6 % / 6.8 % | 6.6 % / **7.2 %** |
| Below subsistence, 24 months, seeds 1 / 2 | 81.8 % / 80.4 % | 86.6 % / 83.8 % |
| Product per head, year 2, seeds 1 / 2 | 170 / 189 | 132 / 178 |
| Textiles, kg a day, 1 January 1902, seeds 1 / 2 | 1,738,014 / 1,886,359 | 1,032,798 / 1,781,220 |
| Buildings' sales, month 24, bn a month, seeds 1 / 2 | 6.36 / 7.83 | 2.99 / 5.23 |
| Household consumption, month 24, bn a month, seeds 1 / 2 | 6.39 / 7.30 | 3.61 / 5.21 |
| Wages paid (incl. construction), month 24, bn a month, seed 1 | 4.18 | 3.06 |
| Revenue, month 24, bn a year, seeds 1 / 2 | 2.52 / 3.81 | 2.17 / 4.23 |
| Cash lower / upper, month 24, bn, seed 1 | 49.2 / 33.7 | 54.2 / 29.0 |
| Output, % of nameplate, day 730, seed 1 | 23.9 | 14.3 |

- **The rule fires as measured in plan §30.2.** Orders on 31 December 1900: 358 (seed 1). At
  month 24: 597 live expansions (seed 2: 982), 137 waiting for materials and 10 for funds; 7
  completed (6), 0 abandoned (11); 4.01 bn RUSD spent in the year (7.33). Money moves from the
  owners to the workers (upper cash 29.0 against 33.7 bn, lower 54.2 against 49.2).
- **The cause of the fall is the materials, not the wages** (`out/f4-isolate.mjs`, from F4's
  day-365 world, 20 days, no code committed): consumption 6.78 bn with the expansions (A), 7.39
  bn without them (B), 7.37 bn with their materials delivered beforehand (C: the wages paid,
  nothing bought), 6.79 bn with their wages removed (D: the materials bought). Smoothed incomes
  are equal in A and B to the second decimal: households plan the same purchases, and fewer are
  filled. Over 10 days the gap is dwellings (0.147 against 0.256 bn) and commerce (0.940 against
  1.029 bn).
- **The mechanism.** An expansion buys all its materials before it pays a wage (E4's order),
  in the construction phase, from the lots left after the day's market. Construction materials
  (60 % of the materials, `CONSTRUCTION_MATERIAL_MIX`) are the residential builders' input and
  every building's maintenance; hundreds of expansions take every lot they find each day (137 to
  267 of them wait for materials at a time), the builders cannot make dwellings, households keep
  the money (the lower stratum's cash rises), and the builders' sales and wages fall. Machinery
  (the other 40 %) is at the upper bound in 51 markets at day 730 against 25 in F7f. The price
  barely moves (construction materials 1.86 against 1.77 × base after 20 days): the purchase is
  outside the clearing, so it rations the next day's buyers without raising the price the
  cement and brick works see.
- **The rest follows**: lower sales and wages, more hunger, more strikes (the production probe's
  "other factors" 29.7 against 18.8 points at day 730, `out/f4-production.txt`), lower output.
- **Not yet done** (the run went wrong, so the work stopped to ask): the timing alternated with the
  parent, the full suite. The touched suites pass (construction, investment, industrial policy,
  profit distribution, accounts, period close, history compaction, the save envelopes, province
  world, player country, the flow of funds: 160 tests).

**E23 (Q113 (a), 2026-11-21): the materials bought at the pace of the wages.** A scratch worktree
at `86047e0`, not committed: in `procureProjectMaterials` an expansion buys at most each
material's required quantity ÷ `EXPANSION_BUILD_DAYS` a day, and it pays its wages on the same
day whether or not its materials are complete (a public project unchanged). Runs:
`longRun.js --years 2 --funds` (seed 20261023 also `--checkpoints`), 730 days each, no failed
day; final hashes `ca23c842d829fbec` and, seed 20261024, `9f50ea64f0f907ba`. (A first pair of
runs was cut by a shutdown of the machine in year 2 and run again from day 0.)

| At 24 months, seeds 1 / 2 | F7f | F4 | E23 |
|---|---|---|---|
| Unemployment | 7.5 % / 6.8 % | 7.9 % / 7.2 % | 7.6 % / 7.0 % |
| Below subsistence | 81.8 % / 80.4 % | 86.6 % / 83.8 % | 83.6 % / 82.0 % |
| Product per head, year 2 | 170 / 189 | 132 / 178 | 158 / 186 |
| Textiles, kg a day, 1 January 1902 | 1,738,014 / 1,886,359 | 1,032,798 / 1,781,220 | 1,528,660 / 1,875,345 |
| Buildings' sales, bn a month | 6.36 / 7.83 | 2.99 / 5.23 | 4.41 / **9.51** |
| Household consumption, bn a month | 6.39 / 7.30 | 3.61 / 5.21 | 4.88 / **8.76** |
| Wages paid (incl. construction), bn a month, seed 1 | 4.18 | 3.06 | 4.40 |
| Revenue, bn a year, seed 1 | 2.52 | 2.17 | 2.83 |
| Expansions live / waiting for materials / completed; spent in year 2, bn | – | 597 / 137 / 7; 4.01 (seed 2: 982 / 204 / 6; 7.33) | 702 / 0 / 1; 5.77 (seed 2: 975 / 0 / 3; 8.19) |

- **E23 removes most of F4's loss on both seeds**, and no expansion waits for materials any
  more (32 and 98 wait for funds). Wages paid and revenue are above F7f's on seed 1.
- **Against F7f the outcome depends on the seed.** Seed 2 sells and consumes more than F7f in
  year 2 (9.51 against 7.83, 8.76 against 7.30 bn a month), with unemployment 0.2 points higher;
  seed 1 still sells and consumes less (4.41 against 6.36, 4.88 against 6.39 bn a month), with
  unemployment 0.1 points higher. Year 2 holds the first year of investment only: 1 and 3 levels
  completed, so no new capacity has come yet; what year 2 measures is the spending, and the
  materials still compete with the builders and the maintenance of every building.

**F4 final (Q114 (a), 2026-11-21): E23 adopted.** Commits `19abea4` (the rule in
`procureProjectMaterials` and `runConstructionPhase`, four tests first in `investment.test.ts`)
and `fd0c1d3` (the worker bundle); no version bump (simulation 0.35.0, schema 38 cover F4). An
expansion buys at most each material's required quantity ÷ `EXPANSION_BUILD_DAYS` a day and pays
its wages whether or not its materials are complete; a public project keeps E4's order. Runs from
a scratch worktree at `fd0c1d3`, `longRun.js --years 2 --funds` (seed 20261023 also
`--checkpoints`): 730 days each, no failed day, final hashes `ca23c842d829fbec` and, seed
20261024, `9f50ea64f0f907ba`. **Byte-identical to E23**: `funds.jsonl`, `funds.md`, `years.md`
and both checkpoints equal by `cmp` (`years.json` differs only in its output folder and wall
seconds). The table of E23 above is F4's final result; the production probe on day 730
(`out/f4e-production.txt`) puts output at 19.1 % of nameplate (F4 14.3 %, F7f 23.9 %), with
"other factors" 21.2 points (F4 29.7, F7f 18.8).

- **The materials lag the wages, and the run's figures hide it** (`out/f4e-lag.mjs`,
  `out/f4e-lag2.mjs`, the day-730 checkpoint). Of the 702 live expansions, **226 have paid all
  their wages and still lack materials**: the first wave, ordered on 31 December 1900, whose 365
  days of wages ended on day 729. Every one is short of both construction materials and
  machinery; 135 have more than 90 % of their materials, 70 between 50 and 90 %, 20 below 50 %,
  1 none. Across all live expansions the materials' progress less the labour's is −8 points at
  the median and −46 at p10. The cause is the rule: a day on which the market has no lot is
  never made up, since each day buys at most that day's share. Three consequences follow from
  the code (none of them has happened yet within 24 months, since the state began on day 730):
  (1) such a project finishes only when its missing share has been bought at 1/365 a day after
  its wages end (a project at 60 % needs about 146 more days); (2) in that state the phase
  `continue`s before the status update, so the project stays "active" and keeps reporting the
  workers of its last wage day (from day 730, 158,449 of the 486,198 workers the live expansions
  report), and the bench's "waiting for materials" reads 0; (3) the same branch skips the
  abandonment check, so a project whose market never has the goods keeps its building's one
  expansion slot for ever. E23's record above ("no expansion waits for materials any more") is
  therefore wrong as a statement about the materials: they wait without being reported. Plan
  §30.10, Q115.
- **Cost.** `perfPhases.js`, three runs each, alternated in one sitting with `697d741` (F7g,
  before F4); Windows 11 Pro, Ryzen 5 2600, 8 GB, Node 24.22.1, 4,096 MB heap; each run's mean
  day:

  | Days | `697d741` | `fd0c1d3` |
  |---|---:|---:|
  | 2 to 11 (`2 12`) | 1,093.7 / 1,076.6 / 1,101.8 ms (median 1,093.7, mean 1,090.7) | 1,103.7 / 1,118.4 / 1,083.9 ms (median 1,103.7, mean 1,102.0) |
  | 0 to 31 (`0 32`) | 1,234.1 / 1,196.6 / 1,204.5 ms (median 1,204.5, mean 1,211.7) | 1,196.8 / 1,213.4 / 1,175.2 ms (median 1,196.8, mean 1,195.1) |

  The differences are within the spread between runs, as expected: no building has a year of
  profit before 31 December 1900, so these windows run no expansion. Both are above the
  ordinary-day ceiling of 1,042.6 ms, as F7f was (1,110.7 ms); F4 does not move it.
  **The construction phase with live expansions** (`out/f4-cphase.mjs` on the day-730
  checkpoint, 5 days, three runs, 702 live expansions, 677 to 685 active): run means 49.3 / 45.8
  / 47.3 ms a day (median 47.3 ms, about 6.7 ms per hundred live expansions); the first day of
  each run is 62.7 to 63.7 ms (a cold start), the other days 33.2 to 53.5 ms. This is about 4 %
  of the ordinary day measured on those days (1,150 to 1,439 ms), and more per project than the
  smoke test of plan §30.8 (about 3 ms per hundred, with every material in stock on its first
  day): each expansion now buys materials every day.

**F4 final with Q115 (a) (2026-11-21): the work keeps step with its materials.** Commits
`c49504e` (the rule in `runConstructionPhase` and `constructionScarcestMaterialShare`, five tests
first in `investment.test.ts`) and `87757c9` (the worker bundle); no version bump. An
expansion's wages on a day are at most what brings its labour's progress to its scarcest
material's delivered share plus one day's share (1/365); one that can pay no wage for want of
materials, its labour done or at that bound, is "waiting" for "materials" with no workers, the
abandonment rule applies to it, and it completes on the day its last material is in. Public
projects are unchanged. Runs from a scratch worktree at `87757c9`, as for F4 final: 730 days each,
no failed day, final hashes `f2a613f5e0ef2397` and, seed 20261024, `8aca96b7a1a1e449`. Both seeds
equal E23 through month 12 (`funds.jsonl` rows 1 to 12, the 1901 checkpoint by `cmp`) and differ
from month 13, the first with expansions.

- **The rule holds, and the materials now set the pace** (`out/q115-lag.txt`, `out/q115-goods.txt`,
  the day-730 checkpoint). Of 635 live expansions (E23: 702), 433 wait for materials, 194 are
  active, 6 wait for funds and 2 are authorized; none has paid all its wages while a material
  is owed (E23: 226), and none of those waiting reports workers. Labour never runs more than one
  day's share (0.0027) ahead of the scarcest material (p10 to p100 all 0.0027). The median labour
  progress is 0.33 at a median age of 366 days (E23: 0.75): the expansions build at about a third
  of the planned pace. **Machinery** is the scarcest material of 574 of them (median delivered
  share 0.32; the world's stock on day 730 is 7,042 units, against 1.05 M of construction
  materials); textiles of 16, construction materials of 18, and 27 have all their materials. No
  expansion was abandoned within 24 months, and one completed (as in E23). Expansion spending
  falls to 0.17 to 0.33 bn a month from month 13 on seed 1 (E23 0.35 to 0.56), 0.14 to 0.31 on
  seed 2 (E23 0.41 to 0.86).
- **The 24-month figures** (`out/q115-compare.txt`, `out/q115-compare-s2.txt`,
  `out/q115-months.txt`). Unemployment at 24 months: 7.7 % and 7.0 % (E23 7.6 % and 7.0 %, F7f
  7.5 % and 6.8 %). Seed 1: buildings' sales 5.67 bn a month and household consumption 6.21 at
  month 24 (E23 4.41 and 4.88, F7f 6.36 and 6.39), wages paid 3.86 (E23 4.40). Seed 2: sales 4.67
  and consumption 4.82 (E23 9.51 and 8.76, F7f 7.83 and 7.30), wages 3.66 (E23 5.54); the fall
  comes in month 17, when sales drop from 10.86 to 6.62 bn and every stratum's consumption with
  them. Every run of F4 has such a fall in year 2 (E23 in month 21 on both seeds, this run's
  seed 1 in month 22); here seed 2's comes four months earlier. Seed 2 kept no checkpoint, so
  its cause is not probed: what differs is that its expansions spend about a third of E23's.
  The production probe on day 730 (`out/q115-production.txt`, seed 1) puts output at 22.0 % of
  nameplate (E23 19.1 %, F7f 23.9 %), "other factors" 20.8 points (E23 21.2); manufacturing,
  which makes the machinery, runs at 3.1 % of its nameplate, 36.8 points of it lost to inputs'
  supply.
- **Cost.** The windows of `perfPhases` (days 0 to 31) run no expansion and are byte-identical
  to E23's, so they were not timed again. The construction phase on the day-730 checkpoint
  (`out/f4-cphase.mjs`, 5 days, three runs, 635 live expansions, 202 to 224 active): run means
  43.4 / 42.9 / 42.7 ms a day (median 42.9 ms, 6.8 ms per hundred live expansions; E23 47.3 ms
  and 6.7 with 702); first day 51.8 to 60.4 ms, the others 32.9 to 46.7 ms. Windows 11 Pro,
  Ryzen 5 2600, 8 GB, Node 24.22.1, 4,096 MB heap.

### Q96 — the input chains measured again, and the buildings with no cash (2026-11-23)

One full-detail day on F4 final with Q115 (`out/q115`, seed 20261023): days 0, 365 and 730
(`out/c-inputs.mjs`, outputs `out/c-inputs-<day>.txt`; plan §34).

- **Correction to Q86.** The production probe counts a building with no demand row as short of
  supply. A building with no cash places no row, so the probe's "inputs: supply" layer is mostly
  buildings that funded nothing:
  - on day 730, 21.4 of its 21.9 points (6,269 buildings);
  - on day 365, 21.4 of 24.0 (5,903).

  The input chains themselves (rows short of supply) are 2.2, 2.6 and 0.5 points of nameplate on
  days 0, 365 and 730. On day 730 the largest single case is C1, grain for Russia's food
  processors, at 0.1 points. Q86's 23 points on F7c came from the same rule; they were not
  measured again (schema 37).
- **The buildings with no cash (C19).** Every building that funded nothing had operating cash of
  0.00 RUSD. They keep 69.6 M workers on day 730, since the staffing ceiling reads prices, not
  cash, and pay them 3.4 M of the 180.5 M RUSD they owe for the day.
  - All producers leave 278.0 M of 362.2 M unpaid (77 %): 231.9 of 383.1 M on day 365, none on
    day 0.
  - Workers paid nothing on the day: 94.7 M of 253.1 M in producing buildings (65.7 M on day
    365); they are counted as employed.
  - Private buildings' cash falls from 31.5 bn RUSD (day 0) to 3.95 bn (day 729), and their
    sales from 28.4 to 5.7 bn a month.
  - In month 1 the month-end transfers out of the buildings take 9.7 bn against an operating
    surplus of 2.5 bn, and nothing pays a loss back. The upper households' cash rises from 1.5
    to 32.8 bn.

### F8 — the buildings with no cash (2026-11-23)

Plan §35 (Q135 to Q139). Three scratch instruments on seed 20261023, 24 months, against F4 final
with Q115 (§35.3): (A) a ceiling bounded by the wages paid showed mass unemployment (17.6 % at 24
months, laborers 37.6 %, population 23.6 M lower); (B) owner refinancing improved every column;
(C) a payout that keeps working capital changed almost nothing, because a payout never takes a
building's opening capital. Rule (B) is built (`economy/refinance.ts`, commits `d9a34bd` to
`17326db`): at each month-end an owner tops up a building with R ≥ 1 to `WORKING_CAPITAL_DAYS`
(30) of its cost, from household cash above a reserve of a month of its planned spending (Q139,
which also applies to F4's orders).

| At 24 months, seeds 1 / 2 | F4 final | F8 |
|---|---|---|
| Unemployment | 7.7 % / 7.0 % | 6.4 % / 5.6 % |
| Lower stratum below subsistence | 82.0 % / 81.8 % | 71.2 % / 70.7 % |
| Buildings' sales, bn a month | 5.67 / 4.67 | 11.48 / 14.34 |
| Household consumption, bn a month | 6.21 / 4.82 | 10.04 / 11.91 |
| Population, M | 1,569.5 / 1,565.8 | 1,570.2 / 1,576.0 |
| Workers paid nothing on day 730, M (seed 1) | 94.7 | 55.7 |

No failed day; money conserved. The upper stratum is hungrier than in F4 final (60.3 % below a
food sufficiency of 0.9 against 36.8 %, C21), and 55.7 M workers are still paid nothing (C20).
The month-end step costs about 150 ms once a month on the day-730 world (plan §35.12).

**(A′) on the F8 build (Q136 (a), no code committed).** (A) with the oscillation removed, on seed
20261023, against F8. It releases the staff no owner funds: on day 730, 2.5 M workers are paid
nothing (F8 55.7 M). But unemployment is 21.3 % at 24 months (laborers 51.6 %), 69 M fewer are
employed, the lower stratum below a food sufficiency of 0.9 doubles (30.0 % → 61.1 %), and
population is 34.9 M below F8's. Sales and consumption equal F8's: the released workers made
little, and nothing in S1 employs them once released (plan §35.13, Q140).

**Close (Q140 (a)).** F8 closes with (B) alone; C20 is carried to S10's contraction. The full
suite at `65a36a0`: 1,681 of 1,687 tests pass, the six failures the Q6 hash pins (plan §35.14).

### The ten-year run after F8 (2026-11-23)

Plan §36. Seed 20261023, 3,652 days with no failed day. On 1 January 1910: unemployment 6.7 %
(P7 25.2 %), lower stratum below subsistence 78.5 % (P7 99.0 %), population 1,571.2 M (P7
1,452), peasants 173.8 M (P7 88.3), grain and produce at 0.63 of their 1900 price since 1902.
Workers paid nothing peak at 73.8 M (January 1906) and are 43.7 M in December 1909, with 35.8 %
of the wage obligation unpaid; counted as unemployed, they would put the rate at 15.9 %. Three
bands are not met: below subsistence, textile output rising, and no price at a bound for more
than a year.

### The 25-year run after F8: a failed day (2026-11-24)

Plan §37. Seed 20261023 failed on day 6,359 (30 May 1917) in the debt phase. An interest
payment is bounded by the issuer's payable and treasury but not by the holder's receivable, which
it also credits; the receivable was an ulp below the contract's accrual (C22, Q142). Up to then:
population 1,635.3 M on 1 January 1917 and growing since 1905, unemployment 6.0 %, the lower
stratum below subsistence 82.4 %, textiles 3.98 M kg a day (peak 4.28 M in 1911), and 76.8 M
workers paid nothing.

### Why the population falls in 1901–1904 (2026-11-24)

Read from the ten-year run's checkpoints (`out/f8-10y`, seed 20261023), without ticking a world.
Births barely move (37–39 per 1,000 against 38.8 in 1900); deaths rise from 39.1 in 1900 to about
45 a year in 1901–1903, roughly 9–10 M extra deaths a year, which covers the 35 M fall to 1904.
The cause is hunger through the P4 food factor: food sufficiency starts at 1 by calibration, and
adult deaths rise by 1.5 and child deaths by 3 times the shortfall. The population-weighted food
sufficiency is 0.82 on 1 January 1901, 0.69 in 1904, 0.73 in 1908 and 0.78 in 1910; children
under five fall from 17.0 % to 14.3 % of the population by 1904.

Food is not short overall (grain is at the price floor) and households' cash grows (lower stratum
36 → 62 bn RUSD by 1902); the cash is in other blocks. Households fund their committed food
(about 1,960 kcal a person) from the cash they hold that day. In 1904, 380 M people (peasants
apart, who eat their own food) are in blocks with under 0.1 RUSD a person and eat 0.30 of their
requirement; 368 M in blocks above 10 RUSD eat 0.98. Laborers in blocks under 0.1 RUSD rise from
11 % to 52 % between 1901 and 1904 (food 0.97 → 0.60) while their mean cash stays near 85 RUSD a
person. The timing follows the unpaid wages (C20; unpaid share peak 55.8 % in August 1903). This
is inferred from timing and averages, not traced block by block.

Open: farmers (158 M) eat 0.42 already in 1901 with cash, and capitalists 0.57–0.68 with the most
cash, which may be grain missing from their markets rather than cash. **Follow-up, after the
25-year run:** a one-day full-detail tick from `checkpoint-1904.json`, reporting each food row's
desired, funded and fulfilled quantity by profession, to separate the two causes. Deferred
because loading a world beside the long run would break the one-long-run rule.

### The 25-year run after the C22 fix (2026-11-24)

Plan §38. Seed 20261023, 9,131 days with no failed day, at `8ea6d86`; checkpoint hashes 1901 to
1917 equal the failed run's. On 1 January 1925: population 1,628.4 M (peak 1,645.8 M in 1921;
deaths above births 1900 to 1904 and 1921 to 1924), unemployment 4.7 %, the lower stratum below
subsistence 83.0 %, textiles 2.97 M kg a day (peak 4.28 M in 1911), product per head 234 (peak
341 in 1913), grain and produce at 0.63 since 1902. Workers paid nothing peak at 81.7 M
(September 1922) and are 68.8 M in December 1924, with 52.0 % of the wage obligation unpaid.
Bands not met: below subsistence, births above deaths, textiles rising, the price bound (Q143).

### Q143 (a): the food rows on 1 January 1904 (2026-11-24)

Plan §38.6. One full-detail day from the ten-year run's 1904 checkpoint. The hunger is cash, not
supply: per person a day 645 kcal of the subsistence rows are unfunded and 7 unsupplied, with
about 29 days of grain on offer; farmers and capitalists alike. Paying the wages in full would not
be enough: in the wage blocks the wage owed is 0.191 RUSD a person a day against a committed
basket of 0.295 (food 0.220), and only 32 % of those persons would cover their food with it (China
5 %, the British market 31 %, Germany 65 %). The wage owed fell further than food since 1900;
why is not yet established.

### Why the world starves from its first weeks (2026-11-25)

The designer asked what remains broken. Measured on a fresh 1900 world (seed 20261023, the build
of `8ea6d86`), day by day in full detail, with scratch scripts that commit nothing
(`packages/bench/scratch/first-month*.mjs`, `first-week-inputs.mjs`, `decompose-mortality.mjs`;
outputs in `packages/bench/out/first-month*.txt`). Plan §40 proposes what to do.

**The world opens in balance.** On 1 January 1900 births are 39.8 and deaths 29.1 per 1,000 a
year (growth 1.1 % a year, about right for 1900); the average person eats 1.30 times the 1,950
kcal requirement (peasants 1.10 with 1.1 % below it, laborers 1.32 with 10.2 % below); households
buy 1,117 of the 1,195 M RUSD a day they plan; producers' revenue is 1,471 against costs of 958 M
a day.

**It breaks within days, and not for lack of money.** M RUSD a day, households' rows at opening
prices (unfunded: the plan cash could not fund; unsupplied: funded but not filled):

| 1900 | Planned | Unfunded | Unsupplied | Bought | Producers' revenue / costs | Unpaid wages | Producing buildings without cash |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 January | 1,195 | 14 | 64 | 1,117 | 1,471 / 958 | 0 | 0 |
| 4 January | 1,149 | 14 | 378 | 757 | 982 / 828 | 0 | 0 |
| 15 January | 1,102 | 40 | 345 | 717 | 957 / 810 | 34 | 63 |
| 31 January | 1,070 | 47 | 651 | 372 | 669 / 840 | 60 | 238 |

The plan does not fall (it follows a year-smoothed income). What fails is delivery. On 31 January
the blocks paid wages that day hold 45 bn RUSD and are filled for 27 % of what they funded. The
lower stratum's cash rises 36.4 → 40.3 bn in the month. Deaths are 32.2 per 1,000 by 31 January.

**1. The rationing tiers throw spending away.** `market.ts` `isEligible`: a household's tier-3
row is served only if every one of its tier-1 rows was filled that day, and a tier-6 row only if
every tier-1 and tier-3 row was; a good's tier-3 and tier-6 rows are also skipped when a
producer's input order of it went short. Tier 1 holds food and its retail margins (commerce,
transport). One short item blocks the household's basic and comfort spending, including goods
that are on the shelf, and a service produced for it perishes. Inside single markets: personal
services, 130.4 M units produced every day, 6 January funded 148.7, delivered 67.2, lost 63.2; on
31 January in market 1, transport 81.9 produced, 57.9 funded, 7.7 delivered, 70.2 lost.

**2. Supply chains starve on day 1 while the goods exist.** Producers buy inputs only from the
opening stock, after households (C1, D-136), and trade ships only a maker's surplus after
clearing (C2). On 4 January producers' funded input orders got nothing for: paper, 994 of 2,550
buyers (households took 0.0057 M units, nine times producers' 0.0006; shops and trading houses:
1,259 of 2,022 idle on 3 January); cotton, 361 of 747 mills, while the world's cotton stock
doubled where it is grown (8.85 → 17.2 M); coal, 967 of 3,410; grain, 282 of 1,073 processors;
textiles, 505 of 1,271 workshops. Clothing output falls 36 % by 3 January; commerce, the retail
margin of every purchase, is 77 % unsupplied by 31 January.

**3. Prices cannot find a level.** The price step counts the opening stock as the day's supply,
and households' quantities are set at 30-day smoothed prices, so demand does not answer today's
price. Storables with a stock fall at the maximum 5 % a day: grain −45 % in January (purchase-
weighted world price 0.554 on 31 January) while its stock grows 1.40 → 2.29 bn units; livestock
and produce −49 %. Inputs in shortage rise: textiles +71 %. Grain and produce then sit at the
floor from 1902 to 1925 (C14); farm revenue, farmers' income and the land-income wage floor fall
with them.

**4. Households spend from a year-smoothed income, not from what comes in.** When income stops
(wages unpaid, treasuries that cannot pay, farm profits at floor prices, servants' employers
broke), the demand plan keeps spending at the old rate until the block's cash is gone; then it
cannot fund even its food. Nothing replaces it: no credit, no pooling between blocks, no relief.
Food sufficiency on 1 January 1901 (F8 run): farmers 0.42, attendants 0.43, academics 0.35,
aristocrats 0.33, shopkeepers 0.72, bureaucrats 0.70; laborers 0.97, peasants 0.92.

**5. Nothing re-balances work.** A building without cash keeps its staff and pays nothing
(C19, C20; 31 % of the wage bill unpaid by December 1900); the unemployment rate counts those
workers as employed; mobility values a job at its wage owed × (1 − u) (`mobility.ts`
`expectedIncome`), so peasants leave the land for unpaid jobs (labour force 198.6 → 174.7 M by
1905); the wage rule falls without a resting level (§39).

**6. The states start spending twice their revenue.** Appropriations 22.2 bn a year against 13.1
bn of income tax on wages (Q50); every country is below its means by April 1900; the funded share
falls 0.89 → 0.21 by 1902. Public health staff 858,770 → 466,070 (April 1900) → 249,665 (end 1901),
administration and schools likewise: their staff go unpaid (academics and bureaucrats starve). The
health factor of mortality barely moves (0.98 throughout), so the damage is to incomes.

**7. The demography turns all of it into deaths.** Mortality causes, weighted by persons of the
age group (`decompose-mortality.mjs`, F8 run):

| 1 January | Adult food | Child food | Adult crowding | Child crowding | Health | Adult level ÷ residual |
|---|---:|---:|---:|---:|---:|---:|
| 1900 | 1.000 | 1.000 | 1.000 | 1.000 | 0.983 | 1.020 |
| 1901 | 1.270 | 1.486 | 1.008 | 1.012 | 0.986 | 1.315 |
| 1904 | 1.494 | 1.636 | 1.042 | 1.081 | 0.984 | 1.642 |
| 1910 | 1.358 | 1.428 | 1.099 | 1.229 | 0.984 | 1.534 |
| 1922 | 1.484 | 1.660 | 1.165 | 1.353 | 0.984 | 1.722 |

Food is the cause of the excess deaths; crowding adds later (dwellings 74 % unsupplied on 31
January 1900); health and the urban term are flat. The residuals are fitted at full food, and the
food factor charges any intake under 1,950 kcal, so every shortfall from 1900's own nutrition is
an excess over the sourced death rate. A family farm keeps at most the old basket's grain (0.527
kg, about 1,792 kcal a person, `agriculture.ts` `planOwnConsumption`), so a peasant block without
cash for the rest of its basket sits near 0.93 (1904).

**Instrument: the household tier gating removed** (`out/notier.diff`, scratch worktree, never
committed; `isEligible` true for households), 1900:

| 1 January 1901 | F8 | No tier gating |
|---|---:|---:|
| Share of the wage bill unpaid (December 1900) | 31.1 % | 12.0 % |
| Unemployment / laborers | 6.5 % / 12.0 % | 5.2 % / 8.3 % |
| Grain / produce price ÷ 1900 | 0.77 / 0.66 | 1.02 / 1.30 |
| Textiles, M kg a day | 5.89 | 8.06 |
| Product per head | 359 | 406 |
| Population, M | 1,583.7 | 1,581.7 |
| Adult / child food factor | 1.270 / 1.486 | 1.304 / 1.560 |

The economy circulates, but the same groups starve (farmers 0.53, attendants 0.44, academics
0.30, shopkeepers 0.63, aristocrats 0.41; laborers worse, 0.88 against 0.97, as more of them
spend their cash and run out): the tier rule is the trigger of the first weeks, not the only
fault. Points 2 to 7 remain.
