def base_rate(merchandise):
    return 0 if merchandise >= 5000 else 600


def remote_rate(area):
    return 400 if area == "remote" else 0
