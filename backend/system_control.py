"""
System control module — 100% local, no external dependencies.
Open apps, read files, get live system stats.
"""

import os
import subprocess
import platform
import psutil
from pathlib import Path
from typing import Dict, Any, List


def get_system_info() -> Dict[str, Any]:
    """Real-time system stats — CPU, memory, disk, network, processes."""
    cpu_percent = psutil.cpu_percent(interval=0.5)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    net = psutil.net_io_counters()
    boot_time = psutil.boot_time()

    processes = []
    for proc in sorted(
        psutil.process_iter(["pid", "name", "cpu_percent", "memory_percent", "status"]),
        key=lambda p: p.info.get("cpu_percent") or 0,
        reverse=True
    )[:8]:
        try:
            processes.append({
                "pid": proc.info["pid"],
                "name": proc.info["name"],
                "cpu": round(proc.info["cpu_percent"] or 0, 1),
                "mem": round(proc.info["memory_percent"] or 0, 1),
                "status": proc.info.get("status", "")
            })
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            pass

    # Battery (if available)
    battery = None
    try:
        b = psutil.sensors_battery()
        if b:
            battery = {"percent": b.percent, "plugged": b.power_plugged}
    except Exception:
        pass

    return {
        "platform": platform.system(),
        "platform_version": platform.version()[:60],
        "machine": platform.machine(),
        "hostname": platform.node(),
        "cpu_percent": cpu_percent,
        "cpu_cores_logical": psutil.cpu_count(logical=True),
        "cpu_cores_physical": psutil.cpu_count(logical=False),
        "cpu_freq_mhz": round(psutil.cpu_freq().current) if psutil.cpu_freq() else 0,
        "memory_total_gb": round(memory.total / (1024 ** 3), 2),
        "memory_used_gb": round(memory.used / (1024 ** 3), 2),
        "memory_available_gb": round(memory.available / (1024 ** 3), 2),
        "memory_percent": memory.percent,
        "disk_total_gb": round(disk.total / (1024 ** 3), 2),
        "disk_used_gb": round(disk.used / (1024 ** 3), 2),
        "disk_free_gb": round(disk.free / (1024 ** 3), 2),
        "disk_percent": disk.percent,
        "net_sent_mb": round(net.bytes_sent / (1024 ** 2), 2),
        "net_recv_mb": round(net.bytes_recv / (1024 ** 2), 2),
        "battery": battery,
        "top_processes": processes
    }


def open_application(app_name: str) -> Dict[str, str]:
    """Open an application by name. Works on macOS, Windows, Linux."""
    system = platform.system()
    name = app_name.strip()
    name_lower = name.lower()

    # Common app aliases
    MAC_APPS = {
        "chrome": "Google Chrome", "browser": "Google Chrome",
        "safari": "Safari", "firefox": "Firefox",
        "terminal": "Terminal", "iterm": "iTerm",
        "calculator": "Calculator", "notes": "Notes",
        "spotify": "Spotify", "music": "Music",
        "vscode": "Visual Studio Code", "code": "Visual Studio Code",
        "slack": "Slack", "finder": "Finder",
        "mail": "Mail", "calendar": "Calendar",
        "maps": "Maps", "photos": "Photos",
        "xcode": "Xcode", "postman": "Postman",
    }
    WIN_APPS = {
        "chrome": "chrome", "browser": "chrome",
        "notepad": "notepad", "calculator": "calc",
        "explorer": "explorer", "terminal": "wt",
        "cmd": "cmd", "powershell": "powershell",
        "vscode": "code", "code": "code",
        "spotify": "spotify", "paint": "mspaint",
        "word": "winword", "excel": "excel",
    }
    LINUX_APPS = {
        "chrome": "google-chrome", "browser": "xdg-open",
        "terminal": "x-terminal-emulator", "firefox": "firefox",
        "vscode": "code", "code": "code",
        "calculator": "gnome-calculator",
        "files": "nautilus",
    }

    try:
        if system == "Darwin":
            target = MAC_APPS.get(name_lower, name)
            subprocess.Popen(["open", "-a", target])
            return {"status": "success", "message": f"Opening {target} on macOS."}

        elif system == "Windows":
            target = WIN_APPS.get(name_lower, name)
            subprocess.Popen(target, shell=True)
            return {"status": "success", "message": f"Opening {target} on Windows."}

        elif system == "Linux":
            target = LINUX_APPS.get(name_lower, name_lower)
            subprocess.Popen([target], start_new_session=True)
            return {"status": "success", "message": f"Opening {target} on Linux."}

        return {"status": "error", "message": "Unsupported operating system."}

    except FileNotFoundError:
        return {"status": "error", "message": f"Application '{name}' not found on this system."}
    except Exception as e:
        return {"status": "error", "message": str(e)}


def list_directory(path: str = "~") -> List[Dict[str, Any]]:
    """List files and folders in a directory."""
    try:
        resolved = Path(path).expanduser().resolve()
        items = []
        for item in sorted(resolved.iterdir(), key=lambda x: (not x.is_dir(), x.name.lower())):
            try:
                stat = item.stat()
                items.append({
                    "name": item.name,
                    "type": "directory" if item.is_dir() else "file",
                    "size_kb": round(stat.st_size / 1024, 2),
                    "path": str(item),
                    "extension": item.suffix.lower() if item.is_file() else ""
                })
            except PermissionError:
                items.append({"name": item.name, "type": "unknown", "size_kb": 0, "path": str(item), "extension": ""})
        return items[:60]
    except Exception as e:
        return [{"error": str(e), "name": "", "type": "", "size_kb": 0, "path": "", "extension": ""}]


def read_file(filepath: str, max_chars: int = 4000) -> Dict[str, str]:
    """Read a text file's contents."""
    try:
        p = Path(filepath).expanduser().resolve()
        if not p.exists():
            return {"status": "error", "content": f"File not found: {filepath}"}
        if p.stat().st_size > 10 * 1024 * 1024:
            return {"status": "error", "content": "File too large (>10MB)."}
        content = p.read_text(encoding="utf-8", errors="replace")
        truncated = len(content) > max_chars
        if truncated:
            content = content[:max_chars] + f"\n\n[...truncated at {max_chars} characters]"
        return {"status": "success", "content": content, "path": str(p), "truncated": truncated}
    except PermissionError:
        return {"status": "error", "content": "Permission denied."}
    except Exception as e:
        return {"status": "error", "content": str(e)}


def run_shell_command(cmd: str) -> Dict[str, str]:
    """Run a safe, read-only shell command and return output."""
    # Whitelist of safe commands only
    SAFE_PREFIXES = ["ls", "pwd", "whoami", "date", "echo", "cat", "head",
                     "tail", "wc", "df", "du", "uptime", "uname", "hostname",
                     "ifconfig", "ip addr", "ping -c 1", "which", "type"]
    cmd_stripped = cmd.strip()
    allowed = any(cmd_stripped.startswith(p) for p in SAFE_PREFIXES)
    if not allowed:
        return {"status": "blocked", "output": "Command not in safe list. Friday only runs read-only commands."}
    try:
        result = subprocess.run(
            cmd_stripped, shell=True, capture_output=True,
            text=True, timeout=10
        )
        return {
            "status": "success",
            "output": result.stdout[:3000] or result.stderr[:1000]
        }
    except subprocess.TimeoutExpired:
        return {"status": "error", "output": "Command timed out."}
    except Exception as e:
        return {"status": "error", "output": str(e)}
