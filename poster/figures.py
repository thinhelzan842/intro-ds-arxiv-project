"""
Generate high-DPI publication-grade scientific figures for Group 10's A2/A0 Portrait Poster.
Every number comes directly from the final 28 Nov 2026 run logs (README.md, report data/*.json).
"""

from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

OUT_DIR = Path(__file__).resolve().parent / "figures"
OUT_DIR.mkdir(parents=True, exist_ok=True)

NAVY = "#0F2942"
BLUE = "#1D5B9B"
LIGHT_BLUE = "#3B82F6"
TEAL = "#0D9488"
AMBER = "#D97706"
PURPLE = "#6D28D9"
CORAL = "#DC2626"
SLATE = "#64748B"

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Segoe UI", "Arial", "DejaVu Sans"],
    "axes.edgecolor": "#CBD5E1",
    "axes.linewidth": 0.9,
    "axes.labelcolor": "#1E293B",
    "xtick.color": "#334155",
    "ytick.color": "#1E293B",
    "text.color": "#0F172A",
    "figure.facecolor": "white",
    "axes.facecolor": "white",
})


def style_ax(ax, grid_axis="x"):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    if grid_axis:
        ax.grid(axis=grid_axis, linestyle="--", alpha=0.45, color="#CBD5E1", zorder=0)
    ax.set_axisbelow(True)


def fig1_m2_dedup_and_bib():
    """M2: (Left) Bib Source across 25,767 TeX versions; (Right) Cross-version Dedup Compression."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.4, 3.35), gridspec_kw={"width_ratios": [1.05, 1.15]})
    fig.patch.set_facecolor("white")

    labels = [
        ".bib Files\n(18,577)",
        "\\bibitem Blocks\n(4,463)",
        "missing_bbl\n(2,231)",
        "No Bib\n(496)",
    ]
    counts = [18577, 4463, 2231, 496]
    pcts = [c / 25767 * 100 for c in counts]
    colors = [BLUE, TEAL, CORAL, SLATE]

    y = np.arange(len(labels))[::-1]
    bars = ax1.barh(y, pcts, height=0.56, color=colors, edgecolor="none", zorder=3)
    style_ax(ax1, "x")
    ax1.set_yticks(y)
    ax1.set_yticklabels(labels, fontsize=9.2, fontweight="bold")
    ax1.set_xlim(0, 88)
    ax1.set_xlabel("Share of 25,767 TeX Versions (%)", fontsize=9.2, fontweight="bold")
    ax1.set_title("A. Bibliography Sources (Parser 13.9)", fontsize=10.5, fontweight="bold", color=NAVY, loc="left", pad=9)

    for bar, p in zip(bars, pcts):
        ax1.text(bar.get_width() + 1.5, bar.get_y() + bar.get_height() / 2, f"{p:.1f}%",
                 va="center", ha="left", fontsize=9.2, fontweight="bold")

    stages = [
        "M1 Source Size\n(6.48 → 0.24 MB)",
        "M2 BibTeX Dedup\n(1.02M → 766.4K)",
        "M2 AST Elements\n(12.8M → 10.0M)",
    ]
    retained = [3.74, 74.86, 78.00]
    removed = [100 - r for r in retained]
    y2 = np.arange(len(stages))[::-1]

    ax2.barh(y2, retained, height=0.50, color=TEAL, label="Kept / Unified", zorder=3)
    ax2.barh(y2, removed, left=retained, height=0.50, color="#E2E8F0", edgecolor="#94A3B8", hatch="///", label="Pruned / Deduped", zorder=3)
    style_ax(ax2, "x")
    ax2.set_yticks(y2)
    ax2.set_yticklabels(stages, fontsize=9.1, fontweight="bold")
    ax2.set_xlim(0, 105)
    ax2.set_ylim(-0.55, 2.88)
    ax2.set_xlabel("Corpus Proportion (%)", fontsize=9.2, fontweight="bold")
    ax2.set_title("B. Storage Pruning & Cross-Version Dedup", fontsize=10.5, fontweight="bold", color=NAVY, loc="left", pad=9)

    reduction_tags = ["-96.3%", "-25.1%", "-22.0%"]
    for idx, (r, rem, tag) in enumerate(zip(retained, removed, reduction_tags)):
        yy = y2[idx]
        if r > 18:
            ax2.text(r / 2, yy, f"{r:.1f}%", va="center", ha="center", fontsize=8.9, fontweight="bold", color="white", zorder=4)
        ax2.text(r + rem / 2, yy, tag, va="center", ha="center", fontsize=8.9, fontweight="bold",
                 color=CORAL if idx == 0 else NAVY,
                 bbox=dict(boxstyle="round,pad=0.20", facecolor="white", edgecolor="#CBD5E1", linewidth=0.7), zorder=5)

    ax2.legend(loc="upper right", ncol=2, fontsize=8.2, frameon=True, facecolor="white", edgecolor="#CBD5E1")
    fig.tight_layout(pad=0.9, w_pad=1.9)
    out = OUT_DIR / "fig1_m2_dedup_bib.png"
    fig.savefig(out, dpi=320)
    plt.close(fig)
    return out


def fig2_m3_labeling():
    """M3: Auto-labeler rule cascade (all 158,622 entries) & Held-out Precision/Recall."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.6, 3.05), gridspec_kw={"width_ratios": [1.30, 1.00]})
    fig.patch.set_facecolor("white")

    rules = [
        "3. Exact Title (≥3 tok)",
        "1. Explicit arXiv ID",
        "2. Normalized DOI",
        "4. Fuzzy Title + Yr/Auth",
        "No Match (Nil Ref)",
    ]
    counts = [38073, 29846, 11549, 1233, 77921]
    total_e = sum(counts)
    shares = [c / total_e * 100 for c in counts]
    cols = [BLUE, TEAL, AMBER, PURPLE, "#94A3B8"]

    y = np.arange(len(rules))[::-1]
    bars = ax1.barh(y, counts, height=0.58, color=cols, zorder=3)
    style_ax(ax1, "x")
    ax1.set_yticks(y)
    ax1.set_yticklabels(rules, fontsize=8.8, fontweight="bold")
    ax1.set_xlim(0, 102000)
    ax1.set_xlabel("Auto-Labelled Entries Across 3,753 Pubs (158,622 Total · 80,701 Matched)", fontsize=8.9, fontweight="bold")
    ax1.set_title("A. Cascade Rule Distribution (18.8% Non-Manual Corpus)", fontsize=10.3, fontweight="bold", color=NAVY, loc="left", pad=8)

    for bar, c, s in zip(bars, counts, shares):
        ax1.text(bar.get_width() + 1400, bar.get_y() + bar.get_height() / 2, f"{c:,} ({s:.1f}%)",
                 va="center", ha="left", fontsize=8.5, fontweight="bold")

    metrics = ["Precision", "Recall", "F1-Score"]
    all_20 = [1.0000, 0.9952, 0.9976]
    heldout_8 = [1.0000, 0.9925, 0.9963]

    y_m = np.arange(len(metrics))[::-1]
    h = 0.33
    b_ho = ax2.barh(y_m + h / 2, heldout_8, height=h, color=TEAL, label="Held-Out 8 Test+Valid (Unseen)", zorder=3)
    b_all = ax2.barh(y_m - h / 2, all_20, height=h, color=LIGHT_BLUE, label="All 20 Manual (628 pairs)", zorder=3)

    style_ax(ax2, "x")
    ax2.set_yticks(y_m)
    ax2.set_yticklabels(metrics, fontsize=9.2, fontweight="bold")
    ax2.set_xlim(0.965, 1.016)
    ax2.set_ylim(-0.55, 3.48)
    ax2.set_xlabel("Agreement vs. Independent Manual Ground Truth", fontsize=8.9, fontweight="bold")
    ax2.set_title("B. Zero-False-Positive Verification", fontsize=10.3, fontweight="bold", color=NAVY, loc="left", pad=8)

    for bar, v in zip(b_ho, heldout_8):
        ax2.text(v + 0.0008, bar.get_y() + bar.get_height() / 2, f"{v:.4f}", va="center", ha="left", fontsize=8.5, fontweight="bold", color=TEAL)
    for bar, v in zip(b_all, all_20):
        ax2.text(v + 0.0008, bar.get_y() + bar.get_height() / 2, f"{v:.4f}", va="center", ha="left", fontsize=8.5, fontweight="bold", color=BLUE)

    ax2.legend(loc="upper left", fontsize=7.9, frameon=True, facecolor="white", edgecolor="#CBD5E1")
    fig.tight_layout(pad=0.9, w_pad=1.8)
    out = OUT_DIR / "fig2_m3_labeling.png"
    fig.savefig(out, dpi=320)
    plt.close(fig)
    return out


def fig3_m3_features():
    """M3 (VERY HIGH PRIORITY): All 16 non-row-constant Single-Feature AUCs + Pos vs Neg Separation."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11.6, 4.35), gridspec_kw={"width_ratios": [1.32, 0.96]})
    fig.patch.set_facecolor("white")

    feats = [
        ("f_raw_tfidf (fallback)", 0.998, PURPLE),
        ("f_col_rank (context)", 0.997, SLATE),
        ("f_title_jaccard (title)", 0.996, BLUE),
        ("f_title_tfidf_char (title)", 0.995, BLUE),
        ("f_title_ratio (title)", 0.994, BLUE),
        ("f_author_cover (author)", 0.990, TEAL),
        ("f_surname_jaccard (author)", 0.990, TEAL),
        ("f_first_surname_eq (author)", 0.980, TEAL),
        ("f_title_len_diff (title)", 0.980, BLUE),
        ("f_year_diff (year/venue)", 0.861, AMBER),
        ("f_n_authors_diff (author)", 0.856, TEAL),
        ("f_venue_sim (year/venue)", 0.784, AMBER),
        ("f_ctx_tfidf (M2 AST)", 0.760, "#EA580C"),
        ("f_arxiv_eq (identifier)", 0.685, "#0284C7"),
        ("f_doi_eq (identifier)", 0.614, "#0284C7"),
        ("f_pos_diff [DROPPED]", 0.514, CORAL),
    ]
    names = [f[0] for f in feats]
    vals = [f[1] for f in feats]
    cols = [f[2] for f in feats]

    y = np.arange(len(feats))[::-1]
    bars = ax1.barh(y, vals, height=0.68, color=cols, zorder=3)
    ax1.axvline(0.55, color=CORAL, linestyle="--", linewidth=1.4, zorder=4)
    ax1.text(0.558, 0.25, "Cutoff (AUC ≥ 0.55)", color=CORAL, fontsize=8.0, fontweight="bold", va="center",
             bbox=dict(boxstyle="round,pad=0.16", facecolor="#FEF2F2", edgecolor=CORAL, linewidth=0.7), zorder=5)

    style_ax(ax1, "x")
    ax1.set_yticks(y)
    ax1.set_yticklabels(names, fontsize=7.9, fontweight="bold")
    ax1.set_xlim(0.45, 1.065)
    ax1.set_ylim(-0.65, len(feats) - 0.25)
    ax1.set_xlabel("Oriented Single-Feature ROC-AUC on 4,821,691 Candidate Pairs", fontsize=8.9, fontweight="bold")
    ax1.set_title("A. All 16 Rankable Features by Single-Feature AUC (+6 Row-Constant)", fontsize=10.3, fontweight="bold", color=NAVY, loc="left", pad=8)

    for bar, v in zip(bars, vals):
        if v < 0.55:
            ax1.text(0.482, bar.get_y() + bar.get_height() / 2, f"{v:.3f}", va="center", ha="center",
                     fontsize=7.7, fontweight="bold", color="white", zorder=5)
        else:
            ax1.text(bar.get_width() + 0.006, bar.get_y() + bar.get_height() / 2, f"{v:.3f}", va="center", ha="left",
                     fontsize=7.8, fontweight="bold", color="#0F172A")

    sep_names = [
        "f_title_ratio\n(Title Fuzzy)",
        "f_arxiv_eq\n(Exact ID)",
        "f_ctx_tfidf\n(M2 Citing Sent.)",
        "Year Proximity\n(1 / (1 + |Δy|))",
    ]
    pos_vals = [0.991, 0.370, 0.158, 1.0 / (1.0 + 0.51)]
    neg_vals = [0.394, 0.000, 0.046, 1.0 / (1.0 + 6.60)]
    pos_raw_lbl = ["0.991", "37.0% (0 FP)", "0.158 (3.4×)", "Δ = 0.51y"]
    neg_raw_lbl = ["0.394", "0.0%", "0.046", "Δ = 6.60y"]

    y2 = np.arange(len(sep_names))[::-1]
    h = 0.34
    b_pos = ax2.barh(y2 + h / 2, pos_vals, height=h, color=TEAL, label="True Match (1.69%)", zorder=3)
    b_neg = ax2.barh(y2 - h / 2, neg_vals, height=h, color=SLATE, label="Negative (98.31%)", zorder=3)

    style_ax(ax2, "x")
    ax2.set_yticks(y2)
    ax2.set_yticklabels(sep_names, fontsize=8.6, fontweight="bold")
    ax2.set_xlim(0, 1.22)
    ax2.set_ylim(-0.55, 3.85)
    ax2.set_xlabel("Mean Signal (Annotated with Corpus Means)", fontsize=8.9, fontweight="bold")
    ax2.set_title("B. Class Separation on 4.82M Pairs", fontsize=10.3, fontweight="bold", color=NAVY, loc="left", pad=8)

    for bar, txt in zip(b_pos, pos_raw_lbl):
        ax2.text(bar.get_width() + 0.018, bar.get_y() + bar.get_height() / 2, txt, va="center", ha="left", fontsize=8.2, fontweight="bold", color=TEAL)
    for bar, txt in zip(b_neg, neg_raw_lbl):
        ax2.text(bar.get_width() + 0.018, bar.get_y() + bar.get_height() / 2, txt, va="center", ha="left", fontsize=8.1, fontweight="bold", color="#475569")

    ax2.legend(loc="upper right", ncol=2, fontsize=7.8, frameon=True, facecolor="white", edgecolor="#CBD5E1")
    fig.tight_layout(pad=0.9, w_pad=1.8)
    out = OUT_DIR / "fig3_m3_features.png"
    fig.savefig(out, dpi=320)
    plt.close(fig)
    return out


def fig4_m3_models():
    """M3 (VERY HIGH PRIORITY): Speed vs Accuracy + Exact Valid No-Match Detection P/R Curve."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11.6, 3.65), gridspec_kw={"width_ratios": [1.05, 1.17]})
    fig.patch.set_facecolor("white")

    models = [
        "Baseline [CHOSEN]\n(10·arXiv + 3·DOI + TF-IDF)",
        "Pointwise LogReg\n(C=0.1, balanced, w=1)",
        "Listwise LGBMRanker\n(LambdaRank, leaves=31, w=3)",
    ]
    times = [31.8, 244.0, 343.0]
    cols = [TEAL, BLUE, AMBER]

    y = np.arange(len(models))[::-1]
    bars = ax1.barh(y, times, height=0.50, color=cols, zorder=3)
    style_ax(ax1, "x")
    ax1.set_yticks(y)
    ax1.set_yticklabels(models, fontsize=8.7, fontweight="bold")
    ax1.set_xlim(0, 575)
    ax1.set_xlabel("Fit + Scoring Wall Time on Colab CPU (seconds)", fontsize=9.0, fontweight="bold")
    ax1.set_title("A. Speed vs. Accuracy (All Hit Test MRR@5 = 1.0000)", fontsize=10.3, fontweight="bold", color=NAVY, loc="left", pad=8)

    speedups = [
        "31.8s  (1.0× · CV 0.99998)",
        "244s   (7.7× · CV 0.99998)",
        "343s   (10.8× · CV 0.99918)",
    ]
    for bar, tag in zip(bars, speedups):
        ax1.text(bar.get_width() + 9, bar.get_y() + bar.get_height() / 2, tag, va="center", ha="left", fontsize=8.5, fontweight="bold")

    flagged_pct = [5, 10, 15, 20, 25, 29]
    precision = [1.000, 1.000, 0.985, 0.989, 0.991, 0.953]
    recall = [0.182, 0.364, 0.537, 0.719, 0.901, 1.000]

    ax2.plot(flagged_pct, precision, marker="o", linewidth=2.4, markersize=6.5, color=BLUE, label="Precision", zorder=4)
    ax2.plot(flagged_pct, recall, marker="s", linewidth=2.4, markersize=6.5, color=TEAL, label="Recall", zorder=4)
    ax2.axvline(25.1, color=CORAL, linestyle="--", linewidth=1.4, zorder=3)
    ax2.scatter([25], [0.991], s=85, facecolors="none", edgecolors=CORAL, linewidths=2.0, zorder=5)
    ax2.scatter([25], [0.901], s=85, facecolors="none", edgecolors=CORAL, linewidths=2.0, zorder=5)

    ax2.annotate(
        "Operating Point (25.1% flagged)\nP = 0.991 · R = 0.901 · F1 = 0.944",
        xy=(25.0, 0.901),
        xytext=(5.3, 0.74),
        fontsize=8.2,
        fontweight="bold",
        color=NAVY,
        bbox=dict(boxstyle="round,pad=0.28", facecolor="#FFFBEB", edgecolor=AMBER, linewidth=0.9),
        arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.3),
        zorder=6,
    )

    style_ax(ax2, "both")
    ax2.set_xlim(3, 31)
    ax2.set_ylim(0.10, 1.08)
    ax2.set_xticks(flagged_pct)
    ax2.set_xticklabels([f"{p}%" for p in flagged_pct], fontsize=8.7, fontweight="bold")
    ax2.set_xlabel("Share of Lowest-Scored Entries Flagged as 'No Match'", fontsize=8.9, fontweight="bold")
    ax2.set_ylabel("Precision / Recall", fontsize=9.0, fontweight="bold")
    ax2.set_title("B. 'No-Match' Detection on Valid (27.6% Lack arXiv Ref)", fontsize=10.3, fontweight="bold", color=NAVY, loc="left", pad=8)
    ax2.legend(loc="lower right", fontsize=8.5, frameon=True, facecolor="white", edgecolor="#CBD5E1")

    fig.tight_layout(pad=0.9, w_pad=1.9)
    out = OUT_DIR / "fig4_m3_models.png"
    fig.savefig(out, dpi=320)
    plt.close(fig)
    return out


if __name__ == "__main__":
    outputs = [
        fig1_m2_dedup_and_bib(),
        fig2_m3_labeling(),
        fig3_m3_features(),
        fig4_m3_models(),
    ]
    for p in outputs:
        print(f"Generated: {p} ({p.stat().st_size:,} bytes)")
