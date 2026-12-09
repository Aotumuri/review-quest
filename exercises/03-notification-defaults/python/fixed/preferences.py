from plan_defaults import default_notifications


def effective_notifications(plan, preference):
    return default_notifications(plan) if preference is None else preference
