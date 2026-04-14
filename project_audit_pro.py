#!/usr/bin/env python3
"""
project_audit_pro.py — Professional Project Auditor
A deep static analysis tool for software projects.
Detects unused files, duplicates, suspicious files, dependency graphs,
and provides a functional understanding of the project architecture.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Optional, Set, Tuple

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

VERSION = "1.0.0"

DEFAULT_IGNORE_DIRS: Set[str] = {
    # version control
    ".git",
    # JS/TS dependencies — at ANY depth
    "node_modules", ".next", ".nuxt", ".svelte-kit", ".vercel",
    # Python virtual environments — all common naming patterns
    "venv", ".venv", "env", ".env",
    "venv311", "venv_new", "venv3", "venv39", "venv310", "venv312",
    # Python caches / test caches
    "__pycache__", ".pytest_cache", ".mypy_cache", ".tox", ".eggs",
    "htmlcov", ".hypothesis",
    # build outputs
    "build", "dist", "out", "target", ".output", "outputs",
    # editor / OS
    ".idea", ".vscode", ".cache", ".DS_Store",
    # coverage
    "coverage", ".coverage",
    # this script's own output — never scan itself
    "audit_output",
}

# Patterns for virtual environment detection by folder content
# (used in collect_files for fuzzy venv detection)
VENV_INDICATORS: Set[str] = {"pyvenv.cfg", "activate", "python.exe", "python3"}

LARGE_FILE_THRESHOLD_BYTES = 10 * 1024 * 1024  # 10 MB

ENTRY_FILENAMES: Set[str] = {
    "package.json", "requirements.txt", "dockerfile", "docker-compose.yml",
    "docker-compose.yaml", ".gitignore", ".env.example", "readme.md",
    "tsconfig.json", "vite.config.ts", "vite.config.js", "next.config.js",
    "next.config.ts", "netlify.toml", "vercel.json", "nginx.conf",
    "railway.json", "pyproject.toml", "setup.py", "setup.cfg",
    "makefile", "justfile", "cargo.toml", "go.mod", "pom.xml",
    ".env", ".flake8", ".eslintrc", ".prettierrc", "babel.config.js",
    "jest.config.js", "webpack.config.js", "rollup.config.js",
    "tailwind.config.js", "tailwind.config.ts", "postcss.config.js",
    "manifest.json", "app.json",
}

ENTRY_CODE_FILENAMES: Set[str] = {
    "main.py", "app.py", "server.py", "run.py", "manage.py", "wsgi.py",
    "asgi.py", "server.js", "index.ts", "index.tsx", "index.js",
    "app.tsx", "app.ts", "app.jsx", "app.js", "main.ts", "main.tsx",
    "main.js", "index.html",
}

IMPORTANT_FOLDERS: Set[str] = {
    "routes", "controllers", "models", "middleware", "services",
    "public", "static", "assets", "migrations", "schemas",
    "interfaces", "types", "api", "handlers", "resolvers",
}

SUSPICIOUS_NAME_PATTERNS: List[re.Pattern] = [
    re.compile(r"[\s_\-\.]copy[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"[\s_\-\.]backup[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"[\s_\-\.]bak[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"[\s_\-\.]old[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"[\s_\-\.]temp[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"[\s_\-\.]tmp[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"[\s_\-\.]draft[\s_\-\.\d]", re.IGNORECASE),
    re.compile(r"\s*\(\d+\)\s*"),
    re.compile(r"_v\d+\b", re.IGNORECASE),
    re.compile(r"copy$", re.IGNORECASE),
    re.compile(r"backup$", re.IGNORECASE),
    re.compile(r"old$", re.IGNORECASE),
]

SUSPICIOUS_EXTENSIONS: Set[str] = {
    ".bak", ".tmp", ".orig", ".rej", ".swp", ".swo", ".pyc",
    ".pyo", ".log", ".lock", ".pid",
}

SUSPICIOUS_FULL_PATTERNS: List[str] = [
    r"\.js\.backup$", r"\.ts\.backup$", r"\.py\.backup$",
    r"dockerfile\.txt$", r"readme\.rd\.txt$", r"temp_patch",
    r"\.orig$", r"\.rej$",
]

CODE_EXTENSIONS: Set[str] = {
    ".py", ".js", ".ts", ".tsx", ".jsx", ".java", ".go", ".rs",
    ".c", ".cpp", ".h", ".hpp", ".cs", ".rb", ".php", ".swift",
    ".kt", ".kts", ".scala", ".r", ".jl", ".lua", ".sh", ".bash",
    ".zsh", ".fish", ".ps1", ".psm1", ".html", ".css", ".scss",
    ".sass", ".less", ".vue", ".svelte", ".astro",
}

ASSET_EXTENSIONS: Set[str] = {
    ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp",
    ".mp4", ".mp3", ".wav", ".ogg", ".woff", ".woff2", ".ttf",
    ".eot", ".otf", ".pdf", ".zip", ".tar", ".gz",
}

# Functional role keywords
ROLE_KEYWORDS: Dict[str, List[str]] = {
    "authentication": [
        "auth", "login", "logout", "signin", "signup", "register",
        "password", "token", "jwt", "oauth", "session", "credential",
        "permission", "role", "access", "verify", "refresh",
    ],
    "api_communication": [
        "api", "fetch", "axios", "request", "response", "endpoint",
        "http", "client", "rest", "graphql", "grpc", "webhook",
        "socket", "ws", "url", "route", "handler",
    ],
    "ui_rendering": [
        "component", "render", "view", "page", "screen", "layout",
        "template", "widget", "ui", "display", "modal", "form",
        "button", "input", "table", "list", "card", "header",
        "footer", "sidebar", "nav", "menu",
    ],
    "state_management": [
        "store", "state", "reducer", "action", "dispatch", "context",
        "hook", "redux", "zustand", "mobx", "recoil", "atom",
        "selector", "slice", "mutation", "getter",
    ],
    "data_processing": [
        "parse", "transform", "convert", "format", "serialize",
        "deserialize", "validate", "schema", "model", "mapper",
        "processor", "pipeline", "etl", "queue", "worker",
    ],
    "database": [
        "db", "database", "model", "schema", "migration", "query",
        "repository", "dao", "orm", "sql", "mongo", "redis",
        "postgres", "mysql", "sqlite", "collection", "entity",
    ],
    "ai_ml": [
        "ai", "ml", "model", "predict", "train", "inference",
        "embedding", "vector", "llm", "gpt", "bert", "transformer",
        "neural", "dataset", "feature", "label", "classify",
    ],
    "utility_helper": [
        "util", "helper", "utils", "tools", "common", "shared",
        "lib", "library", "constant", "config", "setting",
        "format", "string", "number", "date", "array", "object",
    ],
    "business_logic": [
        "service", "logic", "business", "domain", "rule", "policy",
        "workflow", "process", "operation", "manager", "handler",
    ],
    "testing": [
        "test", "spec", "mock", "stub", "fixture", "assert",
        "expect", "describe", "it", "jest", "pytest", "unittest",
    ],
    "configuration": [
        "config", "setting", "env", "environment", "constant",
        "option", "preference", "param", "parameter",
    ],
    "payment": [
        "payment", "pay", "stripe", "paypal", "billing", "invoice",
        "subscription", "checkout", "cart", "order", "purchase",
        "price", "charge",
    ],
    "notification": [
        "notification", "notify", "alert", "email", "sms", "push",
        "message", "inbox", "mail", "smtp",
    ],
    "file_handling": [
        "upload", "download", "file", "image", "media", "storage",
        "s3", "bucket", "blob", "attachment", "document",
    ],
    "dashboard_analytics": [
        "dashboard", "analytics", "report", "chart", "graph",
        "metric", "stat", "kpi", "insight", "visualization",
    ],
}

ARCHITECTURE_PATTERNS = {
    "mvc": {
        "required": ["model", "view", "controller"],
        "hints": ["models/", "views/", "controllers/"],
    },
    "client_server": {
        "required": ["client", "server"],
        "hints": ["frontend/", "backend/", "client/", "server/", "api/"],
    },
    "service_architecture": {
        "required": ["service"],
        "hints": ["services/", "service.py", "service.ts", "service.js"],
    },
    "monorepo": {
        "required": ["packages", "apps"],
        "hints": ["packages/", "apps/", "libs/", "workspace"],
    },
    "api_first": {
        "required": ["api", "route"],
        "hints": ["api/", "routes/", "endpoints/", "handlers/"],
    },
    "microservices": {
        "required": ["service"],
        "hints": ["docker-compose", "k8s/", "kubernetes/", "helm/", "services/"],
    },
}

# ---------------------------------------------------------------------------
# Data Structures
# ---------------------------------------------------------------------------

@dataclass
class FileInfo:
    path: Path
    relative_path: str
    extension: str
    size_bytes: int
    size_human: str
    file_hash: str
    is_code: bool
    is_asset: bool
    is_entry_like: bool
    is_suspicious: bool
    suspicious_reason: str
    likely_unused: bool
    unused_reason: str
    unused_confidence: str  # low / medium / high
    imports_out: List[str] = field(default_factory=list)
    imported_by: List[str] = field(default_factory=list)
    roles: List[str] = field(default_factory=list)
    notes: str = ""

    @property
    def imports_out_count(self) -> int:
        return len(self.imports_out)

    @property
    def imported_by_count(self) -> int:
        return len(self.imported_by)


@dataclass
class AuditResult:
    project_path: Path
    total_files: int
    code_files: int
    reference_count: int
    files: List[FileInfo]
    duplicates: Dict[str, List[str]]
    large_files: List[Tuple[str, int]]
    unused_files: List[FileInfo]
    suspicious_files: List[FileInfo]
    safe_to_delete: List[FileInfo]
    functional_overview: str
    detected_architectures: List[str]
    functional_map: Dict[str, List[str]]


# ---------------------------------------------------------------------------
# Utility Functions
# ---------------------------------------------------------------------------

def human_readable_size(size_bytes: int) -> str:
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} PB"


def compute_file_hash(path: Path) -> str:
    sha1 = hashlib.sha1()
    try:
        with open(path, "rb") as f:
            while chunk := f.read(65536):
                sha1.update(chunk)
        return sha1.hexdigest()
    except (OSError, PermissionError):
        return "UNREADABLE"


def is_text_readable(path: Path) -> bool:
    try:
        with open(path, "r", encoding="utf-8", errors="strict") as f:
            f.read(4096)
        return True
    except (UnicodeDecodeError, OSError, PermissionError):
        return False


def read_file_safe(path: Path) -> str:
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            return f.read()
    except (OSError, PermissionError):
        return ""


# ---------------------------------------------------------------------------
# File Collection
# ---------------------------------------------------------------------------

def is_venv_dir(path: Path) -> bool:
    """
    Detect virtual environment folders that may not have a standard name.
    A folder is treated as a venv if it contains pyvenv.cfg OR
    has a bin/Scripts sub-folder containing a python executable.
    """
    if (path / "pyvenv.cfg").exists():
        return True
    for scripts_dir in ("Scripts", "bin"):
        scripts = path / scripts_dir
        if scripts.is_dir():
            for py_name in ("python.exe", "python3.exe", "python", "python3"):
                if (scripts / py_name).exists():
                    return True
    return False


def collect_files(root: Path, include_generated: bool) -> List[Path]:
    """
    Recursively collect all files under root.

    When include_generated is False:
    - Prunes every directory whose name is in DEFAULT_IGNORE_DIRS at ANY depth.
    - Also fuzzy-detects unnamed virtual-environment folders (pyvenv.cfg present).
    - Skips hidden dot-directories except a small whitelist (.github, etc.).

    This correctly handles:
    - client/node_modules
    - ai-service/venv, ai-service/venv311, ai-service/venv_new
    - any deeply nested __pycache__ or .next
    """
    collected: List[Path] = []
    hidden_whitelist: Set[str] = {".github"}

    for dirpath, dirnames, filenames in os.walk(root, topdown=True):
        if not include_generated:
            current = Path(dirpath)
            filtered: List[str] = []
            for d in dirnames:
                # Skip by exact name match
                if d in DEFAULT_IGNORE_DIRS:
                    continue
                # Skip hidden dirs (except whitelist)
                if d.startswith(".") and d not in hidden_whitelist:
                    continue
                # Fuzzy venv detection — catches venv311, venv_new, myenv, etc.
                candidate = current / d
                if is_venv_dir(candidate):
                    continue
                filtered.append(d)
            dirnames[:] = filtered

        for filename in filenames:
            collected.append(Path(dirpath) / filename)

    return collected


# ---------------------------------------------------------------------------
# Import / Dependency Parsing
# ---------------------------------------------------------------------------

def extract_python_imports(content: str) -> List[str]:
    imports: List[str] = []
    patterns = [
        re.compile(r"^\s*import\s+([\w\.]+)", re.MULTILINE),
        re.compile(r"^\s*from\s+([\w\.]+)\s+import", re.MULTILINE),
    ]
    for pat in patterns:
        for match in pat.finditer(content):
            imports.append(match.group(1).strip())
    return imports


def extract_js_imports(content: str) -> List[str]:
    imports: List[str] = []
    patterns = [
        re.compile(r'import\s+.*?\s+from\s+[\'"]([^\'"]+)[\'"]', re.MULTILINE),
        re.compile(r'require\s*\(\s*[\'"]([^\'"]+)[\'"]\s*\)', re.MULTILINE),
        re.compile(r'import\s*\(\s*[\'"]([^\'"]+)[\'"]\s*\)', re.MULTILINE),
        re.compile(r'import\s+[\'"]([^\'"]+)[\'"]', re.MULTILINE),
    ]
    for pat in patterns:
        for match in pat.finditer(content):
            imports.append(match.group(1).strip())
    return imports


def resolve_python_import(
    import_str: str,
    source_file: Path,
    all_files: Set[str],
    root: Path,
) -> Optional[str]:
    # Strip leading dots (relative imports like ".", "..", ".module")
    clean = import_str.lstrip(".")
    if not clean:
        return None  # bare relative import "from . import x" — nothing to resolve

    parts = [p for p in clean.split(".") if p]
    if not parts:
        return None

    candidates: List[str] = []

    try:
        # absolute module path
        module_path = Path(*parts)
        candidates.append(str(module_path.with_suffix(".py")))
        candidates.append(str(module_path / "__init__.py"))

        # relative to source file's directory
        try:
            rel_base = source_file.parent.relative_to(root)
        except ValueError:
            rel_base = Path()

        candidates.append(str(rel_base / module_path.with_suffix(".py")))
        candidates.append(str(rel_base / module_path / "__init__.py"))
    except (TypeError, ValueError):
        return None

    for c in candidates:
        normalized = c.replace("\\", "/")
        if normalized in all_files:
            return normalized

    return None


def resolve_js_import(
    import_str: str,
    source_file: Path,
    all_files: Set[str],
    root: Path,
) -> Optional[str]:
    if not import_str.startswith("."):
        return None  # external package

    source_dir = source_file.parent
    try:
        target = (source_dir / import_str).resolve().relative_to(root.resolve())
    except (ValueError, OSError):
        return None

    base = str(target).replace("\\", "/")
    extensions_to_try = [".ts", ".tsx", ".js", ".jsx", ".vue", ".svelte"]

    candidates: List[str] = [base]
    for ext in extensions_to_try:
        candidates.append(base + ext)
        candidates.append(str(Path(base) / "index") + ext)

    for c in candidates:
        normalized = c.replace("\\", "/")
        if normalized in all_files:
            return normalized

    return None


# ---------------------------------------------------------------------------
# Role & Architecture Detection
# ---------------------------------------------------------------------------

def detect_file_roles(file_info: FileInfo, content: str) -> List[str]:
    roles: List[str] = []
    text_to_search = (
        file_info.relative_path.lower() + " " +
        content[:8000].lower()
    )

    for role, keywords in ROLE_KEYWORDS.items():
        for kw in keywords:
            if re.search(r'\b' + re.escape(kw) + r'\b', text_to_search):
                roles.append(role)
                break

    # Folder-based role hints
    path_lower = file_info.relative_path.lower().replace("\\", "/")
    if any(f"/{seg}/" in f"/{path_lower}" or path_lower.startswith(f"{seg}/")
           for seg in ["components", "ui", "views", "pages", "screens"]):
        if "ui_rendering" not in roles:
            roles.append("ui_rendering")
    if any(f"/{seg}/" in f"/{path_lower}" or path_lower.startswith(f"{seg}/")
           for seg in ["models", "schemas", "entities"]):
        if "database" not in roles:
            roles.append("database")
    if any(f"/{seg}/" in f"/{path_lower}" or path_lower.startswith(f"{seg}/")
           for seg in ["services", "service"]):
        if "business_logic" not in roles:
            roles.append("business_logic")
    if any(f"/{seg}/" in f"/{path_lower}" or path_lower.startswith(f"{seg}/")
           for seg in ["routes", "api", "endpoints", "controllers"]):
        if "api_communication" not in roles:
            roles.append("api_communication")
    if any(f"/{seg}/" in f"/{path_lower}" or path_lower.startswith(f"{seg}/")
           for seg in ["tests", "test", "__tests__", "spec"]):
        if "testing" not in roles:
            roles.append("testing")
    if any(f"/{seg}/" in f"/{path_lower}" or path_lower.startswith(f"{seg}/")
           for seg in ["store", "redux", "context", "state"]):
        if "state_management" not in roles:
            roles.append("state_management")

    return list(dict.fromkeys(roles))  # deduplicate while preserving order


def detect_architectures(
    all_files: List[FileInfo],
    root: Path,
) -> List[str]:
    detected: List[str] = []
    all_paths = " ".join(f.relative_path.lower() for f in all_files)
    all_names = " ".join(Path(f.relative_path).name.lower() for f in all_files)

    for arch, config in ARCHITECTURE_PATTERNS.items():
        hits = sum(
            1 for hint in config["hints"]
            if hint.lower() in all_paths
        )
        if hits >= 1:
            detected.append(arch)

    # Special heuristics
    has_frontend = any(
        "frontend" in f.relative_path.lower() or
        "client" in f.relative_path.lower()
        for f in all_files
    )
    has_backend = any(
        "backend" in f.relative_path.lower() or
        "server" in f.relative_path.lower()
        for f in all_files
    )
    if has_frontend and has_backend:
        if "client_server" not in detected:
            detected.append("client_server")

    # Check for test files proportion
    test_files = [f for f in all_files if "testing" in f.roles]
    if len(test_files) > 5:
        detected.append("test_driven")

    return list(dict.fromkeys(detected))


def build_functional_map(all_files: List[FileInfo]) -> Dict[str, List[str]]:
    fmap: Dict[str, List[str]] = {}
    for f in all_files:
        for role in f.roles:
            fmap.setdefault(role, []).append(f.relative_path)
    return fmap


def generate_functional_overview(
    all_files: List[FileInfo],
    architectures: List[str],
    functional_map: Dict[str, List[str]],
    root: Path,
) -> str:
    lines: List[str] = []
    lines.append(
        "> **Note**: This overview is heuristic-based. Static analysis cannot fully "
        "capture runtime behavior, dynamic imports, or complex framework magic. "
        "Treat all inferences as informed guesses, not guarantees.\n"
    )

    # Architecture summary
    if architectures:
        arch_str = ", ".join(a.replace("_", " ").title() for a in architectures)
        lines.append(f"### Detected Architecture Patterns\n\n{arch_str}\n")
    else:
        lines.append(
            "### Detected Architecture Patterns\n\n"
            "No dominant pattern detected. Project may be a script or early-stage.\n"
        )

    # Tech stack hints
    extensions = {Path(f.relative_path).suffix.lower() for f in all_files}
    stack_parts: List[str] = []
    if ".py" in extensions:
        stack_parts.append("Python")
    if {".ts", ".tsx"} & extensions:
        stack_parts.append("TypeScript")
    elif {".js", ".jsx"} & extensions:
        stack_parts.append("JavaScript")
    if ".go" in extensions:
        stack_parts.append("Go")
    if ".java" in extensions:
        stack_parts.append("Java")
    if ".rs" in extensions:
        stack_parts.append("Rust")
    if ".vue" in extensions:
        stack_parts.append("Vue.js")
    if ".svelte" in extensions:
        stack_parts.append("Svelte")
    if stack_parts:
        lines.append(f"### Detected Tech Stack\n\n{', '.join(stack_parts)}\n")

    # Config files hints
    config_files = [f for f in all_files if f.is_entry_like]
    config_names = [Path(f.relative_path).name for f in config_files[:10]]
    if config_names:
        lines.append(
            f"### Configuration & Entry Points\n\n"
            f"Found {len(config_files)} configuration/entry files including: "
            f"{', '.join(config_names)}.\n"
        )

    # Per-role breakdown
    lines.append("### Functional Component Breakdown\n")
    role_descriptions = {
        "authentication": (
            "**Authentication Layer** — Files handling login, registration, tokens, "
            "and session management."
        ),
        "api_communication": (
            "**API Communication** — Files responsible for HTTP requests, REST endpoints, "
            "GraphQL resolvers, or WebSocket connections."
        ),
        "ui_rendering": (
            "**UI Rendering** — Frontend components, pages, and views responsible for "
            "displaying content to the user."
        ),
        "state_management": (
            "**State Management** — Files managing application state, stores, reducers, "
            "or context providers."
        ),
        "data_processing": (
            "**Data Processing** — Transformation, validation, parsing, and serialization logic."
        ),
        "database": (
            "**Database Layer** — Models, schemas, migrations, queries, and ORM definitions."
        ),
        "ai_ml": (
            "**AI / ML Logic** — Machine learning models, inference, embeddings, or AI integrations."
        ),
        "utility_helper": (
            "**Utilities & Helpers** — Shared helper functions, constants, and library code."
        ),
        "business_logic": (
            "**Business Logic / Services** — Core domain logic and service-layer implementations."
        ),
        "testing": (
            "**Tests** — Unit tests, integration tests, mocks, and fixtures."
        ),
        "configuration": (
            "**Configuration** — Environment settings, constants, and runtime configuration."
        ),
        "payment": (
            "**Payment Processing** — Billing, subscription, or payment gateway integrations."
        ),
        "notification": (
            "**Notifications** — Email, SMS, push notification, or messaging logic."
        ),
        "file_handling": (
            "**File / Media Handling** — Upload, download, storage, and media processing logic."
        ),
        "dashboard_analytics": (
            "**Dashboard & Analytics** — Reporting, charting, metrics, and analytics components."
        ),
    }

    for role, files in sorted(functional_map.items(), key=lambda x: -len(x[1])):
        desc = role_descriptions.get(role, f"**{role.replace('_', ' ').title()}**")
        sample = files[:5]
        overflow = len(files) - len(sample)
        sample_str = ", ".join(f"`{f}`" for f in sample)
        if overflow > 0:
            sample_str += f" (and {overflow} more)"
        lines.append(f"{desc}\n\n→ {len(files)} file(s): {sample_str}\n")

    # Isolated files warning
    isolated = [
        f for f in all_files
        if f.is_code
        and not f.is_entry_like
        and not f.imports_out
        and not f.imported_by
        and not f.roles
    ]
    if isolated:
        lines.append(
            f"### Isolated Files ({len(isolated)} found)\n\n"
            f"These code files have no detected imports in or out and no identifiable role. "
            f"They may be orphaned, experimental, or purely standalone scripts.\n\n"
        )
        for iso in isolated[:15]:
            lines.append(f"- `{iso.relative_path}`")
        if len(isolated) > 15:
            lines.append(f"- *... and {len(isolated) - 15} more*")
        lines.append("")

    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Suspicious Detection
# ---------------------------------------------------------------------------

def check_suspicious(path: Path) -> Tuple[bool, str]:
    name = path.name
    name_no_ext = path.stem
    ext = path.suffix.lower()
    full_lower = str(path).lower().replace("\\", "/")

    if ext in SUSPICIOUS_EXTENSIONS:
        return True, f"Suspicious extension `{ext}`"

    for pat_str in SUSPICIOUS_FULL_PATTERNS:
        if re.search(pat_str, full_lower):
            return True, f"Matches suspicious file pattern `{pat_str}`"

    for pat in SUSPICIOUS_NAME_PATTERNS:
        if pat.search(name_no_ext):
            return True, f"Name contains suspicious keyword (matches `{pat.pattern}`)"

    # Detect mismatched extensions like README.md.txt
    if len(path.suffixes) >= 2:
        if path.suffixes[-1].lower() in {".txt", ".bak", ".old"}:
            return True, (
                f"Double extension `{''.join(path.suffixes)}` — may be a backup of another file"
            )

    return False, ""


# ---------------------------------------------------------------------------
# Unused File Detection
# ---------------------------------------------------------------------------

def assess_unused(
    file_info: FileInfo,
    all_code_content: Dict[str, str],
) -> Tuple[bool, str, str]:
    """
    Returns (likely_unused, reason, confidence)
    """
    rel = file_info.relative_path
    name = Path(rel).name
    stem = Path(rel).stem

    # Entry files are always kept
    if file_info.is_entry_like:
        return False, "Entry/config file — always required", "n/a"

    # If something imports it
    if file_info.imported_by:
        return False, f"Imported by {len(file_info.imported_by)} file(s)", "n/a"

    # If it has outgoing imports (it does something), might still be used
    # but not definitely — could be dead code
    if file_info.is_code:
        if not file_info.imported_by and not file_info.is_entry_like:
            folder_parts = set(Path(rel).parts[:-1])
            in_important = bool(folder_parts & IMPORTANT_FOLDERS)

            if in_important:
                return (
                    True,
                    (
                        f"No other file imports this file, though it resides in an important "
                        f"folder (`{'/ '.join(folder_parts & IMPORTANT_FOLDERS)}`). "
                        f"It may be dynamically loaded or registered at runtime."
                    ),
                    "low",
                )
            elif file_info.imports_out:
                return (
                    True,
                    (
                        f"No file imports this module, and it is not an entry file. "
                        f"It has {file_info.imports_out_count} outgoing import(s) — "
                        f"possibly dead code or a forgotten utility."
                    ),
                    "medium",
                )
            else:
                return (
                    True,
                    (
                        "No imports in or out detected. This file appears fully isolated "
                        "from the rest of the project."
                    ),
                    "high",
                )

    # Asset files — check if filename appears in any code
    if file_info.is_asset:
        combined_code = " ".join(all_code_content.values())
        if stem.lower() in combined_code.lower() or name.lower() in combined_code.lower():
            return False, "Filename referenced in project code", "n/a"
        else:
            return (
                True,
                (
                    f"Asset file `{name}` not found referenced in any code file. "
                    f"May be an orphaned asset."
                ),
                "medium",
            )

    # Non-code, non-asset, non-entry
    return (
        True,
        "File is not code, not an asset, not a recognized config, and not referenced anywhere.",
        "medium",
    )


# ---------------------------------------------------------------------------
# File Tree Generation
# ---------------------------------------------------------------------------

def generate_tree(root: Path, files: List[Path], ignore_dirs: Set[str]) -> str:
    lines: List[str] = [f"{root.name}/"]

    def walk(current: Path, prefix: str) -> None:
        try:
            entries = sorted(current.iterdir(), key=lambda p: (p.is_file(), p.name.lower()))
        except PermissionError:
            return

        entries = [
            e for e in entries
            if e.name not in ignore_dirs and not e.name.startswith(".")
            or e.name in {".gitignore", ".env.example", ".env"}
        ]

        for idx, entry in enumerate(entries):
            is_last = idx == len(entries) - 1
            connector = "└── " if is_last else "├── "
            extender = "    " if is_last else "│   "

            if entry.is_dir():
                lines.append(f"{prefix}{connector}{entry.name}/")
                walk(entry, prefix + extender)
            else:
                try:
                    size = human_readable_size(entry.stat().st_size)
                    lines.append(f"{prefix}{connector}{entry.name} ({size})")
                except OSError:
                    lines.append(f"{prefix}{connector}{entry.name}")

    walk(root, "")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Main Analysis Engine
# ---------------------------------------------------------------------------

def analyze_project(root: Path, include_generated: bool, large_threshold: int) -> AuditResult:
    print(f"\n🔍 Scanning project: {root}")

    ignore_dirs = set() if include_generated else DEFAULT_IGNORE_DIRS
    raw_files = collect_files(root, include_generated)

    print(f"   Found {len(raw_files)} files...")

    # Build quick lookup set for dependency resolution
    file_set: Set[str] = set()
    for f in raw_files:
        try:
            rel = f.relative_to(root)
            file_set.add(str(rel).replace("\\", "/"))
        except ValueError:
            pass

    # First pass: build FileInfo objects and parse imports
    file_map: Dict[str, FileInfo] = {}
    all_code_content: Dict[str, str] = {}

    print("   Analyzing files and extracting imports...")
    for fpath in raw_files:
        try:
            rel = str(fpath.relative_to(root)).replace("\\", "/")
            stat = fpath.stat()
            size = stat.st_size
        except (ValueError, OSError):
            continue

        ext = fpath.suffix.lower()
        is_code = ext in CODE_EXTENSIONS
        is_asset = ext in ASSET_EXTENSIONS
        name_lower = fpath.name.lower()

        is_entry = (
            name_lower in ENTRY_FILENAMES
            or name_lower in ENTRY_CODE_FILENAMES
            or any(part.lower() in IMPORTANT_FOLDERS for part in fpath.parts[:-1])
        )

        is_susp, susp_reason = check_suspicious(fpath)
        file_hash = compute_file_hash(fpath)

        info = FileInfo(
            path=fpath,
            relative_path=rel,
            extension=ext,
            size_bytes=size,
            size_human=human_readable_size(size),
            file_hash=file_hash,
            is_code=is_code,
            is_asset=is_asset,
            is_entry_like=is_entry,
            is_suspicious=is_susp,
            suspicious_reason=susp_reason,
            likely_unused=False,
            unused_reason="",
            unused_confidence="",
        )

        # Parse imports
        content = ""
        if is_code and is_text_readable(fpath):
            content = read_file_safe(fpath)
            all_code_content[rel] = content

            if ext == ".py":
                raw_imports = extract_python_imports(content)
                for imp in raw_imports:
                    resolved = resolve_python_import(imp, fpath, file_set, root)
                    if resolved:
                        info.imports_out.append(resolved)
            elif ext in {".js", ".ts", ".tsx", ".jsx", ".vue", ".svelte", ".astro"}:
                raw_imports = extract_js_imports(content)
                for imp in raw_imports:
                    resolved = resolve_js_import(imp, fpath, file_set, root)
                    if resolved:
                        info.imports_out.append(resolved)

        # Detect roles
        info.roles = detect_file_roles(info, content)

        file_map[rel] = info

    # Second pass: build reverse dependency graph (imported_by)
    print("   Building dependency graph...")
    for rel, info in file_map.items():
        for dep in info.imports_out:
            if dep in file_map:
                file_map[dep].imported_by.append(rel)

    # Third pass: assess unused + notes
    print("   Assessing unused files...")
    for rel, info in file_map.items():
        unused, reason, confidence = assess_unused(info, all_code_content)
        info.likely_unused = unused
        info.unused_reason = reason
        info.unused_confidence = confidence

        # Build notes
        note_parts: List[str] = []
        if info.roles:
            note_parts.append(f"Roles: {', '.join(info.roles)}")
        if info.is_entry_like:
            note_parts.append("Entry/config file")
        if info.is_suspicious:
            note_parts.append(f"Suspicious: {info.suspicious_reason}")
        info.notes = "; ".join(note_parts)

    all_files = list(file_map.values())

    # Duplicate detection
    hash_map: Dict[str, List[str]] = {}
    for info in all_files:
        if info.file_hash != "UNREADABLE":
            hash_map.setdefault(info.file_hash, []).append(info.relative_path)
    duplicates = {h: paths for h, paths in hash_map.items() if len(paths) > 1}

    # Large files
    large_files = [
        (info.relative_path, info.size_bytes)
        for info in all_files
        if info.size_bytes >= large_threshold
    ]
    large_files.sort(key=lambda x: -x[1])

    # Filtered lists
    unused_files = [f for f in all_files if f.likely_unused]
    suspicious_files = [f for f in all_files if f.is_suspicious]
    safe_to_delete = [
        f for f in all_files
        if f.likely_unused and f.unused_confidence == "high"
        and not f.is_entry_like
    ]

    # Functional analysis
    print("   Performing functional analysis...")
    architectures = detect_architectures(all_files, root)
    functional_map = build_functional_map(all_files)
    functional_overview = generate_functional_overview(
        all_files, architectures, functional_map, root
    )

    reference_count = sum(len(f.imports_out) for f in all_files)
    code_files = sum(1 for f in all_files if f.is_code)

    return AuditResult(
        project_path=root,
        total_files=len(all_files),
        code_files=code_files,
        reference_count=reference_count,
        files=all_files,
        duplicates=duplicates,
        large_files=large_files,
        unused_files=unused_files,
        suspicious_files=suspicious_files,
        safe_to_delete=safe_to_delete,
        functional_overview=functional_overview,
        detected_architectures=architectures,
        functional_map=functional_map,
    )


# ---------------------------------------------------------------------------
# Output Generators
# ---------------------------------------------------------------------------

def write_tree(result: AuditResult, output_dir: Path, ignore_dirs: Set[str]) -> None:
    tree_path = output_dir / "project_tree.txt"
    tree_content = generate_tree(result.project_path, [], ignore_dirs)
    tree_path.write_text(tree_content, encoding="utf-8")
    print(f"   ✔ project_tree.txt")


def write_json(result: AuditResult, output_dir: Path) -> None:
    json_path = output_dir / "project_audit.json"

    def file_to_dict(f: FileInfo) -> dict:
        return {
            "path": f.relative_path,
            "extension": f.extension,
            "size_bytes": f.size_bytes,
            "size_human": f.size_human,
            "file_hash": f.file_hash,
            "is_code": f.is_code,
            "is_asset": f.is_asset,
            "is_entry_like": f.is_entry_like,
            "is_suspicious": f.is_suspicious,
            "suspicious_reason": f.suspicious_reason,
            "likely_unused": f.likely_unused,
            "unused_reason": f.unused_reason,
            "unused_confidence": f.unused_confidence,
            "imports_out": f.imports_out,
            "imported_by": f.imported_by,
            "roles": f.roles,
            "notes": f.notes,
        }

    payload = {
        "summary": {
            "project_path": str(result.project_path),
            "total_files": result.total_files,
            "code_files": result.code_files,
            "reference_count": result.reference_count,
            "duplicate_groups": len(result.duplicates),
            "large_files_count": len(result.large_files),
            "suspicious_files_count": len(result.suspicious_files),
            "unused_files_count": len(result.unused_files),
            "safe_to_delete_count": len(result.safe_to_delete),
            "detected_architectures": result.detected_architectures,
        },
        "files": [file_to_dict(f) for f in result.files],
        "dependency_graph": {
            f.relative_path: {
                "imports_out": f.imports_out,
                "imported_by": f.imported_by,
            }
            for f in result.files
            if f.is_code
        },
        "duplicates": result.duplicates,
        "large_files": [
            {"path": p, "size_bytes": s, "size_human": human_readable_size(s)}
            for p, s in result.large_files
        ],
        "unused_files": [
            {
                "path": f.relative_path,
                "reason": f.unused_reason,
                "confidence": f.unused_confidence,
            }
            for f in result.unused_files
        ],
        "suspicious_files": [
            {"path": f.relative_path, "reason": f.suspicious_reason}
            for f in result.suspicious_files
        ],
        "safe_to_delete": [
            {
                "path": f.relative_path,
                "reason": f.unused_reason,
                "confidence": f.unused_confidence,
            }
            for f in result.safe_to_delete
        ],
        "functional_map": result.functional_map,
    }

    with open(json_path, "w", encoding="utf-8") as fp:
        json.dump(payload, fp, indent=2, ensure_ascii=False)
    print(f"   ✔ project_audit.json")


def write_csv(result: AuditResult, output_dir: Path) -> None:
    csv_path = output_dir / "project_audit.csv"
    fieldnames = [
        "path", "extension", "size_bytes", "size_human",
        "is_code", "is_asset", "is_entry_like", "is_suspicious",
        "suspicious_reason", "likely_unused", "unused_confidence",
        "imports_out_count", "imported_by_count", "roles", "notes",
    ]
    with open(csv_path, "w", newline="", encoding="utf-8") as fp:
        writer = csv.DictWriter(fp, fieldnames=fieldnames)
        writer.writeheader()
        for f in result.files:
            writer.writerow({
                "path": f.relative_path,
                "extension": f.extension,
                "size_bytes": f.size_bytes,
                "size_human": f.size_human,
                "is_code": f.is_code,
                "is_asset": f.is_asset,
                "is_entry_like": f.is_entry_like,
                "is_suspicious": f.is_suspicious,
                "suspicious_reason": f.suspicious_reason,
                "likely_unused": f.likely_unused,
                "unused_confidence": f.unused_confidence,
                "imports_out_count": f.imports_out_count,
                "imported_by_count": f.imported_by_count,
                "roles": ", ".join(f.roles),
                "notes": f.notes,
            })
    print(f"   ✔ project_audit.csv")


def write_markdown(result: AuditResult, output_dir: Path) -> None:
    md_path = output_dir / "project_audit_report.md"
    lines: List[str] = []

    def h(level: int, text: str) -> str:
        return f"{'#' * level} {text}"

    def badge(label: str, value: int, color: str = "") -> str:
        return f"**{label}:** `{value}`"

    lines.append(h(1, "🔎 Project Audit Report"))
    lines.append(f"\n**Project:** `{result.project_path}`\n")
    lines.append("---\n")

    # Summary
    lines.append(h(2, "📊 Summary"))
    lines.append("")
    lines.append(f"| Metric | Value |")
    lines.append(f"|--------|-------|")
    lines.append(f"| Total Files | {result.total_files} |")
    lines.append(f"| Code Files | {result.code_files} |")
    lines.append(f"| References Found | {result.reference_count} |")
    lines.append(f"| Duplicate Groups | {len(result.duplicates)} |")
    lines.append(f"| Large Files (>10MB) | {len(result.large_files)} |")
    lines.append(f"| Suspicious Files | {len(result.suspicious_files)} |")
    lines.append(f"| Likely Unused Files | {len(result.unused_files)} |")
    lines.append(f"| Safe-to-Delete Candidates | {len(result.safe_to_delete)} |")
    if result.detected_architectures:
        arch = ", ".join(a.replace("_", " ").title() for a in result.detected_architectures)
        lines.append(f"| Detected Architecture | {arch} |")
    lines.append("")

    # Functional Overview
    lines.append(h(2, "🧠 Functional Overview"))
    lines.append("")
    lines.append(result.functional_overview)
    lines.append("")

    # Folder Tree
    lines.append(h(2, "📁 Folder Tree"))
    lines.append("")
    lines.append("```")
    tree_file = output_dir / "project_tree.txt"
    if tree_file.exists():
        lines.append(tree_file.read_text(encoding="utf-8"))
    lines.append("```")
    lines.append("")

    # Likely Unused Files
    lines.append(h(2, "🗑️ Likely Unused Files"))
    lines.append("")
    if result.unused_files:
        lines.append(
            "These files were not found to be imported, referenced, or recognized as essential.\n"
        )
        lines.append("| File | Confidence | Reason |")
        lines.append("|------|-----------|--------|")
        for f in sorted(result.unused_files, key=lambda x: x.unused_confidence, reverse=True):
            conf_emoji = {"high": "🔴", "medium": "🟡", "low": "🟢"}.get(
                f.unused_confidence, "⚪"
            )
            reason_escaped = f.unused_reason.replace("|", "\\|")
            lines.append(
                f"| `{f.relative_path}` | {conf_emoji} {f.unused_confidence} | {reason_escaped} |"
            )
    else:
        lines.append("No likely unused files detected.")
    lines.append("")

    # Safe to Delete
    lines.append(h(2, "✅ Safe-to-Delete Candidates"))
    lines.append("")
    lines.append(
        "> ⚠️ **Caution**: These files are flagged with *high confidence* as unused, "
        "but always review before deletion. Dynamic imports, framework conventions, "
        "or runtime loading may not be captured by static analysis.\n"
    )
    if result.safe_to_delete:
        for f in result.safe_to_delete:
            lines.append(f"- `{f.relative_path}`")
            lines.append(f"  - **Reason:** {f.unused_reason}")
            lines.append(f"  - **Confidence:** {f.unused_confidence}")
    else:
        lines.append("No high-confidence deletion candidates found.")
    lines.append("")

    # Suspicious Files
    lines.append(h(2, "⚠️ Suspicious Files"))
    lines.append("")
    if result.suspicious_files:
        lines.append("| File | Reason |")
        lines.append("|------|--------|")
        for f in result.suspicious_files:
            reason_escaped = f.suspicious_reason.replace("|", "\\|")
            lines.append(f"| `{f.relative_path}` | {reason_escaped} |")
    else:
        lines.append("No suspicious files detected.")
    lines.append("")

    # Large Files
    lines.append(h(2, "📦 Large Files"))
    lines.append("")
    if result.large_files:
        lines.append("| File | Size |")
        lines.append("|------|------|")
        for path, size in result.large_files:
            lines.append(f"| `{path}` | {human_readable_size(size)} |")
    else:
        lines.append("No files exceed the large-file threshold (10 MB).")
    lines.append("")

    # Duplicate Files
    lines.append(h(2, "🧬 Duplicate Files"))
    lines.append("")
    if result.duplicates:
        for i, (file_hash, paths) in enumerate(result.duplicates.items(), 1):
            lines.append(f"**Group {i}** (hash: `{file_hash[:12]}...`)")
            for p in paths:
                lines.append(f"- `{p}`")
            lines.append("")
    else:
        lines.append("No duplicate files detected.")
    lines.append("")

    # Dependency Overview
    lines.append(h(2, "🔗 Dependency Overview"))
    lines.append("")
    code_files = [f for f in result.files if f.is_code]
    if code_files:
        for f in sorted(code_files, key=lambda x: -x.imported_by_count):
            if not f.imports_out and not f.imported_by:
                continue
            entry_tag = " 🔑" if f.is_entry_like else ""
            lines.append(f"### `{f.relative_path}`{entry_tag}")
            if f.roles:
                lines.append(f"**Roles:** {', '.join(f.roles)}")
            if f.imports_out:
                lines.append(f"**Imports ({len(f.imports_out)}):**")
                for imp in f.imports_out[:10]:
                    lines.append(f"  - `{imp}`")
                if len(f.imports_out) > 10:
                    lines.append(f"  - *... {len(f.imports_out) - 10} more*")
            if f.imported_by:
                lines.append(f"**Imported by ({len(f.imported_by)}):**")
                for imp in f.imported_by[:10]:
                    lines.append(f"  - `{imp}`")
                if len(f.imported_by) > 10:
                    lines.append(f"  - *... {len(f.imported_by) - 10} more*")
            if f.notes:
                lines.append(f"**Notes:** {f.notes}")
            lines.append("")
    else:
        lines.append("No code files with dependencies found.")
    lines.append("")

    # Limitations
    lines.append(h(2, "⚠️ Analysis Limitations"))
    lines.append("")
    lines.append(
        "This audit is based entirely on **static analysis** and heuristics. "
        "The following scenarios may not be fully captured:\n"
    )
    limitations = [
        "Dynamic `require()` or `import()` calls with variable paths",
        "Files loaded via configuration or plugin systems (e.g., webpack resolvers, pytest plugins)",
        "Assets or templates referenced from databases or CMS systems",
        "Framework-specific conventions (e.g., Next.js `pages/`, Django URL routing)",
        "Circular dependencies or complex module federation setups",
        "Files generated or consumed at runtime (e.g., compiled outputs, migrations)",
        "Test fixtures or seed data not directly imported",
        "Monorepo cross-package references not resolved to local paths",
    ]
    for lim in limitations:
        lines.append(f"- {lim}")
    lines.append("")
    lines.append(
        "> **Always review before deleting any file.** When in doubt, move to a "
        "`_archived/` folder and verify the project still works before permanent deletion."
    )
    lines.append("")

    md_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"   ✔ project_audit_report.md")


# ---------------------------------------------------------------------------
# Console Summary
# ---------------------------------------------------------------------------

def print_console_summary(result: AuditResult, output_dir: Path) -> None:
    sep = "─" * 60
    print(f"\n{sep}")
    print(f"  ✅ AUDIT COMPLETE — project_audit_pro v{VERSION}")
    print(sep)
    print(f"  📁 Project Path   : {result.project_path}")
    print(f"  📂 Output Folder  : {output_dir}")
    print(sep)
    print(f"  📄 Total Files    : {result.total_files}")
    print(f"  💻 Code Files     : {result.code_files}")
    print(f"  🔗 References     : {result.reference_count}")
    print(sep)
    print(f"  🗑️  Likely Unused  : {len(result.unused_files)}")
    print(f"  ✅ Safe to Delete : {len(result.safe_to_delete)}")
    print(f"  ⚠️  Suspicious     : {len(result.suspicious_files)}")
    print(f"  🧬 Dup Groups     : {len(result.duplicates)}")
    print(f"  📦 Large Files    : {len(result.large_files)}")
    if result.detected_architectures:
        arch = ", ".join(a.replace("_", " ").title() for a in result.detected_architectures)
        print(f"  🏗️  Architecture  : {arch}")
    print(sep)
    print(f"  📘 Full report    : {output_dir / 'project_audit_report.md'}")
    print(f"  📊 CSV            : {output_dir / 'project_audit.csv'}")
    print(f"  🗃️  JSON           : {output_dir / 'project_audit.json'}")
    print(f"  🌲 Tree           : {output_dir / 'project_tree.txt'}")
    print(sep)
    print()


# ---------------------------------------------------------------------------
# CLI Entry Point
# ---------------------------------------------------------------------------

def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="project_audit_pro",
        description=(
            f"project_audit_pro v{VERSION} — Professional Project Auditor\n"
            "Deep static analysis: unused files, duplicates, dependencies, "
            "functional architecture understanding."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "project_path",
        nargs="?",
        default=None,
        help="Path to the project folder (default: current directory)",
    )
    parser.add_argument(
        "--include-generated",
        action="store_true",
        default=False,
        help="Include generated/dependency folders (node_modules, venv, etc.)",
    )
    parser.add_argument(
        "--output-dir",
        default=None,
        help="Custom output directory (default: <project_path>/audit_output)",
    )
    parser.add_argument(
        "--large-file-mb",
        type=float,
        default=10.0,
        help="Threshold in MB for large file detection (default: 10)",
    )
    return parser


def main() -> None:
    parser = build_arg_parser()
    args = parser.parse_args()

    # Resolve project path
    if args.project_path:
        project_path = Path(args.project_path).resolve()
    else:
        project_path = Path.cwd()

    if not project_path.exists():
        print(f"❌ Error: Path does not exist: {project_path}", file=sys.stderr)
        sys.exit(1)

    if not project_path.is_dir():
        print(f"❌ Error: Path is not a directory: {project_path}", file=sys.stderr)
        sys.exit(1)

    # Resolve output directory
    if args.output_dir:
        output_dir = Path(args.output_dir).resolve()
    else:
        output_dir = project_path / "audit_output"

    output_dir.mkdir(parents=True, exist_ok=True)

    large_threshold = int(args.large_file_mb * 1024 * 1024)
    ignore_dirs = set() if args.include_generated else DEFAULT_IGNORE_DIRS

    # Run analysis
    result = analyze_project(project_path, args.include_generated, large_threshold)

    # Write outputs
    print(f"\n📝 Writing output files to: {output_dir}")
    write_tree(result, output_dir, ignore_dirs)
    write_json(result, output_dir)
    write_csv(result, output_dir)
    write_markdown(result, output_dir)

    print_console_summary(result, output_dir)


if __name__ == "__main__":
    main()