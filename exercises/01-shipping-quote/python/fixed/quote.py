from rates import base_rate, remote_rate


def quote(subtotal, coupon, area):
    merchandise = max(0, subtotal - coupon)
    delivery = base_rate(merchandise)
    surcharge = remote_rate(area)
    return {"merchandise": merchandise, "delivery": delivery + surcharge}
