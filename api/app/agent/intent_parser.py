from dataclasses import dataclass
from enum import StrEnum


class AgentIntent(StrEnum):
    FIND_MATCHES = "find_matches"
    GENERATE_REPORT = "generate_report"
    ACCOUNT = "account"
    PRICING = "pricing"
    GENERAL = "general"


@dataclass(frozen=True)
class ParsedIntent:
    intent: AgentIntent
    query: str


class AgentIntentParser:
    def parse(self, message: str) -> ParsedIntent:
        normalized = message.lower()
        if any(term in normalized for term in ["price", "pricing", "plan", "upgrade", "pro", "套餐", "价格", "升级"]):
            return ParsedIntent(intent=AgentIntent.PRICING, query=message)
        if "fixture_id" in normalized or "fixture id" in normalized:
            return ParsedIntent(intent=AgentIntent.GENERATE_REPORT, query=message)
        if any(term in normalized for term in ["my report", "account", "usage", "我的", "额度", "账户"]):
            return ParsedIntent(intent=AgentIntent.ACCOUNT, query=message)
        if any(term in normalized for term in ["prediction-ready", "worth checking", "find", "fixture", "比赛", "赛程"]):
            return ParsedIntent(intent=AgentIntent.FIND_MATCHES, query=message)
        if any(term in normalized for term in ["report", "generate", "predict", "prediction", "预测", "报告", "谁赢", "recommendation"]):
            return ParsedIntent(intent=AgentIntent.GENERATE_REPORT, query=message)
        if any(term in normalized for term in ["today", "tomorrow", "match"]):
            return ParsedIntent(intent=AgentIntent.FIND_MATCHES, query=message)
        return ParsedIntent(intent=AgentIntent.GENERAL, query=message)
