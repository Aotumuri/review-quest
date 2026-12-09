from dataclasses import replace

from record_store import RecordStore
from settings_codec import decode, encode


def read_settings(store: RecordStore, record_id: str):
    return decode(store.read(record_id))


def update_language(store: RecordStore, record_id: str, language: str):
    settings = read_settings(store, record_id)
    store.write(record_id, encode(replace(settings, language=language)))
