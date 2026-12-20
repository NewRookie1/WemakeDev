"""Build an AWS Lambda .zip deployment package for the AI engine.

pip cross-downloads manylinux wheels for Lambda's managed Python 3.12
(x86_64, Amazon Linux 2023 / glibc 2.34) runtime on this Windows host,
copies the app source next to them, and zips everything with
lambda_handler.py at the archive root (handler: lambda_handler.handler).

Only runtime dependencies are packaged: migration/dev-only packages and
heavy local-dev extras are filtered out (see filtered_requirements), and
secrets never enter the zip (.env is not copied).

Usage:
    python services/ai-engine/build_lambda_zip.py

Output:
    services/ai-engine/dist/ai-engine-lambda.zip
"""

import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKG = HERE / "build" / "lambda_pkg"
DIST = HERE / "dist"
ZIP = DIST / "ai-engine-lambda.zip"
REQUIREMENTS = HERE / "requirements.txt"
FILTERED_REQ = HERE / "build" / "lambda_requirements.txt"

# Lambda runtime = Amazon Linux 2023 (glibc 2.34). List every ABI level we
# may need so pip accepts wheels tagged manylinux_2_17 .. _2_34 (bcrypt and
# cryptography ship _2_34-only wheels; numpy/_sqlalchemy ship _2_17+_2_28).
PLATFORMS = [
    "manylinux_2_34_x86_64",
    "manylinux_2_28_x86_64",
    "manylinux2014_x86_64",  # == manylinux_2_17_x86_64
    "linux_x86_64",
]

# Runtime source: everything the app imports at request time. Excludes
# tests, static demo frontend, alembic (migrations run elsewhere),
# start scripts, docs and env files (secrets never go in the zip).
COPY_DIRS = ["app", "api", "auth", "core", "database", "middleware", "ml",
             "models", "services"]
COPY_FILES = ["lambda_handler.py"]
EXCLUDE_DIR_NAMES = {"__pycache__", ".pytest_cache", ".mypy_cache"}
EXCLUDE_SUFFIXES = {".pyc", ".pyo", ".log"}

# Packages that must NOT end up in the package (checked after install).
BANNED = ["alembic", "psycopg2", "cryptography", "networkx"]


def run(cmd: list[str]) -> None:
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True, cwd=HERE)


def _pkg_name(line: str) -> str:
    return re.split(r"[\[<>=!; \t]", line, 1)[0].lower()


def filtered_requirements() -> Path:
    """requirements.txt minus what the Lambda runtime never imports.

    - alembic / psycopg2-binary: migrations run from a dev machine
      (the alembic/ directory isn't packaged either; nothing imports
      psycopg2 at runtime - DATABASE_URL_SYNC is alembic-only).
    - uvicorn[standard] -> uvicorn: the extras (httptools, watchfiles,
      websockets, pyyaml) only speed up local dev; app/main.py needs
      just uvicorn's ProxyHeadersMiddleware.
    - python-jose[cryptography] -> python-jose: JWT is HS256 only;
      every jose cryptography import is guarded (verified with an
      import-blocking test) and passlib/bcrypt doesn't need it.
    """
    drop = {"alembic", "psycopg2-binary", "networkx"}
    rewrite = {
        "uvicorn": "uvicorn>=0.29.0",
        "python-jose": "python-jose>=3.3.0",
    }
    out: list[str] = []
    for raw in REQUIREMENTS.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        name = _pkg_name(line)
        if name in drop:
            continue
        out.append(rewrite.get(name, line))
    FILTERED_REQ.parent.mkdir(parents=True, exist_ok=True)
    FILTERED_REQ.write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"runtime-only requirements -> {FILTERED_REQ.relative_to(HERE)}")
    for name in sorted(drop):
        print(f"  dropped: {name}")
    return FILTERED_REQ


def main() -> int:
    # 1. Dependencies -> PKG (cross-install for Lambda's platform)
    if PKG.exists():
        shutil.rmtree(PKG)
    PKG.mkdir(parents=True)
    # pip accepts --platform repeatedly: every ABI level the wheel may be
    # tagged with, so cross-resolution succeeds.
    cmd = [sys.executable, "-m", "pip", "install", "--no-cache-dir"]
    for p in PLATFORMS:
        cmd += ["--platform", p]
    cmd += [
        "--python-version", "3.12",
        "--implementation", "cp",
        "--abi", "cp312",
        "--only-binary", ":all:",
        "--target", str(PKG),
        "-r", str(filtered_requirements()),
    ]
    run(cmd)

    # 2. App source -> PKG
    for d in COPY_DIRS:
        src = HERE / d
        if not src.is_dir():
            print(f"!! missing dir skipped: {d}")
            continue
        shutil.copytree(
            src, PKG / d,
            ignore=shutil.ignore_patterns(*EXCLUDE_DIR_NAMES, "*.md"),
        )
    for f in COPY_FILES:
        shutil.copy2(HERE / f, PKG / f)

    # strip bytecode / caches from the copied tree
    for p in PKG.rglob("*"):
        if p.suffix in EXCLUDE_SUFFIXES or p.name in EXCLUDE_DIR_NAMES:
            if p.is_file():
                p.unlink()
            elif p.is_dir():
                shutil.rmtree(p, ignore_errors=True)

    # 3. Sanity: the handler and its imports must be present, and the
    #    filtered-out packages must really be gone.
    for required in ["lambda_handler.py", "app/main.py", "app/config.py",
                     "ml/triage_engine.py", "mangum/__init__.py",
                     "numpy/__init__.py"]:
        if not (PKG / required).exists():
            print(f"!! MISSING from package: {required}")
            return 1
    for banned in BANNED:
        if (PKG / banned).exists():
            print(f"!! should have been filtered out: {banned}")
            return 1

    # 4. Zip (root = lambda_handler.py, so handler is lambda_handler.handler)
    DIST.mkdir(exist_ok=True)
    if ZIP.exists():
        ZIP.unlink()
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(PKG.rglob("*")):
            if p.is_file():
                z.write(p, p.relative_to(PKG).as_posix())

    size_mb = ZIP.stat().st_size / (1024 * 1024)
    n = sum(1 for _ in zipfile.ZipFile(ZIP).infolist())
    print(f"\nOK  {ZIP}")
    print(f"    {size_mb:.1f} MB zipped, {n} files")
    if size_mb > 50:
        print("    NOTE: >50 MB - upload via S3 in the Lambda console instead of direct .zip")
    # The unpacked tree is pure intermediate output (rebuilt from scratch on
    # every run, pip uses --no-cache-dir) - drop it to keep the repo small.
    shutil.rmtree(PKG, ignore_errors=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
