from cart_lines import CartLine
from loyalty import points


def exact_points():
    assert points([CartLine(50, 4)], 100) == 2
    assert points([], 100) == 0


def round_after_sum():
    assert points([CartLine(40, 1), CartLine(40, 1)], 100) == 1


def round_half_up():
    assert points([CartLine(125, 1), CartLine(125, 1)], 100) == 3
    assert points([CartLine(50, 1)], 100) == 1


CASES = {"exact-points": exact_points, "round-after-sum": round_after_sum, "round-half-up": round_half_up}
