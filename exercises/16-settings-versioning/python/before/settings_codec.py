from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    language: str
    summary_enabled: bool


def decode(record: dict) -> Settings:
    if record["version"] != 1:
        raise ValueError("unsupported settings version")
    return Settings(record["language"], record["summaryEnabled"])


def encode(settings: Settings) -> dict:
    return {"version": 1, "language": settings.language, "summaryEnabled": settings.summary_enabled}
