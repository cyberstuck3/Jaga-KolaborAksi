# Telkomsel Jaga KolaborAksi: Turning Transactional Loyalty into Measurable Customer Impact

A business case and working prototype for Indonesia's largest mobile operator. It redesigns how 83+ million monthly MyTelkomsel users take part in sustainability programs: through **Action Points**, a donation-only currency earned from everyday actions instead of spending.

**🏆 Semifinalist, Business Case Competition, TDC Summit Fest 2026 (Institut Teknologi Sepuluh Nopember).** Our executive summary was one of 20 to receive a **perfect score of 100**.
**▶️ [Live demo](https://jaga-kolabor-aksi.vercel.app)**: four end-to-end scenarios with a guided tour.

> This is a student case-competition proposal built on public information and our own survey. It is not an official Telkomsel product.

| Quota offer | Team donation | Leaderboard | Annual recap |
|---|---|---|---|
| ![Leftover-quota offer](design/figma-exports/sheet-kuota-non-rollover.png) | ![Team donation](design/figma-exports/donasi-tim-jaga-bumi.png) | ![Team leaderboard](design/figma-exports/leaderboard-tim-publik.png) | ![Annual recap](design/figma-exports/rekap-aksiku.png) |

## Contents

1. [Executive summary](#executive-summary)
2. [The business problem](#the-business-problem)
3. [Framing: SCQA and issue tree](#framing-scqa-and-issue-tree)
4. [Diagnosis and field validation](#diagnosis-and-field-validation)
5. [Market sizing](#market-sizing)
6. [Company readiness and strategy](#company-readiness-and-strategy)
7. [Choosing the solution](#choosing-the-solution)
8. [Benchmarks, competitors and defensibility](#benchmarks-competitors-and-defensibility)
9. [The solution](#the-solution)
10. [Go-to-market](#go-to-market)
11. [Implementation: pilot, roadmap and decision gates](#implementation-pilot-roadmap-and-decision-gates)
12. [Financials](#financials)
13. [Compliance and risk](#compliance-and-risk)
14. [How the proposal evolved](#how-the-proposal-evolved)
15. [The prototype](#the-prototype)
16. [What this project shows](#what-this-project-shows)
17. [Team](#team)

---

## Executive summary

- **Problem.** Only about 0.15% of MyTelkomsel users have ever contributed to Telkomsel's tree-planting program, because one tree costs roughly Rp5 million in spending. At the same time, new regulation makes leftover data quota the customer's property, and new disclosure standards require verifiable impact data from 2027.
- **Root causes.** Customers can only contribute through points earned by spending, and the impact of their donations is not recorded per customer.
- **Recommendation.** Launch **Action Points**: a donation-only wallet funded by non-spending actions (leftover quota, eSIM migration, e-waste drop-off), supported by group donations, a personal impact dashboard and an annual shareable recap. Every leftover-quota choice is logged, which doubles as regulatory compliance evidence.
- **Value.** An initial investment of Rp1.21 billion yields an NPV of Rp2.80 billion, an IRR of 62.2% and payback in 24.6 months, with 278,022 active donors and 71,712 trees planted in three years.
- **De-risking.** A 10-week controlled pilot in three cities with a control group, followed by six go / fix / stop decision gates. Management only has to approve phase one.

## The business problem

Indonesia has topped the World Giving Index for seven years running, with 90% of people donating actively. Yet that generosity barely reaches Telkomsel's sustainability programs.

| Symptom | Evidence |
|---|---|
| **Participation is about 0.15%** | Since 2022, Jaga Bumi has engaged about 121,000 customers and planted about 39,000 trees, out of tens of millions of monthly MyTelkomsel users |
| **One tree costs about Rp5 million in spending** | A tree needs 50,000 Telkomsel Points, earned at 1 point per Rp100. At an ARPU of about Rp43,000 a month, an average customer earns about 5,000 points a year, a tenth of a tree, and the points expire on 31 December |
| **Donations compete with vouchers** | Giving sits inside the Rewards catalog, next to data discounts and lifestyle vouchers paid from the same balance |
| **Impact is invisible** | Points history records transactions only. Impact reporting is one-way (press releases, email), and units are inconsistent: a shoe campaign joined by 39,000+ customers reported only "hundreds of pairs" |
| **Regulatory pressure** | A Constitutional Court ruling and Ministerial Circular SE Menkomdigi No. 4/2026 make leftover quota the customer's property. Operators must protect it (rollover, extension, transfer, compensation or refund) and report monthly since 28 September 2026. Only 19 of Telkomsel's 95 packages roll over, against 92 of 101 at a competitor |
| **Disclosure deadline** | PSPK 1 and 2 sustainability standards (based on IFRS S1/S2) take effect on 1 January 2027, so Telkom Group needs verifiable impact data |

## Framing: SCQA and issue tree

| | |
|---|---|
| **Situation** | Telkomsel runs ESG programs (Jaga Bumi for the environment, Sambungkan Senyuman for social causes) funded by Telkomsel Points, alongside a commitment to flexible data packages |
| **Complication** | **Low participation:** 71.9% of respondents did not know the donation feature exists, and those who did hit a threshold only reachable by spending. **Low trust:** reported carbon absorption per tree ranges from 2 to 65 kg CO₂e with no single method, and half of the people who know the feature doubt its impact. **Regulatory pressure:** notifications alone were judged insufficient, and full rollover risks repeat-purchase revenue |
| **Question** | How can Telkomsel build a customer ESG ecosystem that is participatory, transparent and measurable, while complying with quota-protection rules and staying profitable? |
| **Answer** | Telkomsel Jaga KolaborAksi: an ESG ecosystem in MyTelkomsel built on Action Points |

The key question breaks into an **issue tree** of three mutually exclusive, collectively exhaustive (MECE) branches. Each branch answers one complication, and each sub-question carries a solution hypothesis that the rest of the analysis tests.

```mermaid
flowchart LR
    Q["<b>KEY QUESTION</b><br/>How can Telkomsel build a customer ESG<br/>ecosystem that is participatory, transparent<br/>and measurable, while complying with quota<br/>rules and staying profitable?"]

    Q --> B1["<b>1. Widen participation</b><br/><i>answers: low participation</i>"]
    Q --> B2["<b>2. Make impact transparent</b><br/><i>answers: low trust</i>"]
    Q --> B3["<b>3. Stay compliant and profitable</b><br/><i>answers: regulatory pressure</i>"]

    B1 --> S11["How do customers find the<br/>feature without searching?"] --> H11["💡 Prompt donations on the quota<br/>screen, the most-used feature"]
    B1 --> S12["How do we make donating<br/>feel affordable?"] --> H12["💡 Action Points from non-spending<br/>actions + Group Donation"]
    B2 --> S21["How do impact reports become<br/>consistent and traceable?"] --> H21["💡 One published conversion<br/>factor used in every report"]
    B2 --> S22["How does each customer<br/>see their own impact?"] --> H22["💡 My Action Trail, plus an<br/>annual My Action Recap"]
    B3 --> S31["How do we protect leftover<br/>quota beyond notifications?"] --> H31["💡 A quota choice with a<br/>protective default"]
    B3 --> S32["How do we protect quota<br/>without eroding profit?"] --> H32["💡 Convert quota into points instead<br/>of rollover on every package"]

    classDef q fill:#1f2328,stroke:#1f2328,color:#ffffff
    classDef b1 fill:#dcebfb,stroke:#2a78d6,color:#0b0b0b,stroke-width:2px
    classDef b2 fill:#fde4d8,stroke:#eb6834,color:#0b0b0b,stroke-width:2px
    classDef b3 fill:#d6f3e7,stroke:#1baf7a,color:#0b0b0b,stroke-width:2px
    classDef sub fill:#ffffff,stroke:#8a8984,color:#0b0b0b
    classDef hyp fill:#fff8e1,stroke:#eda100,color:#0b0b0b,stroke-dasharray:4 3
    class Q q
    class B1 b1
    class B2 b2
    class B3 b3
    class S11,S12,S21,S22,S31,S32 sub
    class H11,H12,H21,H22,H31,H32 hyp
```

## Diagnosis and field validation

A **fishbone diagram** mapped the causes into four categories: customer, points mechanism, platform, and impact measurement.

![Fishbone diagram](docs/charts/fishbone.png)

The causes converge on two root causes: **contribution only comes from spend-based points**, and **impact is not recorded per customer**.

### Our survey of Telkomsel customers

To test both root causes with evidence rather than assumption, **we designed and distributed our own questionnaire to Telkomsel customers** through Google Forms, and combined it with a hands-on audit of the MyTelkomsel app.

| | |
|---|---|
| Fieldwork | online questionnaire, 10–25 October 2026 |
| Sampling | convenience sampling |
| Responses | **202 responses received → 161 valid respondents** |
| Validity rule | must be a Telkomsel subscriber (SimPATI, Halo, Loop or by.U) **and** have opened MyTelkomsel in the last three months; respondents without the app skipped the core questions |
| Non-donors | 153 respondents had never donated through MyTelkomsel |
| Margin of error | ±7.7% at 95% confidence (worst case, p = 0.5) |
| What we asked | features used, points redemption, five attitude statements (5-point Likert), reasons for not donating, what would make them join, age, and monthly spend |
| App audit | MyTelkomsel version 9.4.0, prepaid account, 30 October 2026 |

The respondent-level data is not published in this repository, to protect respondents' privacy. The charts below use aggregates only and are reproducible with [`docs/charts/make_charts.py`](docs/charts/make_charts.py).

![Respondent profile](docs/charts/1_respondent_profile.png)

**Root cause 1: contribution depends on spending, and donation is hard to find.** Interest is not the problem: most customers want to contribute through an app they already use, but almost none use the donation feature.

![Interest vs participation](docs/charts/2_interest_vs_participation.png)

Customers open MyTelkomsel for routine tasks. Donation sits near the bottom of what they use, and even customers who redeem points rarely donate them.

| | |
|---|---|
| ![Features used](docs/charts/3_features_used.png) | ![Points redeemed for](docs/charts/4_points_redeemed_for.png) |

Meanwhile, 87% of customers sit on idle points that expire or are forgotten. That unused value is the raw material for Action Points.

![Idle points](docs/charts/5_idle_points.png)

The in-app audit explains why: donation is not on the home screen. It is one category inside the Rewards menu, next to food, shopping and lifestyle, below promotional banners and featured brands. As a result, 69.6% of all respondents said they did not know the feature exists. Among non-donors who have never redeemed points, the figure is **77.3%** (n = 88), against 58.8% among active redeemers (n = 34).

![Barriers](docs/charts/6_barriers.png)

Cost is rarely the stated reason: only 11.1% of non-donors named it. Yet the ability to give **small amounts** is the most wanted trigger (56.2% of non-donors, 57.1% of all respondents), so affordability still decides participation. The top three triggers map directly onto our three core design choices: small amounts through Action Points, transparent impact reports, and leftover quota.

![Triggers](docs/charts/7_triggers.png)

**Root cause 2: impact is invisible.** The app only shows a transaction history of points, with no impact information and no personal contribution summary. Customers want exactly that: 68.9% want to know the concrete impact of their donation, and 59.5% of hesitant non-donors (n = 37) said transparent reports would make them more willing to give. Nearly half are also willing to put in a little effort (e-waste drop-off, eSIM migration) or to give together with friends.

![Attitudes](docs/charts/8_attitudes.png)

**Key insight:** customers are not unwilling to give. Donations are buried among vouchers, and their impact is invisible. Because the sample is non-probability, these figures are indicative, and the target segments are re-validated during the pilot.

## Market sizing

**Primary target:** MyTelkomsel users aged 18–35 in the middle and lower-middle classes. They regularly have quota left over, want to give but are constrained financially, and need proof of impact before they trust a program. **Secondary:** owners of used electronics, and friend groups that like to contribute together. **Corporates** are positioned as sponsors who need verified ESG impact.

| | Size | Definition |
|---|---|---|
| **TAM** | 153.5 million | Telkomsel mobile subscribers in Indonesia |
| **SAM** | 83 million (54%) | active monthly MyTelkomsel users, the channel where Action Points live |
| **SOM** | 152,797 | Gen Z and Millennials (65.02% of internet users) donating with Action Points in year one |

## Company readiness and strategy

A **readiness matrix** compared Telkomsel's existing assets with what the program needs, across 12 dimensions in four groups.

| Group | Dimension | Status |
|---|---|---|
| Technology | MyTelkomsel platform (83M+ monthly users; donation hidden in Rewards) | Partial |
| | Points and billing (billing already detects leftover quota; no donation-only balance) | Partial |
| | Impact recording (tree updates by SMS and email; nothing per customer) | **Missing** |
| Network and partners | ~495 GraPARI stores (no retail e-waste channel) | Partial |
| | Environmental partner Jejakin with digital MRV (39,095 trees, 2022–2025) | **Ready** |
| | Waste partner (handles ~19 tons of internal SIM stock, not customer e-waste) | Partial |
| | Social impact partner (66,000+ customers; recipients not measured) | Partial |
| Governance | Impact measurement (carbon factor per tree varies 2–65 kg CO₂e) | **Missing** |
| | Organization (group ESG function, but no owner for customer impact) | Partial |
| Compliance | Rollover coverage (19 of 95 packages) | Partial |
| | Protection for non-rollover packages (notification only) | **Missing** |
| | Monthly reporting (running, but no auditable record of customer choices) | Partial |

One dimension is ready, eight are partial and three are missing, and **all three gaps are control layers, not physical assets**. So the solution adds a control layer on top of what Telkomsel already owns rather than building new infrastructure.

A **TOWS matrix** turned this into strategy, with every weakness and threat answered at least once:

| | Opportunities | Threats |
|---|---|---|
| **Strengths** | **SO:** prompt Action Points on the quota check and eSIM flows; channel contributions through Jejakin and social partners; make GraPARI the e-waste drop-off point | **ST:** a per-transaction ledger on Jejakin's MRV; My Action Trail as personal proof of impact; launch the quota and eSIM sources first |
| **Weaknesses** | **WO:** a separate, verified donation balance funded by non-spending actions; Group Donation to reach one donation faster; a retail e-waste channel with licensed processors | **WT:** a quota choice with a protective default, and Action Points never converted without consent; one published conversion factor |

The WT strategy also sets a design boundary: converting leftover quota must be the customer's active choice, and the default must protect the quota's value.

## Choosing the solution

Eight alternatives were scored from 1 to 4 on **benefit** (does it address root cause 1, root cause 2 and the regulatory gap?) and **ease** (cost, time to implement, fit with existing assets).

![Prioritization matrix](docs/charts/prioritization_matrix.png)

- **Core:** E, a donation-only balance funded by non-spending actions (Action Points). It is the only option that fully addresses both root causes.
- **Supporting:** F, per-customer impact records, which answers root cause 2; H, pooled group donation, which strengthens the social pull; and G, a donation prompt in the leftover-quota flow, a quick win that can launch immediately.

Why the others were rejected:
- **Rollover everywhere** meets the regulation but touches neither root cause, and risks repeat-purchase revenue.
- **Subsidies** are a recurring cost, and contribution still depends on spending.
- **An external platform** builds trust, but the ESG data and impact attribution move to a third party.
- **Awareness campaigns** have already been tried and participation stayed low, so this stays a marketing tactic rather than the solution.

## Benchmarks, competitors and defensibility

**Benchmarks**

| Practice | Mechanism and result | What we took from it |
|---|---|---|
| Optus Donate Your Data (Australia) | customers donate leftover data at the end of each cycle by app or SMS; the program activated 50,000 SIM cards for students | leftover-quota donation works at national operator scale |
| Three Sweden #datadonate | leftover quota converted into donations for UNHCR, by customer choice, with a per-person cap | opt-in design and per-customer limits |
| Erafone Jaga Bumi (Indonesia) | used devices dropped off in store for Rp50,000–100,000 vouchers | retail e-waste incentives already work in Indonesia |
| Spotify Wrapped 2025 | 200M+ users engaged in the first 24 hours, 500M+ shares | a personal summary drives organic promotion, the basis for the annual recap |

No existing practice combines leftover-quota donation, rewards for green actions and personal impact reporting in one system. That integration is what makes the proposal distinctive.

**Competitor matrix** (✓ = has the capability)

| Capability | **Jaga KolaborAksi** | XLSMART (direct) | IM3 (direct) | Kitabisa (indirect) | Blibli (indirect) | Gopay (potential) |
|---|---|---|---|---|---|---|
| In-app donation | ✓ | ✓ | – | ✓ | ✓ | ✓ |
| Donate without spending money | ✓ | ✓ | – | – | ✓ | – |
| Reward for green actions | ✓ | ✓ | ✓ | – | ✓ | – |
| Leftover-quota protection on every package | ✓ | – | – | – | – | – |
| Personal impact report in app | ✓ | – | – | ✓ | – | – |
| Published impact conversion factor | ✓ | – | – | – | ✓ | – |
| Group donation | ✓ | – | – | ✓ | – | – |
| Special recognition for donors | ✓ | – | – | ✓ | – | – |
| **Threat level** | | high | medium | medium | low | medium |

**VRIO** shows the advantage is **temporary**. Quota-to-points conversion and e-waste drop-off are valuable but imitable, since XLSMART already offers quota donation and e-waste machines. Telkomsel's edge is the combination of scale, a Jaga Bumi track record since 2022, and per-customer impact records. That combination becomes harder to copy over time, because each customer's impact history keeps accumulating and cannot move to another platform. It only becomes a sustained advantage if Telkomsel launches the quota and eSIM sources first and appoints a cross-unit process owner.

## The solution

Everything is built around one loop: a customer's action becomes points, points become a donation, the donation's impact is recorded, and seeing that impact brings the customer back.

```mermaid
flowchart LR
    A["🙋 Customer action<br/>leftover quota · e-waste · eSIM"] --> B["🪙 Action Points"]
    B --> C["💝 Donation<br/>alone or with a group"]
    C --> D["📒 Impact recorded<br/>per customer"]
    D --> E["📣 Feedback<br/>My Action Trail · annual recap"]
    E -. "brings them back" .-> A
    classDef s fill:#dcebfb,stroke:#2a78d6,color:#0b0b0b,stroke-width:2px
    classDef k fill:#fde4d8,stroke:#eb6834,color:#0b0b0b,stroke-width:2px
    class A,C,E s
    class B,D k
```

### Core feature: Action Points

A separate, donation-only wallet in MyTelkomsel, spent only on Jaga Bumi and Sambungkan Senyuman. Keeping it apart from regular points applies **mental accounting** (Thaler, 1999), so points earned from good actions are not spent on vouchers. Regular Telkomsel Points can still be donated too, alone or combined with Action Points.

| | Action Points | Telkomsel Points |
|---|---|---|
| Earned from | leftover quota, e-waste drop-off, eSIM migration | spending on credit or data |
| Spent on | Telkomsel's environmental and social programs | the whole Rewards catalog |
| Value | 1 Action Point = 1 Telkomsel Point = Rp1 | |
| Expiry | never expires. After 24 months of inactivity the customer is reminded, and 3 months later the balance is donated to their last chosen program | 31 December |

| Earn Action Points by | Rate |
|---|---|
| Converting leftover quota | **1,000 Action Points per GB** (or 500 Telkomsel Points per GB) |
| Dropping off e-waste at GraPARI | laptop 20,000 · phone or tablet 10,000 · accessory 3,000 |
| Switching to eSIM (once per number) | 100 |

**Leftover-quota flow.** The choice is offered from three days before a package expires, with at most three reminders that stop once the customer chooses. The default always protects the quota's value, and converting to Action Points is never automatic.

```mermaid
flowchart TD
    A["⏳ Package is about to expire<br/>choice window opens 3 days before"] --> B{"Package type?"}
    B -->|Rollover| C["Keep the rollover<br/>quota carries over<br/><b>default if no choice</b>"]
    B -->|Rollover| D["Convert to Action Points<br/>1,000 per GB"]
    B -->|Non-rollover| E["Convert to Telkomsel Points<br/>500 per GB<br/><b>default if no choice</b>"]
    B -->|Non-rollover| F["Convert to Action Points<br/>1,000 per GB"]
    C --> G["📝 Choice logged as consent<br/>→ monthly compliance report to Komdigi"]
    D --> G
    E --> G
    F --> G
    classDef start fill:#1f2328,stroke:#1f2328,color:#ffffff
    classDef def fill:#d6f3e7,stroke:#1baf7a,color:#0b0b0b,stroke-width:2px
    classDef ap fill:#fde4d8,stroke:#eb6834,color:#0b0b0b,stroke-width:2px
    classDef log fill:#dcebfb,stroke:#2a78d6,color:#0b0b0b,stroke-width:2px
    class A start
    class C,E def
    class D,F ap
    class G log
```

Every choice, including the default, is **logged as consent** and feeds the monthly compliance report. A regulatory obligation becomes the evidence for that obligation.

### Supporting features

- **Group Donation.** 2–10 customers pool points toward one mission, so a 50,000-point tree becomes affordable together. A group can run two missions at a time, each lasting up to four months. If a mission succeeds, the impact is recorded for the group. If it fails, 50% of the points return to each member and 50% is donated in their name, shown on My Action Trail but excluded from rankings.
- **My Action Trail (Jejak AksiKu).** A real-time dashboard of individual and team impact: trees planted for Jaga Bumi, points donated for Sambungkan Senyuman.
- **My Action Recap (Rekap AksiKu).** An annual, shareable summary in the style of Spotify Wrapped, covering actions, donations and impact, including carbon absorbed (64.8 kg CO₂e per tree over 8 years), released together with the annual recognition program.

**Impact framework:** *input* (what was donated, and from which point source) → *output* (units funded: trees or points) → *outcome* (carbon absorbed, and the number and type of beneficiaries).

### Customer journey

Each of the five stages removes one barrier found in the diagnosis and the survey.

```mermaid
flowchart LR
    S1["<b>1. Discover</b><br/>sees Action Points and a<br/>donation prompt while<br/>checking quota<br/><br/><i>✖ removes: feature<br/>hard to find</i>"]
    S2["<b>2. Collect</b><br/>earns points from<br/>leftover quota, eSIM<br/>or e-waste<br/><br/><i>✖ removes: points<br/>only from spending</i>"]
    S3["<b>3. Donate</b><br/>gives alone or<br/>with a group<br/><br/><br/><i>✖ removes: donating<br/>feels too expensive</i>"]
    S4["<b>4. See impact</b><br/>views it on<br/>My Action Trail<br/><br/><br/><i>✖ removes: impact<br/>invisible</i>"]
    S5["<b>5. Repeat & invite</b><br/>shares the annual<br/>recap, receives<br/>recognition<br/><br/><i>✖ removes: one-off<br/>participation</i>"]
    S1 --> S2 --> S3 --> S4 --> S5
    S5 -. "invites friends" .-> S1
    classDef stage fill:#dcebfb,stroke:#2a78d6,color:#0b0b0b,stroke-width:2px
    class S1,S2,S3,S4,S5 stage
```

### System architecture

The program adds a thin control layer on top of what Telkomsel already runs. Only the highlighted components are new.

```mermaid
flowchart TB
    subgraph CH["Channels (existing)"]
        direction LR
        c1["MyTelkomsel app"] ~~~ c2["Telkomsel website<br/>(eSIM migration)"] ~~~ c3["GraPARI stores"]
    end
    subgraph SV["Jaga KolaborAksi services (NEW)"]
        direction LR
        s1["Action Points wallet"] ~~~ s2["Conversion & limit<br/>rules engine"] ~~~ s3["Consent logger"] ~~~ s4["Group Donation"] ~~~ s5["My Action Trail<br/>& Recap"]
    end
    subgraph SY["Telkomsel systems (existing)"]
        direction LR
        y1["Billing<br/>(leftover quota)"] ~~~ y2["Telkomsel Points"] ~~~ y3["eSIM provisioning"] ~~~ y4["GraPARI store system"]
    end
    subgraph DT["Data & reporting (NEW)"]
        direction LR
        d1["Per-customer<br/>impact ledger"] ~~~ d2["Impact conversion<br/>factors"] ~~~ d3["Komdigi compliance<br/>report"] ~~~ d4["Sustainability<br/>Report data"]
    end
    subgraph PT["Partners (existing)"]
        direction LR
        p1["Jejakin<br/>(tree MRV)"] ~~~ p2["Social program<br/>distributor"] ~~~ p3["Licensed e-waste<br/>processor"]
    end
    CH --> SV --> SY --> DT --> PT
    style CH fill:#f6f6f4,stroke:#c9c8c2,color:#0b0b0b
    style SV fill:#fff4ee,stroke:#eb6834,color:#0b0b0b
    style SY fill:#f6f6f4,stroke:#c9c8c2,color:#0b0b0b
    style DT fill:#fff4ee,stroke:#eb6834,color:#0b0b0b
    style PT fill:#f6f6f4,stroke:#c9c8c2,color:#0b0b0b
    classDef new fill:#fde4d8,stroke:#eb6834,color:#0b0b0b,stroke-width:2px
    classDef old fill:#ffffff,stroke:#8a8984,color:#0b0b0b
    class s1,s2,s3,s4,s5,d1,d2,d3,d4 new
    class c1,c2,c3,y1,y2,y3,y4,p1,p2,p3 old
```

## Go-to-market

The **#JagaKolaborAksi** campaign follows the PESO model:

| Paid | Earned | Shared | Owned |
|---|---|---|---|
| collaboration with a public figure active in environmental and social causes | participants become promoters by sharing their annual recap | participants invite friends through Group Donation links | in-app prompts and ads in MyTelkomsel; e-waste explained by GraPARI staff |

The campaign returns an ROI of 37.52% with payback in 15.3 months. **Key insight:** Telkomsel does not need to buy attention. The leftover-quota moment happens every month and becomes the acquisition channel, and every shared recap becomes the next promotion channel.

**Annual recognition** (funded by sponsors) rewards the top 50 individuals (from an electric motorbike for first place down to 50 GB of data) and the top 10 groups (data per member, field activities and trees in the group's name). Every donor receives a digital badge and their annual recap.

## Implementation: pilot, roadmap and decision gates

**Feasibility.** *Technical:* new components are only control layers connected to existing billing, points and eSIM systems. *Operational:* quota conversion and eSIM migration run automatically with no store workload; e-waste depends on GraPARI staff and licensed processors. *Regulatory:* voluntary quota choice with a protective default, donations through licensed foundations, and personal data protected under Law 27/2022. *Financial:* the largest costs only start after the pilot proves results.

**Pilot.** 10 weeks (April–June 2027) in Jakarta, Surabaya and Makassar, covering a metropolitan city, the second-largest city and eastern Indonesia. 120,000 active users are randomized into treatment (75%) and control (25%), and e-waste drop-off is tested in 9 stores. The program continues if activation is at least 2%, donations rise significantly against the control group, and ARPU falls no more than 1%. If activation is below 1%, only Action Points is stopped, while quota protection continues for compliance.

```mermaid
flowchart LR
    P["🧪 10-week pilot<br/>120,000 users<br/>75% treatment · 25% control<br/>+ 9 stores for e-waste"] --> G{"Gate G2<br/>June 2027"}
    G -->|"activation ≥ 2%<br/>donations ↑ vs control<br/>ARPU down ≤ 1%"| GO["✅ Scale<br/>staged rollout 1% → 100%"]
    G -->|"activation < 1%<br/>or ARPU down > 1%"| STOP["⛔ Stop Action Points<br/>keep quota protection<br/>for compliance"]
    classDef p fill:#dcebfb,stroke:#2a78d6,color:#0b0b0b,stroke-width:2px
    classDef go fill:#d6f3e7,stroke:#1baf7a,color:#0b0b0b,stroke-width:2px
    classDef stop fill:#fde4d8,stroke:#e34948,color:#0b0b0b,stroke-width:2px
    class P p
    class GO go
    class STOP stop
```

**Roadmap.** Three horizons from October 2026 to December 2029: **prove**, **scale** and **embed**. The diamonds mark the six decision gates.

```mermaid
gantt
    title Jaga KolaborAksi roadmap, Oct 2026 – Dec 2029
    dateFormat YYYY-MM-DD
    axisFormat %b %Y
    todayMarker off
    section Prove
    Legal, partner contracts, MVP        :a1, 2026-10-01, 2027-02-28
    Train 9 pilot stores                 :a2, 2027-03-01, 2027-03-31
    Three-city pilot with control group  :active, a3, 2027-04-01, 2027-06-30
    section Scale
    App rollout 1% → 100%                :b1, 2027-07-01, 2027-10-31
    Store training, periods II–III       :b2, 2027-07-01, 2028-01-31
    Events (festival, E-Waste Day)       :b3, 2027-09-01, 2027-10-31
    Main sponsor and co-funding          :b4, 2027-07-01, 2028-06-30
    First-year target, 152,550 donors    :active, b5, 2027-07-01, 2028-06-30
    section Embed
    Expand to 450 GraPARI stores         :c1, 2028-07-01, 2029-12-31
    Retention, monthly reminders, recap  :c2, 2028-07-01, 2029-12-31
    section Decision gates
    G1                                   :milestone, 2027-02-28, 0d
    G2                                   :milestone, 2027-06-30, 0d
    G3                                   :milestone, 2027-09-30, 0d
    G4                                   :milestone, 2027-12-31, 0d
    G5                                   :milestone, 2028-06-30, 0d
    G6                                   :milestone, 2029-12-31, 0d
```

**Six decision gates**, where management decides to continue, fix or stop:

| Gate | Date | Continue if | Otherwise |
|---|---|---|---|
| G1 | Feb 2027 | legal status of donations set; data protection assessment done; Jejakin and licensed e-waste contracts signed; MVP passes testing | cancel if permits or contracts are not secured within 6 months |
| G2 | Jun 2027 | activation ≥ 2%; donations significantly above control; ARPU down ≤ 1%; pilot stores ready | activation < 1% or ARPU down > 1%: stop Action Points, keep quota protection |
| G3 | Sep 2027 | 25% rollout stable; ≥ 95% of period II store staff certified; main sponsor signed | repeated app issues: back to 5% rollout |
| G4 | Dec 2027 | ≥ 61,000 active donors (40% of target); impact verified within 60 days | < 31,000 donors: back to 25% rollout |
| G5 | Jun 2028 | 152,550 active donors and 389,000 Action Points users in year one; sponsor contribution on plan | < 122,000 donors (80% of target): back to limited scale |
| G6 | Dec 2029 | ≥ 20% of donors retained for 12 months; cost per donor falling | retention < 10%: becomes a seasonal program |

**Training and change management.** Before the pilot, staff in the 9 pilot stores take a four-week course on Action Points, e-waste procedures, data privacy and escalation, ending in a post-test and a practical exam. A store only goes live once at least 95% of its staff pass. Each role has a measurable standard: frontliners score at least 80/100 and pass the practical, supervisors keep SOP compliance above 95%, logistics staff keep records at least 95% accurate, and call-center agents pass an FAQ quiz before the pilot. Seminars, live MVP demos and case-based simulations (repeat device drop-offs, damaged batteries, missing points) prepare internal teams, partners and sponsors.

**Long-term capability.** The impact ledger and conversion rules engine can be reused by other Telkom Group products such as by.U and IndiHome without a new platform investment.

## Financials

A four-year projection at a 10% discount rate. Revenue counts only **incremental** behavior from participants: each active donor buys one extra Rp50,000 package a year. Further benefits come from eSIM card-printing savings, leftover-quota efficiency, and sponsors covering 50% of tree costs.

| Metric | Value |
|---|---|
| Initial investment | **Rp1.21 billion** |
| NPV | **Rp2.80 billion** |
| IRR | **62.2%** |
| Cumulative 4-year ROI | 351% |
| Payback period | 24.6 months |
| Break-even | 75% of the participant target (~115,000 donors in year one) |

**Sensitivity**

| Scenario | Year-one donors | NPV | Payback |
|---|---|---|---|
| Conservative (−20%) | 122,040 | Rp0.55 billion | 37.3 months |
| **Base** | **152,550** | **Rp2.80 billion** | **24.6 months** |
| Optimistic (+20%) | 183,060 | Rp5.04 billion | 18.0 months |

![Financial sensitivity](docs/charts/9_financial_sensitivity.png)

**Customer targets**

| | Year 1 | Year 2 | Year 3 | Year 4 |
|---|---|---|---|---|
| New eSIM users | 470,030 | 621,614 | 822,085 | 1,087,207 |
| Tree donors | 63,450 | 85,658 | 115,638 | 156,111 |
| Social-program donors | 89,100 | 120,285 | 162,385 | 219,219 |
| **Total donors** | **152,550** | **205,943** | **278,022** | **375,330** |
| Trees planted | 17,187 | 23,202 | 31,323 | 42,286 |

Donors grow 35% a year. Over the first three years the program plants 71,712 trees.

![Donor projection](docs/charts/10_donor_projection.png)

**Cost structure**

| Capital expenditure | |
|---|---|
| Feature development (MVP) | Rp600.0M |
| API | Rp270.0M |
| UI/UX design | Rp115.2M |
| DevOps and QA testing | Rp115.7M |
| Cybersecurity and audit | Rp108.0M |
| **Total** | **Rp1,208.9M** |

| Operating expenditure | Year 1 | Year 4 |
|---|---|---|
| Quota provisioning | Rp4,957.9M | Rp12,198.2M |
| Marketing | Rp915.3M | Rp2,252.0M |
| eSIM fulfillment | Rp940.1M | Rp530.2M |
| Tree fulfillment | Rp859.4M | Rp2,114.3M |
| Servers | Rp583.2M | Rp1,281.3M |
| Store training | Rp183.2M | Rp183.2M |
| Maintenance | Rp174.0M | Rp174.0M |
| Leaderboard rewards | Rp100.0M | Rp100.0M |
| Other (scheduler, e-waste and expired-quota fulfillment) | Rp67.6M | Rp161.3M |
| **Total** | **Rp8,780.6M** | **Rp18,994.6M** |

![Year-one operating costs](docs/charts/11_opex_year1.png)

Quota provisioning is by far the largest line, at about 56% of year-one operating costs.

**We were explicit about the risk.** Total benefits are only about 8% above total costs over four years, so the case depends on participation. The decision gate halts expansion below 80% of target, just above break-even, so financial risk is controlled by the same mechanism as implementation risk. The projection does not yet include extending the ledger to other Telkom Group products.

## Compliance and risk

| Area and legal basis | How the program complies | Gate |
|---|---|---|
| Leftover quota (Constitutional Court ruling 273/PUU-XXIII/2025; SE Menkomdigi No. 4/2026) | voluntary choice with a protective default; every choice logged as consent; monthly report | G1, monthly |
| Fundraising (Law 9/1961; Minister of Social Affairs Reg. 8/2021) | fundraising permits are only granted to legal foundations, so donations flow through licensed partner foundations, with distribution reports within 30 days | G1 |
| Personal data (Law 27/2022) | data protection impact assessment for the feature and pilot; consent forms in store; data-wipe reminder for used devices | G1 |
| E-waste (Gov. Reg. 27/2020, 22/2021; Ministerial Reg. 6/2021) | household e-waste is hazardous specific waste: labelled storage in stores, hand-over only to licensed processors with signed handover records | G1 |
| Carbon claims (Presidential Reg. 98/2021) | reported as program impact through Jejakin's MRV, never sold as carbon credits | G4 |
| Consumer protection (Law 8/1999) | clear terms: 1 point = Rp1 donation, no expiry, not cashable, group mission rules, and what happens to balances if the program ends | G1 |

## How the proposal evolved

The executive summary (preliminary round) and the semifinal proposal show how the case was refined after feedback and more research:

| | Executive summary | Semifinal proposal |
|---|---|---|
| Survey | 120 respondents | our own questionnaire to Telkomsel customers: 202 responses → 161 valid, with a documented method and margin of error |
| Framing | SCQA | SCQA, plus an MECE issue tree, fishbone, readiness matrix, TOWS, alternative scoring and VRIO |
| Social program | Jaga Cita (education for students in remote areas) | Sambungkan Senyuman (Telkomsel's existing social program) |
| Quota conversion | 500 Action Points per GB | 1,000 Action Points per GB, with a protective default for both package types |
| Targets | 1 million participants, ~68,000 trees and Rp2.2 billion for students over 3 years | 278,022 active donors and 71,712 trees, on a bottom-up customer model |
| Financial case | sponsors cover half the cost; annual break-even in year 3 | full NPV, IRR, payback, sensitivity and break-even analysis |
| Rollout | three horizons over 36 months | a controlled pilot with a control group and six measurable decision gates |

## The prototype

A working MVP, so judges could try the proposal rather than imagine it.

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Zustand, designed to match the Figma screens.
- **Backend:** Supabase. All business rules live in Postgres functions: splitting a donation between Action Points and Telkomsel Points, group missions, the race for a team's last slot, deadline settlement with pro-rata refunds, and an audit log.
- **Tests:** 66 automated tests. The backend suite runs every migration in an in-process Postgres (PGlite) and checks each functional requirement and edge case from the product spec.
- **Demo:** four scenarios (environmental or social program × individual or team) with a guided tour for judges. Demo controls that change data are locked away from the public key.

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and publishable key
npm run dev
npm test
```

Backend setup and demo accounts are described in [`supabase/README.md`](supabase/README.md).

## What this project shows

- **Root causes before solutions.** Low participation was not a lack of willingness to give, but how customers were asked to give.
- **Evidence over assumption.** Every root cause was tested against primary research before a solution was chosen.
- **Options weighed, not assumed.** Eight alternatives were scored, and the rejected ones are documented with reasons.
- **Regulation as a design input.** The compliance obligation became the consent record, so the feature and the audit trail are the same thing.
- **Small decisions for management.** A controlled pilot, a control group and explicit kill criteria mean only phase one has to be approved.
- **Honest numbers.** The thin margin, the break-even point and a conservative scenario are published alongside the NPV.
- **From slide to software.** The recommendation ships with a tested, clickable product.

## Team

Team **TIBA TIBA**: Diva Nagita (team leader) · Meisya Andin Batavia · Aifa Maladina Ulya · Naila Feisya · Amalia Dzikrunnisa Mahpud
