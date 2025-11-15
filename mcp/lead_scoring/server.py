"""Lead scoring MCP server placeholder."""

from typing import Dict, Any

# TODO: replace with real MCP server implementation once connectors are available

AGENT_MIN_IDEAL_BUDGET = 1_000_000
PRIMARY_SERVICE_AREAS = {"honolulu", "kailua", "north shore", "ko olina"}


def score_lead(payload: Dict[str, Any]) -> Dict[str, Any]:
    lead = payload.get("lead", {})
    score = 10

    def month_points(timeline: float | None) -> int:
        if timeline is None:
            return 0
        if timeline <= 3:
            return 30
        if timeline <= 6:
            return 15
        return 0

    score += month_points(lead.get("buying_details", {}).get("timeline_months"))
    score += month_points(lead.get("selling_details", {}).get("timeline_months"))

    preapproved = lead.get("buying_details", {}).get("preapproved")
    if preapproved == "yes":
        score += 20
    elif preapproved == "unsure":
        score += 5

    budget_max = lead.get("buying_details", {}).get("budget_max") or 0
    if budget_max >= AGENT_MIN_IDEAL_BUDGET:
        score += 20
    elif budget_max:
        score += 5

    value = lead.get("selling_details", {}).get("estimated_value") or 0
    if value >= 2_000_000:
        score += 30
    elif value >= 1_000_000:
        score += 20
    elif value:
        score += 5

    city = (lead.get("location", {}).get("city") or "").lower()
    if city in PRIMARY_SERVICE_AREAS:
        score += 10

    category = "cold"
    if score >= 60:
        category = "hot"
    elif score >= 40:
        category = "warm"

    return {"score": score, "category": category}
