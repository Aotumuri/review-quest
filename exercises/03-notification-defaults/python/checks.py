from preferences import effective_notifications


def defaults():
    assert effective_notifications("free", None) is False
    assert effective_notifications("team", None) is True
    assert effective_notifications("free", True) is True


def explicit_off():
    assert effective_notifications("team", False) is False


CASES = {"defaults": defaults, "explicit-off": explicit_off}
