from quote import quote


def standard():
    assert quote(4200, 0, "standard") == {"merchandise": 4200, "delivery": 600}
    assert quote(5000, 0, "standard") == {"merchandise": 5000, "delivery": 0}


def discount_crosses_threshold():
    assert quote(5200, 500, "standard") == {"merchandise": 4700, "delivery": 600}


def remote_surcharge():
    assert quote(5500, 0, "remote") == {"merchandise": 5500, "delivery": 400}


CASES = {
    "standard": standard,
    "discount-crosses-threshold": discount_crosses_threshold,
    "remote-surcharge": remote_surcharge,
}
