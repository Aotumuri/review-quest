from plan_defaults import default_notifications


def effective_notifications(plan, preference):
    return preference or default_notifications(plan)
