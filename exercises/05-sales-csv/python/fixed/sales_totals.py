from collections import defaultdict
from sales_rows import read_sales


def totals_by_shop(csv_text: str) -> dict[str, int]:
    totals = defaultdict(int)
    for row in read_sales(csv_text):
        totals[row.shop] += -row.amount if row.kind == "refund" else row.amount
    return dict(totals)
