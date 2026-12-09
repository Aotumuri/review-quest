from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    language: str
    summary_enabled: bool


def decode(record: dict) -> Settings:
    if record["version"] == 1:
        return Settings(record["language"], record["summaryEnabled"])
    if record["version"] != 2:
        raise ValueError("unsupported settings version")
    options = record.get("options", {})
    return Settings(options.get("language", "ja"), options.get("summaryEnabled", False))


def encode(settings: Settings) -> dict:
    return {
        "version": 2,
        "options": {"language": settings.language, "summaryEnabled": settings.summary_enabled},
    }
