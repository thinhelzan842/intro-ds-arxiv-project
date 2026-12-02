"""Render poster_A2_portrait.html to print-ready A2/A0 vector PDF and 2x high-res PNG via Microsoft Edge headless."""

from pathlib import Path
import shutil
import subprocess
import tempfile

POSTER_DIR = Path(__file__).resolve().parent
HTML_PATH = POSTER_DIR / "poster_A2_portrait.html"
PDF_PATH = POSTER_DIR / "poster_A2_portrait.pdf"
PNG_PATH = POSTER_DIR / "poster_A2_portrait.png"

EDGE_PATHS = [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
]
EDGE = next((p for p in EDGE_PATHS if p.is_file()), None)
if EDGE is None:
    raise FileNotFoundError("Microsoft Edge executable not found.")

uri = HTML_PATH.as_uri()

tmp1 = Path(tempfile.mkdtemp(prefix="edge_pdf_"))
tmp2 = Path(tempfile.mkdtemp(prefix="edge_png_"))
try:
    subprocess.run(
        [
            str(EDGE),
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            f"--user-data-dir={tmp1}",
            f"--print-to-pdf={PDF_PATH}",
            uri,
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        [
            str(EDGE),
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            f"--user-data-dir={tmp2}",
            "--window-size=1588,2245",
            "--force-device-scale-factor=2",
            f"--screenshot={PNG_PATH}",
            uri,
        ],
        check=True,
        capture_output=True,
    )
finally:
    shutil.rmtree(tmp1, ignore_errors=True)
    shutil.rmtree(tmp2, ignore_errors=True)

print(f"PDF: {PDF_PATH} ({PDF_PATH.stat().st_size:,} bytes)")
print(f"PNG: {PNG_PATH} ({PNG_PATH.stat().st_size:,} bytes)")
