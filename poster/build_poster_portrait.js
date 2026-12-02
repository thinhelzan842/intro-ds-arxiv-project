// Group 10 — A2/A0 Portrait Scientific Poster (420 x 594 mm / 16.54 x 23.39 in)
// Tiered top-to-bottom architecture weighted strictly by the HCMUS Intro-DS rubric priorities.
// Build: node build_poster_portrait.js  ->  poster_A2_portrait.pptx

const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const JSZip = require("jszip");

const DIR = __dirname;
const OUT = path.join(DIR, "poster_A2_portrait.pptx");

const pres = new pptxgen();
const W = 16.54, H = 23.39; // ISO A2 Portrait in inches (scales 1:1 to A1 / A0 Portrait)
pres.defineLayout({ name: "A2_PORTRAIT", width: W, height: H });
pres.layout = "A2_PORTRAIT";
pres.title = "End-to-End Multi-Version arXiv Mining, AST Structuring & Classical Citation Matching — Group 10";
pres.author = "Group 10 (La Anh Hao, Vo Nguyen Van Anh, Luu Minh Quan, Pham Tan Nhat Thinh) - VNU-HCMUS";

// Unified Academic Palette
const C = {
  NAVY_DARK: "091B2E",
  NAVY: "0F2942",
  BLUE: "1D5B9B",
  BLUE_SOFT: "EFF6FF",
  BLUE_BORDER: "93C5FD",
  TEAL_DARK: "0F5156",
  TEAL: "0D9488",
  TEAL_LIGHT: "5EEAD4",
  TEAL_SOFT: "F0FDFA",
  AMBER: "D97706",
  AMBER_SOFT: "FFFBEB",
  AMBER_BADGE: "FEF3C7",
  AMBER_TEXT: "92400E",
  SLATE_900: "0F172A",
  SLATE_700: "334155",
  SLATE_500: "64748B",
  BORDER: "CBD5E1",
  ROW_LINE: "E2E8F0",
  CANVAS: "E8EEF5",
  CARD_BG: "FFFFFF",
  SUB_BG: "F8FAFC",
};

const FONT = "Segoe UI";
const MONO = "Consolas";

const slide = pres.addSlide();
slide.background = { color: C.CANVAS };

const M = 0.24;
const FULL = W - 2 * M; // 16.06 in
const G = 0.16;
const GAP = 0.13;

function addCard(x, y, w, h, secNum, title, badgeText, priority = "medium") {
  const isVHigh = priority === "vhigh";
  const isHigh = priority === "high";
  const borderCol = isVHigh ? C.TEAL : isHigh ? C.BLUE_BORDER : C.BORDER;
  const borderPt = isVHigh ? 1.6 : 0.9;
  const hdrColor = isVHigh ? C.TEAL_DARK : isHigh ? C.BLUE : C.NAVY;

  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    fill: { color: C.CARD_BG },
    line: { color: borderCol, width: borderPt },
    rectRadius: 0.09,
  });

  const hdrH = 0.42;
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h: hdrH,
    fill: { color: hdrColor },
    line: { color: hdrColor, width: 0 },
  });
  if (isVHigh) {
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: y + hdrH - 0.04, w, h: 0.04,
      fill: { color: C.TEAL },
      line: { color: C.TEAL, width: 0 },
    });
  }

  // Number pill
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: x + 0.14, y: y + 0.08, w: 0.36, h: 0.26,
    fill: { color: isVHigh ? C.TEAL : "2A4B73" },
    line: { color: isVHigh ? C.TEAL_LIGHT : "476E9E", width: 0.5 },
    rectRadius: 0.05,
  });
  slide.addText(secNum, {
    x: x + 0.14, y: y + 0.08, w: 0.36, h: 0.26,
    margin: 0, align: "center", valign: "middle",
    fontFace: FONT, fontSize: 9.5, bold: true, color: "FFFFFF",
  });

  // Title
  slide.addText(title, {
    x: x + 0.58, y: y + 0.05, w: w - 2.9, h: 0.32,
    margin: 0, valign: "middle",
    fontFace: FONT, fontSize: 13.0, bold: true, color: "FFFFFF",
  });

  // Priority / Role Badge
  const bw = Math.max(1.65, badgeText.length * 0.078 + 0.28);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: x + w - bw - 0.14, y: y + 0.08, w: bw, h: 0.26,
    fill: { color: isVHigh ? C.AMBER_BADGE : "1E3A5F" },
    line: { color: isVHigh ? C.AMBER : "3B6291", width: 0.5 },
    rectRadius: 0.12,
  });
  slide.addText(badgeText, {
    x: x + w - bw - 0.14, y: y + 0.08, w: bw, h: 0.26,
    margin: 0, align: "center", valign: "middle",
    fontFace: FONT, fontSize: 8.2, bold: true,
    color: isVHigh ? C.AMBER_TEXT : "E2E8F0",
  });

  const pad = 0.15;
  return {
    x: x + pad,
    y: y + hdrH + 0.10,
    w: w - 2 * pad,
    h: h - hdrH - 0.20,
  };
}

function makeBullets(items, fontSize = 9.5, spaceAfter = 3.5) {
  const runs = [];
  items.forEach(([lead, rest], idx) => {
    const isLast = idx === items.length - 1;
    runs.push({
      text: "▸ ",
      options: { fontFace: FONT, fontSize, bold: true, color: C.TEAL, paraSpaceAfter: spaceAfter },
    });
    if (lead) {
      runs.push({
        text: lead,
        options: { fontFace: FONT, fontSize, bold: true, color: C.SLATE_900 },
      });
    }
    runs.push({
      text: rest,
      options: { fontFace: FONT, fontSize, color: C.SLATE_700, breakLine: !isLast },
    });
  });
  return runs;
}

function tblHdr(text, align = "left") {
  return {
    text,
    options: {
      bold: true, fontFace: FONT, fontSize: 8.5, color: C.NAVY,
      fill: { color: "F1F5F9" }, align, valign: "middle",
    },
  };
}

function tblCell(text, opts = {}) {
  return {
    text,
    options: {
      fontFace: opts.mono ? MONO : FONT,
      fontSize: opts.fontSize || 8.3,
      bold: !!opts.bold,
      color: opts.bold ? C.SLATE_900 : C.SLATE_700,
      fill: { color: opts.highlight ? C.TEAL_SOFT : "FFFFFF" },
      align: opts.align || "left",
      valign: "top",
    },
  };
}

// ==================== HEADER BANNER ====================
const HY = 0.22, HH = 1.74;
slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: M, y: HY, w: FULL, h: HH,
  fill: { color: C.NAVY_DARK },
  line: { color: C.TEAL, width: 1.5 },
  rectRadius: 0.11,
});
slide.addShape(pres.shapes.RECTANGLE, {
  x: M, y: HY + HH - 0.06, w: FULL, h: 0.06,
  fill: { color: C.TEAL },
  line: { color: C.TEAL, width: 0 },
});

slide.addText("VNU-HCMUS  ·  FACULTY OF INFORMATION TECHNOLOGY  ·  INTRODUCTION TO DATA SCIENCE", {
  x: M + 0.24, y: HY + 0.13, w: 9.8, h: 0.22,
  margin: 0, fontFace: FONT, fontSize: 9.2, bold: true, color: C.TEAL_LIGHT, charSpacing: 1.1,
});
slide.addText("End-to-End Multi-Version arXiv Mining, AST Structuring &\nClassical Citation Matching", {
  x: M + 0.24, y: HY + 0.36, w: 9.9, h: 0.72,
  margin: 0, fontFace: FONT, fontSize: 20.5, bold: true, color: "FFFFFF", valign: "middle",
});
slide.addText([
  { text: "Group 10:  ", options: { bold: true, color: "FFFFFF" } },
  { text: "La Anh Hào (24127361)  ·  Võ Nguyễn Vân Anh (24127016)  ·  Lưu Minh Quân (24127223)  ·  Phạm Tấn Nhật Thịnh (24127244)", options: { color: "E2E8F0" } },
], {
  x: M + 0.24, y: HY + 1.11, w: 10.0, h: 0.24,
  margin: 0, fontFace: FONT, fontSize: 10.0,
});
slide.addText("GitHub: thinhelzan842/intro-ds-arxiv-project   |   Report: harkone22-12.github.io/Arxiv-report   |   HF: 4 Public Datasets × 6 Parquet Tables", {
  x: M + 0.24, y: HY + 1.38, w: 10.1, h: 0.23,
  margin: 0, fontFace: MONO, fontSize: 8.2, color: "BAE6FD",
});

// 2x2 Header KPI Grid
const kpiData = [
  ["20,000", "Assigned Papers (27,035 Versions)"],
  ["99.97%", "LaTeX Versions Parsed (v13.9)"],
  ["766K × 384K", "Unified BibTeX vs. arXiv Refs"],
  ["1.0000", "Test MRR@5 (23/23 Checks PASS)"],
];
const kx0 = M + 10.32, ky0 = HY + 0.16, kw = 2.74, kh = 0.66, kg = 0.10;
kpiData.forEach(([val, lbl], idx) => {
  const cx = kx0 + (idx % 2) * (kw + kg);
  const cy = ky0 + Math.floor(idx / 2) * (kh + kg);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: cx, y: cy, w: kw, h: kh,
    fill: { color: "132F4C" },
    line: { color: C.TEAL, width: 0.8 },
    rectRadius: 0.07,
  });
  slide.addText([
    { text: val, options: { fontFace: FONT, fontSize: 15.5, bold: true, color: C.TEAL_LIGHT, breakLine: true } },
    { text: lbl, options: { fontFace: FONT, fontSize: 7.8, bold: true, color: "E2E8F0" } },
  ], {
    x: cx + 0.06, y: cy + 0.05, w: kw - 0.12, h: kh - 0.10,
    margin: 0, align: "center", valign: "middle",
  });
});

// ==================== TIER 1: 01 ABSTRACT & 02 INTRODUCTION ====================
const T1Y = HY + HH + GAP, T1H = 2.32;
const COL2W = (FULL - G) / 2;
{
  const b = addCard(M, T1Y, COL2W, T1H, "01", "Abstract", "OVERVIEW & CONTRIBUTIONS", "medium");
  slide.addText(
    "We engineer a reproducible, CPU-only pipeline across 20,000 arXiv papers (4 ID ranges) that crawls multi-version LaTeX packages and Semantic Scholar citation graphs, parses documents into deduplicated trees and unified BibTeX tables, and matches citations via classical Learning-to-Rank.",
    { x: b.x, y: b.y, w: b.w, h: 0.54, margin: 0, fontFace: FONT, fontSize: 9.0, color: C.SLATE_700 }
  );
  slide.addText(makeBullets([
    ["M1 Rate-Limit-Overlapping Crawler: ", "Hides multi-threaded unpacking & .tex/.bib pruning (−96.3% disk) behind arXiv's 3s polite wait while batch-fetching S2 references concurrently."],
    ["M2 Deterministic Lexical-AST & Union-Find (13.9): ", "Custom regex + brace tree parser, math-safe normalizer, REVTeX/6-layout \\bibitem converter, and incremental CARRY_OVER (99.97% TeX parsed)."],
    ["M3 Classical LTR Matching: ", "25 features over 4.82M candidate pairs achieve Test MRR@5 = 1.0000; score thresholding detects nil-reference entries at P = 0.991, R = 0.901."],
  ], 8.8, 2.8), { x: b.x, y: b.y + 0.57, w: b.w, h: b.h - 0.57, margin: 0, valign: "top" });
}
{
  const b = addCard(M + COL2W + G, T1Y, COL2W, T1H, "02", "Introduction", "CONTEXT & OBJECTIVES", "medium");
  slide.addText(
    "arXiv papers evolve across up to 9 LaTeX revisions and cite prior literature via heterogeneous .bib files, compiled REVTeX macros, or free-text \\bibitem strings that omit arXiv IDs, truncate author lists (et al.), or shift preprint-to-journal publication years.",
    { x: b.x, y: b.y, w: b.w, h: 0.54, margin: 0, fontFace: FONT, fontSize: 9.0, color: C.SLATE_700 }
  );
  slide.addText(makeBullets([
    ["Problem Formulation: ", "Within each publication, match m unified BibTeX entries against n arXiv-keyed Semantic Scholar references as an m × n candidate ranking task evaluated by MRR@5."],
    ["Open Methodology Under Strict I/O Contracts: ", "While input/output schemas are standardized across M1–M3, we custom-engineer pipelined I/O, fault-tolerant lexical-AST parsing (over slow SLMs or brittle grammars), 2D matrix features, and classical rankers (no LLMs/embeddings)."],
  ], 8.8, 3.2), { x: b.x, y: b.y + 0.57, w: b.w, h: b.h - 0.57, margin: 0, valign: "top" });
}

// ==================== TIER 2: 03 OVERALL PIPELINE ====================
const T2Y = T1Y + T1H + GAP, T2H = 1.62;
{
  const b = addCard(M, T2Y, FULL, T2H, "03", "Overall Pipeline", "END-TO-END MILESTONE FLOW", "medium");
  const stages = [
    ["Milestone 1 · Crawling (01–09)", "arXiv API discovery (100 IDs/req) + export.arxiv.org stream + 2 extraction threads + parallel S2 batch API.", "Out: raw .tex/.bib · papers (20K) · refs (383.6K)", "F0F9FF", "7DD3FC"],
    ["Milestone 2 · AST & BibTeX (10–16)", "Root & \\input inline → .bib / REVTeX / \\bibitem → 5-rule Union-Find → rename_cites → math-safe AST & dedup.", "Locked 13.9: elements (10.0M) · hierarchy · bibtex (766K)", "EFF6FF", "93C5FD"],
    ["Milestone 3 · LTR Matching (20–25)", "Build m×n matrices (15,040 pubs) → 20 blind manual + 3,753 auto-labels → 25 features (4.82M pairs) → LTR.", "Out: predictions.parquet (top-5) · 23/23 QA PASS", "F0FDFA", "5EEAD4"],
    ["HF Release (26)", "Sharded Parquet strictly partitioned per member ID range (5,000 papers × 6 tables), streaming verified.", "4 Public Datasets on Hugging Face", "FFFBEB", "FCD34D"],
  ];
  const arrW = 0.28;
  const sw = (b.w - 3 * arrW) / 4;
  stages.forEach(([stTitle, stBody, stOut, bg, bd], i) => {
    const sx = b.x + i * (sw + arrW);
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: sx, y: b.y, w: sw, h: b.h,
      fill: { color: bg }, line: { color: bd, width: 1.0 }, rectRadius: 0.07,
    });
    slide.addText([
      { text: stTitle, options: { fontFace: FONT, fontSize: 9.2, bold: true, color: C.NAVY, breakLine: true, paraSpaceAfter: 2 } },
      { text: stBody, options: { fontFace: FONT, fontSize: 8.0, color: C.SLATE_700, breakLine: true, paraSpaceAfter: 3 } },
      { text: stOut, options: { fontFace: FONT, fontSize: 7.9, bold: true, color: C.BLUE } },
    ], { x: sx + 0.10, y: b.y + 0.06, w: sw - 0.20, h: b.h - 0.12, margin: 0, valign: "middle" });

    if (i < 3) {
      slide.addShape(pres.shapes.RIGHT_ARROW, {
        x: sx + sw + 0.04, y: b.y + b.h / 2 - 0.11, w: arrW - 0.08, h: 0.22,
        fill: { color: C.TEAL }, line: { color: C.TEAL, width: 0 },
      });
    }
  });
}

// ==================== TIER 3: 04 M1 (Medium) + 05 M2 (High) ====================
const T3Y = T2Y + T2H + GAP, T3H = 3.92;
const M1W = 5.62, M2W = FULL - M1W - G; // 10.28 in
{
  const b = addCard(M, T3Y, M1W, T3H, "04", "Data Acquisition & Processing", "M1 · CRAWLING", "medium");
  slide.addText(makeBullets([
    ["Why Pipelining Over IP Rotation: ", "Honors arXiv's ≥3.0s policy on export.arxiv.org while hiding unpacking & .tex/.bib filtering in 2 worker threads—costing max(3s, transfer)/version."],
    ["Parallel S2 Batch Thread: ", "Daemon thread queries Semantic Scholar /paper/batch (100 IDs/call), finishing well ahead of source downloads."],
    ["Resumable & Audited: ", "Append-only receipts.jsonl across 30 Colab CPU sessions (~53h); 09_repair recovered 1,273 unsynced Drive versions cleanly."],
    ["46 Offline Tests & Profiling: ", "Background psutil 5s RSS daemon & byte-level archive auditing guarantee zero duplicate queries on resume."],
  ], 8.5, 2.5), { x: b.x, y: b.y, w: b.w, h: 2.06, margin: 0, valign: "top" });

  const m1Stats = [
    ["99.53%", "Source Scrape Rate"],
    ["−96.3%", "6.48 → 0.24 MB/paper"],
    ["99.94%", "S2 Refs (36.2/paper)"],
    ["19.19", "arXiv Refs / Paper"],
    ["9.49 s", "End-to-End / Paper"],
    ["1.11 GB", "Peak RSS (5.1 GB Disk)"],
  ];
  const sg = 0.09, sw = (b.w - 2 * sg) / 3, sh = 0.54, sy0 = b.y + 2.12;
  m1Stats.forEach(([v, l], idx) => {
    const sx = b.x + (idx % 3) * (sw + sg);
    const sy = sy0 + Math.floor(idx / 3) * (sh + sg);
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: sx, y: sy, w: sw, h: sh,
      fill: { color: C.SUB_BG }, line: { color: C.BORDER, width: 0.7 }, rectRadius: 0.06,
    });
    slide.addText([
      { text: v, options: { fontFace: FONT, fontSize: 11.2, bold: true, color: C.BLUE, breakLine: true } },
      { text: l, options: { fontFace: FONT, fontSize: 7.3, bold: true, color: C.SLATE_500 } },
    ], { x: sx + 0.04, y: sy + 0.04, w: sw - 0.08, h: sh - 0.08, margin: 0, align: "center", valign: "middle" });
  });
}
{
  const b = addCard(M + M1W + G, T3Y, M2W, T3H, "05", "LaTeX Parsing & Document Structuring", "M2 · HIGH PRIORITY", "high");
  const m2Boxes = [
    ["1. Lexical-AST Over SLMs (10): ", "Regex + brace-balanced tree builder survives malformed TeX on CPU (0.75s/paper, 6 workers, 600s watchdog) into 12 node kinds."],
    ["2. Math-Safe Normalizer (11): ", "_math_segments shields $...$/\\[...\\] from text rules; v13.8 fixed nested macro cuts (lost \\begin{document}: 231 → 0)."],
    ["3. Custom .bib & REVTeX (12): ", "Stdlib .bib parser (cited keys only) + 6-layout regex & REVTeX \\bibinfo reader (v13.9 macro-polluted rows: 10,727 → 0)."],
    ["4. Union-Find & CARRY_OVER: ", "5-rule BibTeX Union-Find + single-pass per-version rename_cites before element dedup (10.0M elements, −22%)."],
  ];
  const bxW = (b.w - 0.12) / 2, bxH = 0.60;
  m2Boxes.forEach(([lead, body], idx) => {
    const xx = b.x + (idx % 2) * (bxW + 0.12);
    const yy = b.y + Math.floor(idx / 2) * (bxH + 0.08);
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: xx, y: yy, w: bxW, h: bxH,
      fill: { color: C.SUB_BG }, line: { color: C.BORDER, width: 0.7 }, rectRadius: 0.05,
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x: xx, y: yy, w: 0.05, h: bxH,
      fill: { color: C.BLUE }, line: { color: C.BLUE, width: 0 },
    });
    slide.addText([
      { text: lead, options: { fontFace: FONT, fontSize: 8.1, bold: true, color: C.NAVY } },
      { text: body, options: { fontFace: FONT, fontSize: 8.0, color: C.SLATE_700 } },
    ], { x: xx + 0.10, y: yy + 0.04, w: bxW - 0.16, h: bxH - 0.08, margin: 0, valign: "middle" });
  });

  // Bottom of M2: Left mini KPIs + Right exact-aspect fig1_m2_dedup_bib.png (aspect = 10.4 / 3.35 = 3.1045)
  const fy = b.y + 1.36;
  const fig1H = 1.92, fig1W = fig1H * (10.4 / 3.35); // 5.96 in
  const leftW = b.w - fig1W - 0.14;

  const m2Kpis = [
    ["99.97%", "25,760 / 25,767 TeX OK"],
    ["10.0 M", "Unique AST Elements (−22%)"],
    ["766,398", "Unified BibTeX (−25.1%)"],
    ["0.75 s", "Per Paper (6 CPU Workers)"],
  ];
  const kw2 = (leftW - 0.08) / 2, kh2 = (fig1H - 0.08) / 2;
  m2Kpis.forEach(([v, l], idx) => {
    const kx = b.x + (idx % 2) * (kw2 + 0.08);
    const ky = fy + Math.floor(idx / 2) * (kh2 + 0.08);
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: kx, y: ky, w: kw2, h: kh2,
      fill: { color: C.BLUE_SOFT }, line: { color: C.BLUE_BORDER, width: 0.7 }, rectRadius: 0.06,
    });
    slide.addText([
      { text: v, options: { fontFace: FONT, fontSize: 12.0, bold: true, color: C.BLUE, breakLine: true } },
      { text: l, options: { fontFace: FONT, fontSize: 7.4, bold: true, color: C.SLATE_700 } },
    ], { x: kx + 0.05, y: ky + 0.05, w: kw2 - 0.10, h: kh2 - 0.10, margin: 0, align: "center", valign: "middle" });
  });

  slide.addImage({
    path: path.join(DIR, "figures", "fig1_m2_dedup_bib.png"),
    x: b.x + leftW + 0.14, y: fy, w: fig1W, h: fig1H,
  });
}

// ==================== TIER 4: 06 CITATION MATCHING & LABELING (High) ====================
const T4Y = T3Y + T3H + GAP, T4H = 2.90;
{
  const b = addCard(M, T4Y, FULL, T4H, "06", "Citation Matching & Labeling", "M3 · HIGH PRIORITY", "high");
  const leftW = 7.48;
  slide.addText(makeBullets([
    ["Blind Manual Protocol (20 Pubs = 5/Member): ", "Stratified 11 .bib + 9 \\bibitem sheets (807 entries → 628 matched pairs vs. 400 group quota; 22.2% nil). Shows 3 title hints with auto-labels hidden, plus Excel float/date auto-repair (2504.1 → 2504.10000)."],
    ["5-Rule Priority Cascade: ", "arXiv ID → DOI → unique exact title (≥3 tok) → fuzzy title ≥80 + author/±1yr → 1-to-1 conflict resolution. Tuned strictly on 12 train manual pubs; labels 3,753 non-manual pubs (18.8% corpus; 17.6–20.3%/member)."],
    ["Zero-Leakage Isolation: ", "Manual test/valid sets are drawn before tuning thresholds; replaced drafts in manual_old/ are excluded from auto-labeling."],
  ], 8.3, 2.2), { x: b.x, y: b.y, w: leftW, h: 1.32, margin: 0, valign: "top" });

  slide.addTable([
    [tblHdr("Split (k=4, Seed 42)"), tblHdr("Manual", "right"), tblHdr("Auto", "right"), tblHdr("Labelled Entries", "right"), tblHdr("Matched Pairs (Q)", "right")],
    [tblCell("Train", { bold: true, fontSize: 8.1 }), tblCell("12", { align: "right", fontSize: 8.1 }), tblCell("3,745", { align: "right", fontSize: 8.1 }), tblCell("158,640", { align: "right", fontSize: 8.1 }), tblCell("80,744", { align: "right", fontSize: 8.1 })],
    [tblCell("Valid", { bold: true, fontSize: 8.1 }), tblCell("4", { align: "right", fontSize: 8.1 }), tblCell("4", { align: "right", fontSize: 8.1 }), tblCell("439", { align: "right", fontSize: 8.1 }), tblCell("318", { align: "right", fontSize: 8.1 })],
    [tblCell("Test (Held-Out)", { bold: true, highlight: true, fontSize: 8.1 }), tblCell("4", { align: "right", highlight: true, bold: true, fontSize: 8.1 }), tblCell("4", { align: "right", highlight: true, bold: true, fontSize: 8.1 }), tblCell("350", { align: "right", highlight: true, bold: true, fontSize: 8.1 }), tblCell("267", { align: "right", highlight: true, bold: true, fontSize: 8.1 })],
  ], {
    x: b.x, y: b.y + 1.34, w: leftW,
    colW: [1.88, 1.05, 1.15, 1.65, 1.75],
    border: { type: "solid", pt: 0.6, color: C.ROW_LINE },
    rowH: 0.22, margin: [0.02, 0.05, 0.02, 0.05],
  });

  // Right: fig2_m3_labeling.png (aspect = 10.6 / 3.05 = 3.4754)
  const fig2W = 7.72, fig2H = fig2W / (10.6 / 3.05); // 2.22 in
  const fx = b.x + b.w - fig2W;
  slide.addImage({
    path: path.join(DIR, "figures", "fig2_m3_labeling.png"),
    x: fx, y: b.y - 0.02, w: fig2W, h: fig2H,
  });
  slide.addText("Held-out 8 unseen manual pubs: Precision = 1.0000, Recall = 0.9925, F1 = 0.9963 (0 false positives across all 20 manual sheets).", {
    x: fx, y: b.y + fig2H - 0.01, w: fig2W, h: 0.17,
    margin: 0, align: "center", fontFace: FONT, fontSize: 7.6, bold: true, color: C.SLATE_500,
  });
}

// ==================== TIER 5: 07 FEATURE ENGINEERING & ANALYSIS (Very High) ====================
const T5Y = T4Y + T4H + GAP, T5H = 4.50;
{
  const b = addCard(M, T5Y, FULL, T5H, "07", "Feature Engineering & Analysis", "★ CORE FOCUS · VERY HIGH PRIORITY", "vhigh");
  const leftW = 7.62;
  slide.addText(
    "Computed on the full m × n matrix of each paper (4,821,691 candidate pairs, 1.69% positive) before slicing labelled queries, preserving full row/column ranks. Corpus char/word TF-IDF is fitted unsupervised (zero pretrained weights).",
    { x: b.x, y: b.y, w: leftW, h: 0.39, margin: 0, fontFace: FONT, fontSize: 8.4, color: C.SLATE_700 }
  );

  slide.addTable([
    [tblHdr("Group (#)"), tblHdr("Engineered Signals"), tblHdr("Rationale & Empirical Evidence")],
    [tblCell("Identifier (3)", { bold: true, highlight: true, fontSize: 7.8 }), tblCell("arxiv_eq, doi_eq, has_arxiv_hint", { mono: true, fontSize: 7.4, highlight: true }), tblCell("24.8% entries carry ID; 37.0% true pairs match with 0% FP; hint activates counter-evidence.", { highlight: true, fontSize: 7.65 })],
    [tblCell("Title Sim. (5)", { bold: true, fontSize: 7.8 }), tblCell("tfidf_char, jaccard, ratio, partial, len", { mono: true, fontSize: 7.4 }), tblCell("AUCs 0.980–0.996; char 3–5g survives TeX noise/typos; partial handles dropped subtitles.", { fontSize: 7.65 })],
    [tblCell("Authors (4)", { bold: true, fontSize: 7.8 }), tblCell("first_eq, jaccard, cover, n_diff", { mono: true, fontSize: 7.4 }), tblCell("AUCs 0.856–0.990; folds particles (van der Waals → waals); cover handles et al. cuts.", { fontSize: 7.65 })],
    [tblCell("Year/Venue (4)", { bold: true, fontSize: 7.8 }), tblCell("year_diff, yr_miss, venue_arxiv, sim", { mono: true, fontSize: 7.4 }), tblCell("Captures 0–1 yr preprint lag (0.51y vs 6.60y, AUC 0.861); venue token-set AUC 0.784.", { fontSize: 7.65 })],
    [tblCell("Fallback (1)", { bold: true, highlight: true, fontSize: 7.8 }), tblCell("f_raw_tfidf (entry vs ref title+auth)", { mono: true, fontSize: 7.4, highlight: true }), tblCell("#1 single feature (AUC 0.998, MRR@5 0.996): rescues 3.9% titleless \\bibitem items.", { highlight: true, fontSize: 7.65 })],
    [tblCell("Context (5)", { bold: true, fontSize: 7.8 }), tblCell("row_rank, gap, margin, col_rank, n", { mono: true, fontSize: 7.4 }), tblCell("col_rank hits AUC 0.997 (mutual best match); 6 row_constant features calibrate trust.", { fontSize: 7.65 })],
    [tblCell("M2 Tree + Pos", { bold: true, fontSize: 7.8 }), tblCell("f_ctx_tfidf, f_n_cites · [f_pos_diff]", { mono: true, fontSize: 7.4 }), tblCell("M2 citing sentences give 3.4× boost (AUC 0.760); f_pos_diff dropped (AUC 0.514 < 0.55).", { fontSize: 7.65 })],
  ], {
    x: b.x, y: b.y + 0.41, w: leftW,
    colW: [1.26, 2.32, 4.04],
    border: { type: "solid", pt: 0.55, color: C.ROW_LINE },
    rowH: 0.34, margin: [0.02, 0.04, 0.02, 0.04],
  });

  // Right: fig3_m3_features.png (aspect = 11.6 / 4.35 = 2.6667) + Callout
  const fig3W = 7.98, fig3H = fig3W / (11.6 / 4.35); // 2.99 in
  const fx = b.x + b.w - fig3W;
  slide.addImage({
    path: path.join(DIR, "figures", "fig3_m3_features.png"),
    x: fx, y: b.y, w: fig3W, h: fig3H,
  });

  const cy = b.y + fig3H + 0.07, ch = b.h - fig3H - 0.09;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: fx, y: cy, w: fig3W, h: ch,
    fill: { color: C.TEAL_SOFT }, line: { color: C.TEAL, width: 0.9 }, rectRadius: 0.06,
  });
  slide.addText([
    { text: "Empirical Takeaway: ", options: { fontFace: FONT, fontSize: 8.5, bold: true, color: C.TEAL_DARK } },
    { text: "Unstructured \\bibitem items lack a parsed title 13× more often than .bib (3.9% vs. 0.3%), making f_raw_tfidf (AUC 0.998) indispensable alongside 2D matrix competition (f_col_rank AUC 0.997) and exact IDs.", options: { fontFace: FONT, fontSize: 8.3, color: C.SLATE_900 } },
  ], { x: fx + 0.12, y: cy + 0.04, w: fig3W - 0.24, h: ch - 0.08, margin: 0, valign: "middle" });
}

// ==================== TIER 6: 08 MODELING & EVALUATION (Very High) ====================
const T6Y = T5Y + T5H + GAP, T6H = 3.66;
{
  const b = addCard(M, T6Y, FULL, T6H, "08", "Modeling & Evaluation", "★ CORE FOCUS · VERY HIGH PRIORITY", "vhigh");
  const leftW = 7.72;
  slide.addText(makeBullets([
    ["14 Classical Configs & Leak-Free Selection: ", "Compared rule Baseline, pointwise LogisticRegression (C ∈ {0.1,1,10}), and listwise LGBMRanker (LambdaRank, leaves ∈ {15,31}) across manual weights {1,3,5}. Selected via mean of 5-fold Publication GroupKFold CV + Valid MRR@5; OOF train predictions."],
    ["2-Stage Post-Processing: ", "(1) Pin f_arxiv_eq = 1 to rank 1; (2) Paper-level 1-to-1 Hungarian assignment (linear_sum_assignment) promoting optimal pairs ≥ τ × row max."],
  ], 8.4, 2.5), { x: b.x, y: b.y, w: leftW, h: 0.96, margin: 0, valign: "top" });

  slide.addTable([
    [tblHdr("Model Family (Best Config)"), tblHdr("5-Fold CV", "right"), tblHdr("Valid", "right"), tblHdr("Test (skip)", "right"), tblHdr("Val/Test (zero)", "right"), tblHdr("Time", "right")],
    [tblCell("Baseline [Chosen] (10·arXiv+3·DOI+TFIDF)", { bold: true, highlight: true, fontSize: 8.0 }), tblCell("0.99998", { align: "right", bold: true, highlight: true }), tblCell("1.0000", { align: "right", bold: true, highlight: true }), tblCell("1.0000", { align: "right", bold: true, highlight: true }), tblCell("0.724 / 0.763", { align: "right", highlight: true }), tblCell("31.8 s", { align: "right", bold: true, highlight: true })],
    [tblCell("Pointwise LogReg (C=0.1, w_man=1)", { bold: true, fontSize: 8.0 }), tblCell("0.99998", { align: "right" }), tblCell("1.0000", { align: "right" }), tblCell("1.0000", { align: "right" }), tblCell("0.724 / 0.763", { align: "right" }), tblCell("244.0 s", { align: "right" })],
    [tblCell("Listwise LGBMRanker (leaves=31, w=3)", { bold: true, fontSize: 8.0 }), tblCell("0.99918", { align: "right" }), tblCell("1.0000", { align: "right" }), tblCell("1.0000", { align: "right" }), tblCell("0.724 / 0.763", { align: "right" }), tblCell("343.0 s", { align: "right" })],
  ], {
    x: b.x, y: b.y + 0.99, w: leftW,
    colW: [2.90, 0.92, 0.80, 0.92, 1.28, 0.90],
    border: { type: "solid", pt: 0.55, color: C.ROW_LINE },
    rowH: 0.24, margin: [0.03, 0.05, 0.03, 0.05],
  });

  const ay = b.y + 2.04, ah = b.h - 2.04;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: b.x, y: ay, w: leftW, h: ah,
    fill: { color: C.AMBER_SOFT }, line: { color: C.AMBER, width: 0.9 }, rectRadius: 0.06,
  });
  slide.addText([
    { text: "Why MRR@5 Saturates & The Hardest Frontier: ", options: { fontFace: FONT, fontSize: 8.4, bold: true, color: C.AMBER_TEXT } },
    { text: "Among ~19.2 arXiv candidates/paper, matched entries share an ID, DOI, or near-verbatim title—so all 5 ablations (even Title-Only) & 16-pub LOPO reach 1.0000 ± 0.0000 (OOF Train: 0.99998). The true challenge is rejecting the 27.6% unmatched entries, where flagging the lowest 25.1% top-scores yields 0.991 Precision & 0.901 Recall.", options: { fontFace: FONT, fontSize: 8.1, color: C.SLATE_900 } },
  ], { x: b.x + 0.12, y: ay + 0.04, w: leftW - 0.24, h: ah - 0.08, margin: 0, valign: "middle" });

  // Right: fig4_m3_models.png (aspect = 11.6 / 3.65 = 3.1781)
  const fig4W = 7.86, fig4H = fig4W / (11.6 / 3.65); // 2.473 in
  const fx = b.x + b.w - fig4W;
  slide.addImage({
    path: path.join(DIR, "figures", "fig4_m3_models.png"),
    x: fx, y: b.y + 0.06, w: fig4W, h: fig4H,
  });
  slide.addText("All 14 configs reach Test MRR@5 = 1.0000 across manual, auto, .bib, and \\bibitem slices; Baseline wins choice_score (0.999991) at 10.8× faster speed.", {
    x: fx, y: b.y + fig4H + 0.14, w: fig4W, h: 0.34,
    margin: 0, align: "center", fontFace: FONT, fontSize: 8.0, bold: true, color: C.SLATE_500,
  });
}

// ==================== TIER 7: 09 CONCLUSION ====================
const T7Y = T6Y + T6H + GAP, T7H = 1.36;
{
  const b = addCard(M, T7Y, FULL, T7H, "09", "Conclusion", "SYNTHESIS & OUTLOOK", "medium");
  const hw = (b.w - 0.24) / 2;
  slide.addText(makeBullets([
    ["Standout Methodological Contributions: ", "(1) Polite pipelined crawler saving 96.3% disk across 27,035 versions; (2) Deterministic CPU lexical-AST & REVTeX/\\bibitem Union-Find parser 13.9 (99.97% TeX parsed); (3) Zero-FP auto-labeler (P = 1.000) + 25-feature LTR passing 23/23 QA checks across 4 public HF datasets."],
  ], 8.4, 2.0), { x: b.x, y: b.y, w: hw, h: b.h, margin: 0, valign: "middle" });

  slide.addText(makeBullets([
    ["Honest Limitations & Future Work: ", "(1) M1's .tex/.bib-only filter leaves 2,231 (8.7%) missing_bbl versions without bibliography rows (~2h targeted .bbl re-crawl); (2) MRR@5 saturates on 8 test papers (~20 cands/paper); (3) ~25% nil-reference entries lie outside MRR (current recall 0.901 → calibrated abstention)."],
  ], 8.4, 2.0), { x: b.x + hw + 0.24, y: b.y, w: hw, h: b.h, margin: 0, valign: "middle" });
}

// Clean ZIP packaging without directory entries
pres.write({ outputType: "nodebuffer" })
  .then((buf) => JSZip.loadAsync(buf))
  .then(async (zip) => {
    const clean = new JSZip();
    for (const name of Object.keys(zip.files)) {
      if (!zip.files[name].dir) {
        clean.file(name, await zip.file(name).async("nodebuffer"), { createFolders: false });
      }
    }
    return clean.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  })
  .then((buf) => {
    fs.writeFileSync(OUT, buf);
    console.log(`Wrote ${OUT} (${buf.length.toLocaleString()} bytes)`);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
