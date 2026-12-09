from dataclasses import replace

from record_store import RecordStore
from settings_codec import decode, encode


def read_settings(store: RecordStore, record_id: str):
    record = store.read(record_id)
    settings = decode(record)
    if record["version"] == 1:
        store.write(record_id, encode(settings))
    return settings


def update_language(store: RecordStore, record_id: str, language: str):
    settings = read_settings(store, record_id)
    store.write(record_id, encode(replace(settings, language=language)))
