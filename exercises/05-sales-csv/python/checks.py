from sales_totals import totals_by_shop


def sale_day():
    assert totals_by_shop("shop,kind,amount\nnorth,sale,800\nsouth,sale,300\n") == {"north": 800, "south": 300}


def refund_day():
    assert totals_by_shop("shop,kind,amount\nnorth,sale,800\nnorth,refund,200\n") == {"north": 600}


def refund_only():
    assert totals_by_shop("shop,kind,amount\nnorth,refund,200\n") == {"north": -200}


CASES = {"sale-day": sale_day, "refund-day": refund_day, "refund-only": refund_only}
