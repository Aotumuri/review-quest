from plan_defaults import default_notifications


def effective_notifications(preference):
    return default_notifications() if preference is None else preference
