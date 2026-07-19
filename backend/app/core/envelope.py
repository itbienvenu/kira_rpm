from datetime import UTC, datetime


def utc_now_iso() -> str:
    return datetime.now(UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def success_envelope(data: object) -> dict:
    return {
        "success": True,
        "data": data,
        "metadata": {"timestamp": utc_now_iso()},
    }
