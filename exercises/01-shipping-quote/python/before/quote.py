from rates import base_rate, remote_rate


def quote(subtotal, area):
    return {"merchandise": subtotal, "delivery": base_rate(subtotal) + remote_rate(area)}
