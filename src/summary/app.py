"""
BakauRadar — AI Summary Lambda
Uses kiro-cli (headless mode) with KIRO_API_KEY to generate mangrove assessment
narrative summaries.  Falls back to Groq if kiro-cli is unavailable.

Runtime: python3.12 (Lambda)
kiro-cli binary: packaged by Makefile during sam build
"""

import json
import os
import subprocess
import stat
import tempfile
import urllib.error
import urllib.request

KIRO_CLI = "/var/task/kiro-cli"   # bundled by Makefile
HOME_DIR = "/tmp/kiro-home"       # writable home for kiro config


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _ensure_home():
    os.makedirs(HOME_DIR, exist_ok=True)
    os.makedirs(os.path.join(HOME_DIR, ".kiro"), exist_ok=True)


def _make_env():
    env = dict(os.environ)
    env["HOME"] = HOME_DIR
    env["KIRO_API_KEY"] = os.environ.get("KIRO_API_KEY", "")
    # Suppress any interactive prompts
    env["CI"] = "true"
    env.setdefault("PATH", "/usr/local/bin:/usr/bin:/bin")
    return env


def _run_kiro(prompt: str) -> str:
    """Run kiro-cli --no-interactive and return stdout."""
    if not os.path.exists(KIRO_CLI):
        raise FileNotFoundError(f"kiro-cli binary not found at {KIRO_CLI}")

    # Ensure executable
    if not os.access(KIRO_CLI, os.X_OK):
        os.chmod(KIRO_CLI, stat.S_IRWXU | stat.S_IRGRP | stat.S_IXGRP)

    _ensure_home()

    # Write prompt to a temp file to avoid shell-quoting issues
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt",
                                     dir="/tmp", delete=False) as f:
        f.write(prompt)
        prompt_file = f.name

    try:
        result = subprocess.run(
            [KIRO_CLI, "chat", "--no-interactive", f"@{prompt_file}"],
            env=_make_env(),
            capture_output=True,
            text=True,
            timeout=50,
        )
        # kiro-cli exits 0 on success
        if result.returncode != 0:
            raise RuntimeError(
                f"kiro-cli exit {result.returncode}: {result.stderr.strip()[:300]}"
            )
        output = result.stdout.strip()
        if not output:
            raise ValueError("kiro-cli returned empty output")
        return output
    finally:
        os.unlink(prompt_file)


def _run_groq_fallback(prompt: str) -> tuple[str, str]:
    """Call Groq as fallback if kiro-cli fails."""
    groq_key = os.environ.get("GROQ_API_KEY", "")
    if not groq_key:
        raise EnvironmentError("GROQ_API_KEY not configured for fallback")

    payload = json.dumps({
        "model": "llama-3.3-70b-versatile",
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 1024,
        "temperature": 0.4,
    }).encode()

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=payload,
        headers={
            "Authorization": f"Bearer {groq_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read())
    text = data["choices"][0]["message"]["content"]
    if not text:
        raise ValueError("Groq returned empty response")
    return text, "Groq — Llama 3.3 70B (fallback)"


# ─── CORS headers ─────────────────────────────────────────────────────────────

CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
}


def _ok(body: dict) -> dict:
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json", **CORS},
        "body": json.dumps(body),
    }


def _err(code: int, msg: str) -> dict:
    return {
        "statusCode": code,
        "headers": {"Content-Type": "application/json", **CORS},
        "body": json.dumps({"error": msg}),
    }


# ─── Handler ──────────────────────────────────────────────────────────────────

def handler(event: dict, _context) -> dict:
    # Handle CORS preflight
    if event.get("httpMethod") == "OPTIONS":
        return {"statusCode": 200, "headers": CORS, "body": ""}

    # Parse body
    try:
        body = json.loads(event.get("body") or "{}")
        prompt = body.get("prompt", "").strip()
    except (json.JSONDecodeError, TypeError):
        return _err(400, "Invalid JSON body")

    if not prompt:
        return _err(400, "prompt field is required")

    # Try Kiro first
    try:
        text = _run_kiro(prompt)
        return _ok({"text": text, "provider": "Kiro"})
    except Exception as kiro_err:
        kiro_error_msg = str(kiro_err)

    # Fallback: Groq
    try:
        text, provider = _run_groq_fallback(prompt)
        return _ok({
            "text": text,
            "provider": provider,
            "kiro_error": kiro_error_msg,
        })
    except Exception as groq_err:
        return _err(500, f"All providers failed. Kiro: {kiro_error_msg} | Groq: {groq_err}")
