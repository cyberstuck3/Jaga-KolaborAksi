"""Charts for the README.

Every number here is an aggregate taken from our survey workbook (161 valid
responses from Telkomsel customers, 10–25 October 2026) or from the semifinal
proposal. No respondent-level data is stored in this repository.

    python docs/charts/make_charts.py
"""

import os
import textwrap

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.dirname(os.path.abspath(__file__))

SURFACE = "#fcfcfb"
TEXT = "#0b0b0b"
TEXT_2 = "#52514e"
GRID = "#e4e3df"
BLUE = "#2a78d6"     # categorical slot 1: the series
ORANGE = "#eb6834"   # categorical slot 2: the finding we want the eye on

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 11,
    "text.color": TEXT,
    "axes.labelcolor": TEXT_2,
    "xtick.color": TEXT_2,
    "ytick.color": TEXT,
    "axes.edgecolor": GRID,
    "figure.facecolor": SURFACE,
    "axes.facecolor": SURFACE,
    "savefig.facecolor": SURFACE,
})

SOURCE = "Source: TIBA TIBA survey of Telkomsel customers, 10–25 Oct 2026"


def finish(fig, ax, title, subtitle, note, name):
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.tick_params(axis="y", length=0)
    h = fig.get_figheight()
    fig.text(0.02, 1 - 0.15 / h, title, fontsize=14, fontweight="bold", va="top")
    fig.text(0.02, 1 - 0.55 / h, subtitle, fontsize=10.5, color=TEXT_2, va="top")
    fig.text(0.02, 0.02, note, fontsize=8.5, color=TEXT_2, va="bottom")
    fig.savefig(os.path.join(OUT, name), dpi=160)
    plt.close(fig)


def hbar(name, title, subtitle, labels, values, highlight=(), note=SOURCE, xmax=100, fmt="{:.1f}%"):
    """Ranked horizontal bars, one hue, with the key bars in the accent color."""
    n = len(labels)
    fig, ax = plt.subplots(figsize=(8.6, 1.15 + 0.56 * n + 1.1))
    fig.subplots_adjust(left=0.42, right=0.93, top=1 - 1.05 / (2.25 + 0.56 * n), bottom=0.9 / (2.25 + 0.56 * n))
    ys = range(n)[::-1]
    colors = [ORANGE if i in highlight else BLUE for i in range(n)]
    ax.barh(list(ys), values, height=0.62, color=colors, edgecolor=SURFACE, linewidth=2)
    for y, v in zip(ys, values):
        ax.text(v + xmax * 0.012, y, fmt.format(v), va="center", fontsize=10, color=TEXT)
    ax.set_yticks(list(ys), [textwrap.fill(l, 32) if "\n" not in l else l for l in labels])
    ax.set_xlim(0, xmax)
    ax.xaxis.set_visible(False)
    finish(fig, ax, title, subtitle, note, name)


# 1. Respondent profile (n = 161) ------------------------------------------
fig, axes = plt.subplots(1, 2, figsize=(10, 4.2))
fig.subplots_adjust(left=0.07, right=0.98, top=0.74, bottom=0.22, wspace=0.35)
age = [("<18", 3), ("18–24", 113), ("25–34", 18), ("35–44", 7), ("45+", 20)]
spend = [("<50k", 31), ("50–100k", 93), ("100–300k", 33), ("300k–1M", 2), (">1M", 1)]
for ax, data, label, hi in ((axes[0], age, "Age (years)", 1), (axes[1], spend, "Monthly spend on credit and data (Rp)", None)):
    xs = range(len(data))
    vals = [100 * v / 161 for _, v in data]
    cols = [ORANGE if (hi is not None and i == hi) or (hi is None and i <= 1) else BLUE for i in xs]
    ax.bar(list(xs), vals, width=0.62, color=cols, edgecolor=SURFACE, linewidth=2)
    for x, v in zip(xs, vals):
        ax.text(x, v + 1.5, f"{v:.1f}%", ha="center", fontsize=9.5)
    ax.set_xticks(list(xs), [d[0] for d in data])
    ax.set_xlabel(label)
    ax.set_ylim(0, 85)
    ax.yaxis.set_visible(False)
    ax.spines[["top", "right", "left"]].set_visible(False)
fig.text(0.02, 0.97, "Who answered: 161 valid Telkomsel customers", fontsize=14, fontweight="bold", va="top")
fig.text(0.02, 0.89, "70.2% are aged 18–24, and 77.0% spend at most Rp100,000 a month on credit and data",
         fontsize=10.5, color=TEXT_2, va="top")
fig.text(0.02, 0.02, SOURCE + " · n = 161 (one ambiguous spend answer excluded)",
         fontsize=8.5, color=TEXT_2)
fig.savefig(os.path.join(OUT, "1_respondent_profile.png"), dpi=160)
plt.close(fig)

# 2. Willingness vs participation ------------------------------------------
hbar("2_interest_vs_participation.png",
     "Willing to give, but not giving",
     "Customers want to contribute through the apps they already use; almost none use the donation feature",
     ["Interested in contributing\nthrough a daily app",
      "Have used the MyTelkomsel\ndonation feature"],
     [57.8, 4.3], highlight=(1,),
     note=SOURCE + " · n = 161 · interest = agree or strongly agree")

# 3. Features used -----------------------------------------------------------
hbar("3_features_used.png",
     "Donation is one of the least-used features in MyTelkomsel",
     "Most-used MyTelkomsel features (respondents could pick up to three)",
     ["Buy data or credit", "Check remaining quota", "Merchant promos and vouchers",
      "Donation (Jaga Bumi, Jaga Cita)", "Transfer quota", "Games and entertainment"],
     [91.9, 75.8, 9.9, 4.3, 3.7, 3.1], highlight=(3,),
     note=SOURCE + " · n = 161")

# 4. What points are spent on -----------------------------------------------
hbar("4_points_redeemed_for.png",
     "When customers do redeem points, they rarely donate them",
     "What respondents who redeem Telkomsel Points usually spend them on",
     ["Data package discounts", "Food and drink vouchers", "Games and entertainment",
      "E-commerce vouchers", "Donation"],
     [54.8, 19.4, 9.7, 8.1, 8.1], highlight=(4,),
     note=SOURCE + " · n = 62 respondents who redeem points")

# 5. Idle points --------------------------------------------------------------
hbar("5_idle_points.png",
     "87% of customers sit on idle loyalty points",
     "Points are an unused asset, the raw material for Action Points",
     ["Idle points (either or both)", "Agree their points often expire unused",
      "Forget or rarely use their points", "Both at once"],
     [87.0, 68.3, 61.5, 42.9], highlight=(0,),
     note=SOURCE + " · n = 161")

# 6. Barriers -------------------------------------------------------------------
hbar("6_barriers.png",
     "The biggest barrier is not knowing the feature exists",
     "Main reasons for not donating through MyTelkomsel (pick up to two)",
     ["Didn't know the donation feature exists", "Prefer another donation platform",
      "Impact is unclear or invisible", "Not enough points / requirement too high",
      "Not sure the donation arrives"],
     [69.6, 19.3, 16.8, 12.4, 11.2], highlight=(0,),
     note=SOURCE + " · n = 161")

# 7. Triggers -------------------------------------------------------------------
hbar("7_triggers.png",
     "What would make customers join: our three core features",
     "Which features would most likely make you take part? (pick up to two)",
     ["Donate small amounts (from 50 points)", "Transparent report of my impact",
      "Use leftover quota that would expire", "Extra incentives (badges, bonus points)",
      "Pool with friends or family", "Earn points from green actions (e.g. eSIM)"],
     [57.1, 39.1, 34.2, 12.4, 6.2, 3.7], highlight=(0, 1, 2),
     note=SOURCE + " · n = 161")

# 8. Attitudes ------------------------------------------------------------------
hbar("8_attitudes.png",
     "Attitudes behind the design",
     "Share who agree or strongly agree with each statement",
     ["I want to know the concrete impact of my donation", "My loyalty points often expire unused",
      "I'm interested in contributing through a daily app",
      "I'd accept a little effort (e-waste, eSIM) if it helps",
      "I'm more motivated to donate together with friends"],
     [68.9, 68.3, 57.8, 47.2, 46.6], highlight=(0,),
     note=SOURCE + " · n = 161 · 5-point Likert scale")

# 9. Financial sensitivity --------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.6, 4.2))
fig.subplots_adjust(left=0.08, right=0.97, top=0.74, bottom=0.2)
scen = ["Conservative\n(−20% donors)", "Base case", "Optimistic\n(+20% donors)"]
npv = [0.55, 2.80, 5.04]
payback = [37.3, 24.6, 18.0]
ax.bar(range(3), npv, width=0.55, color=[BLUE, ORANGE, BLUE], edgecolor=SURFACE, linewidth=2)
for x, v, p in zip(range(3), npv, payback):
    ax.text(x, v + 0.12, f"Rp{v:.2f}B NPV\npayback {p} months", ha="center", fontsize=10)
ax.set_xticks(range(3), scen)
ax.set_ylim(0, 6.4)
ax.yaxis.set_visible(False)
finish(fig, ax, "The case stays positive in the conservative scenario",
       "4-year NPV at a 10% discount rate, by year-one donor scenario (base: 152,550 donors)",
       "Source: TIBA TIBA semifinal proposal · initial investment Rp1.21 billion · break-even at 75% of the donor target",
       "9_financial_sensitivity.png")

# 10. Donor projection ------------------------------------------------------------
fig, ax = plt.subplots(figsize=(8.6, 4.4))
fig.subplots_adjust(left=0.08, right=0.97, top=0.74, bottom=0.17)
years = ["Year 1", "Year 2", "Year 3", "Year 4"]
trees = [63450, 85658, 115638, 156111]
social = [89100, 120285, 162385, 219219]
ax.bar(range(4), trees, width=0.55, color=BLUE, edgecolor=SURFACE, linewidth=2, label="Tree (Jaga Bumi) donors")
ax.bar(range(4), social, width=0.55, bottom=trees, color=ORANGE, edgecolor=SURFACE, linewidth=2,
       label="Social program (Sambungkan Senyuman) donors")
totals = [152550, 205943, 278022, 375330]   # as published in the proposal
for x, t, s, tot in zip(range(4), trees, social, totals):
    ax.text(x, t + s + 6000, f"{tot:,}", ha="center", fontsize=10, fontweight="bold")
ax.set_xticks(range(4), years)
ax.set_ylim(0, 430000)
ax.yaxis.set_visible(False)
ax.legend(frameon=False, loc="upper left", fontsize=9.5)
finish(fig, ax, "Active donors grow 35% a year",
       "Projected active donors by program; trees planted reach 71,712 over the first three years",
       "Source: TIBA TIBA semifinal proposal · year 1 = July 2027 – June 2028",
       "10_donor_projection.png")

# 11. Year-one operating costs ---------------------------------------------------
hbar("11_opex_year1.png",
     "Where year-one operating money goes",
     "Year-one operating expenditure, Rp million (total Rp8,780.6M)",
     ["Quota provisioning", "eSIM fulfillment", "Marketing", "Tree fulfillment", "Servers",
      "Store (GraPARI) training", "Maintenance", "Leaderboard rewards", "Other"],
     [4957.9, 940.1, 915.3, 859.4, 583.2, 183.2, 174.0, 100.0, 67.6], highlight=(0,),
     note="Source: TIBA TIBA semifinal proposal · Other = scheduler, e-waste and expired-quota fulfillment",
     xmax=5800, fmt="{:,.1f}")

print("charts written to", OUT)
