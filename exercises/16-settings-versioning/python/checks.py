from settings_codec import Settings
from settings_repository import read_settings, update_language


class Store:
    def __init__(self, record):
        self.record = record
        self.writes = 0

    def read(self, _record_id):
        return self.record

    def write(self, _record_id, record):
        self.writes += 1
        self.record = record


def explicit_v1_update():
    store = Store({"version": 1, "language": "ja", "summaryEnabled": True})
    update_language(store, "account", "en")
    assert read_settings(store, "account") == Settings("en", True)
    assert store.record == {"version": 2, "options": {"language": "en", "summaryEnabled": True}}


def read_v1_without_write():
    original = {"version": 1, "language": "ja", "summaryEnabled": True}
    store = Store(original)
    assert read_settings(store, "account") == Settings("ja", True)
    assert store.writes == 0
    assert store.record == original


def unsupported_record_is_preserved():
    original = {"version": 3, "preferredLanguages": ["ja", "es"]}
    store = Store(original)
    try:
        update_language(store, "account", "en")
    except ValueError as error:
        assert str(error) == "unsupported settings version"
    else:
        raise AssertionError("expected unsupported version")
    assert store.writes == 0
    assert store.record == original


CASES = {
    "explicit-v1-update": explicit_v1_update,
    "read-v1-without-write": read_v1_without_write,
    "unsupported-record-is-preserved": unsupported_record_is_preserved,
}
