"""Diagrams for the README that Mermaid cannot draw well: the fishbone and the
solution-prioritization matrix. Content follows the semifinal proposal.

    python docs/charts/make_diagrams.py
"""

import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

OUT = os.path.dirname(os.path.abspath(__file__))

SURFACE = "#fcfcfb"
TEXT = "#0b0b0b"
TEXT_2 = "#52514e"
BONE = "#8a8984"
BLUE = "#2a78d6"
ORANGE = "#eb6834"
# Category accents (reference categorical order); text never takes these colors.
CATS = ["#2a78d6", "#eb6834", "#1baf7a", "#e87ba4"]

plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": TEXT,
                     "figure.facecolor": SURFACE, "savefig.facecolor": SURFACE})


def pill(ax, x, y, text, edge, w=2.6, h=0.5, size=11, bold=True, fill=SURFACE):
    ax.add_patch(FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle="round,pad=0.02,rounding_size=0.22",
                                facecolor=fill, edgecolor=edge, linewidth=2.2, zorder=3))
    ax.text(x, y, text, ha="center", va="center", fontsize=size,
            fontweight="bold" if bold else "normal", zorder=4)


# 1. Fishbone ------------------------------------------------------------------
def fishbone():
    fig, ax = plt.subplots(figsize=(13, 6.6))
    ax.set_xlim(0, 16)
    ax.set_ylim(-0.7, 8.2)
    ax.axis("off")

    spine_y = 4.0
    ax.annotate("", xy=(12.35, spine_y), xytext=(0.5, spine_y),
                arrowprops=dict(arrowstyle="-|>", color=BONE, lw=3, mutation_scale=22))
    # Head: the problem statement
    ax.add_patch(FancyBboxPatch((12.45, spine_y - 1.0), 3.3, 2.0, boxstyle="round,pad=0.05,rounding_size=0.3",
                                facecolor="#f1f0ec", edgecolor=TEXT_2, linewidth=1.5))
    ax.text(14.1, spine_y, "PROBLEM\nCustomer ESG\ncontribution through\nMyTelkomsel is low,\nand its impact is\nhard to verify",
            ha="center", va="center", fontsize=10.5, fontweight="bold", linespacing=1.35)

    cats = [
        # (label, bone base x on spine, top?, causes)
        ("Customer", 3.6, True, ["Points are rarely redeemed", "The app is used only to\nbuy packages"]),
        ("Points mechanism", 9.1, True, ["Points come only from spending", "Points expire before reaching\na donation",
                                          "Donations share a balance\nwith vouchers"]),
        ("Platform", 3.6, False, ["The donation feature is\nhard to find", "No personal donation history"]),
        ("Impact measurement", 9.1, False, ["Carbon factors are\ninconsistent", "Social results reported\nwithout units"]),
    ]
    for (label, bx, top, causes), col in zip(cats, CATS):
        sign = 1 if top else -1
        tip_x, tip_y = bx - 2.1, spine_y + sign * 3.0
        ax.plot([tip_x, bx], [tip_y, spine_y], color=BONE, lw=2.2, zorder=1)
        pill(ax, tip_x, tip_y + sign * 0.42, label, col, w=3.3)
        n = len(causes)
        for k, cause in enumerate(causes):
            t = (k + 1) / (n + 1)
            cx = tip_x + (bx - tip_x) * t
            cy = tip_y + (spine_y - tip_y) * t
            ax.plot([cx - 0.85, cx], [cy, cy], color=BONE, lw=1.4, zorder=1)
            ax.plot(cx, cy, "o", ms=6, color=col, zorder=2)
            ax.text(cx - 0.95, cy, cause, ha="right", va="center", fontsize=9.6, color=TEXT, linespacing=1.15)

    ax.text(0.2, 8.05, "Fishbone: why customers contribute so little, and why impact is hard to verify",
            fontsize=14, fontweight="bold", va="top")
    ax.text(0.2, -0.55,
            "Root cause 1: contribution can only come from points earned by spending.    "
            "Root cause 2: the impact of donations is not recorded or measured per customer.",
            fontsize=10, color=TEXT_2)
    fig.savefig(os.path.join(OUT, "fishbone.png"), dpi=160, bbox_inches="tight", pad_inches=0.2)
    plt.close(fig)


# 2. Solution prioritization matrix ---------------------------------------------
def prioritization():
    alts = [  # label, benefit, ease, decision
        ("E. Donation-only balance\nfrom non-spending actions", 4, 4, "core"),
        ("F. Per-customer\nimpact records", 4, 3, "support"),
        ("G. Donation prompt in\nthe quota flow", 3, 4, "support"),
        ("H. Pooled group donation", 3, 3, "support"),
        ("D. Awareness campaign", 2, 4, "tactic"),
        ("A. Rollover on every package", 2, 3, "reject"),
        ("C. External donation platform", 2, 3, "reject"),
        ("B. Subsidized donation prices", 2, 2, "reject"),
    ]
    style = {"core": (ORANGE, 340, "Core solution"), "support": (BLUE, 200, "Supporting feature"),
             "tactic": ("#ffffff", 200, "Marketing tactic"), "reject": ("#c9c8c2", 170, "Rejected")}
    offsets = {  # label placement (dx, dy, ha, va) in data units, chosen so no label crosses a marker
        "E": (0.12, 0.0, "left", "center"), "F": (0.12, 0.0, "left", "center"),
        "G": (0.0, 0.17, "center", "bottom"), "H": (0.0, -0.17, "center", "top"),
        "D": (0.0, 0.17, "center", "bottom"), "A": (0.0, 0.2, "center", "bottom"),
        "C": (0.0, -0.2, "center", "top"), "B": (0.0, -0.17, "center", "top"),
    }
    fig, ax = plt.subplots(figsize=(9.6, 7.2))
    fig.subplots_adjust(left=0.1, right=0.97, top=0.84, bottom=0.17)
    ax.set_facecolor(SURFACE)
    ax.axvspan(3.0, 5.4, ymin=(3.0 - 1.3) / 3.4, ymax=1, color="#fdeee6", zorder=0)
    ax.text(5.32, 4.62, "Do first", ha="right", va="top", fontsize=10, color=TEXT_2, fontweight="bold")
    ax.axhline(3.0, color="#e4e3df", lw=1)
    ax.axvline(3.0, color="#e4e3df", lw=1)
    seen = set()
    for label, b, e, d in alts:
        col, size, name = style[d]
        key = label[0]
        dy = {"A": 0.07, "C": -0.07}.get(key, 0)
        ax.scatter(b, e + dy, s=size, color=col, edgecolor=TEXT_2 if col in ("#ffffff",) else SURFACE,
                   linewidth=1.6 if col == "#ffffff" else 2, zorder=3, label=None if name in seen else name)
        seen.add(name)
        ox, oy, ha, va = offsets[key]
        ax.text(b + ox, e + dy + oy, label, ha=ha, va=va, fontsize=9.6, zorder=4)
    ax.set_xlim(1.3, 5.4)
    ax.set_ylim(1.3, 4.7)
    ax.set_xticks([2, 3, 4], ["2\nlow", "3", "4\nhigh"])
    ax.set_yticks([2, 3, 4], ["2 low", "3", "4 high"])
    ax.set_xlabel("Benefit: addresses root cause 1, root cause 2 and the regulatory gap", color=TEXT_2)
    ax.set_ylabel("Ease: cost, time to implement, fit with existing assets", color=TEXT_2)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.spines[["left", "bottom"]].set_color("#e4e3df")
    ax.tick_params(colors=TEXT_2, length=0)
    ax.legend(loc="lower center", bbox_to_anchor=(0.5, -0.27), ncol=4, frameon=False, fontsize=9.5,
              handletextpad=0.3, columnspacing=1.2)
    fig.text(0.02, 0.97, "Eight options, scored on benefit and ease", fontsize=14, fontweight="bold", va="top")
    fig.text(0.02, 0.92, "Only one option reaches top marks on both axes: a donation-only balance funded by non-spending actions",
             fontsize=10.5, color=TEXT_2, va="top")
    fig.savefig(os.path.join(OUT, "prioritization_matrix.png"), dpi=160)
    plt.close(fig)


fishbone()
prioritization()
print("diagrams written to", OUT)
