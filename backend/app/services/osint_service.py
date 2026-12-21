import re
import shutil
import subprocess

from ..config import settings


EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def tools_status() -> dict:
    return {
        "Holehe": {"status": "available" if shutil.which("holehe") else "not_installed"},
        "Sherlock": {"status": "pending"},
        "theHarvester": {"status": "pending"},
        "VirusTotal": {"status": "pending_configuration"},
        "AbuseIPDB": {"status": "pending_configuration"},
    }


def run_holehe(email: str) -> dict:
    if not EMAIL_PATTERN.fullmatch(email):
        raise ValueError("Invalid email address")
    executable = shutil.which("holehe")
    if not executable:
        return {
            "tool": "Holehe",
            "status": "not_available",
            "message": "Holehe is not installed or not available in the server PATH.",
        }

    try:
        # Fixed executable and arguments only: never use shell=True or user-supplied command fragments.
        completed = subprocess.run(
            [executable, email],
            capture_output=True,
            text=True,
            timeout=max(1, settings.osint_timeout_seconds),
            check=False,
        )
    except subprocess.TimeoutExpired:
        return {"tool": "Holehe", "status": "timeout", "message": "Holehe exceeded the configured time limit."}

    return {
        "tool": "Holehe",
        "status": "completed" if completed.returncode == 0 else "error",
        "exit_code": completed.returncode,
        "stdout": completed.stdout[:10000],
        "stderr": completed.stderr[:2000],
    }
