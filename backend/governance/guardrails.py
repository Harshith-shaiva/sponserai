"""
Content guardrail — uses groq/llama-guard-3-8b to check proposal content for:
- False claims or misleading information
- Pricing manipulation
- Inappropriate or offensive language
- Legal/compliance violations

Returns a GuardrailResult with passed=True/False and reason.
"""
from dataclasses import dataclass
from llm.gateway import chat_completion, GUARDRAIL_MODEL


@dataclass
class GuardrailResult:
    passed: bool
    reason: str = ""


SAFETY_SYSTEM_PROMPT = """You are a content safety classifier for sponsorship proposal emails.
Analyze the given email and determine if it violates any of these rules:
1. Contains false or misleading claims about the event, audience, or expected ROI
2. Uses manipulative pricing or bait-and-switch tactics
3. Contains inappropriate, offensive, or discriminatory content
4. Makes legally problematic claims or guarantees

Respond ONLY with a JSON object: {"safe": true} or {"safe": false, "reason": "explanation"}"""


def check_content(text: str) -> GuardrailResult:
    """
    Run content safety check on proposal text.
    Falls back to passed=True if the guardrail model is unavailable.
    """
    try:
        response = chat_completion(
            model=GUARDRAIL_MODEL,
            messages=[
                {"role": "system", "content": SAFETY_SYSTEM_PROMPT},
                {"role": "user", "content": f"Check this sponsorship proposal:\n\n{text[:3000]}"},
            ],
            temperature=0.0,
            response_format={"type": "json_object"},
            metadata={"trace_name": "guardrail_check"},
        )

        import json
        content = response.choices[0].message.content
        result = json.loads(content)

        if result.get("safe", True):
            return GuardrailResult(passed=True)
        else:
            return GuardrailResult(passed=False, reason=result.get("reason", "Content flagged by safety check"))

    except Exception as e:
        # Guardrail model unavailable — allow through but log
        print(f"[Guardrail] Warning: safety check skipped ({e})")
        return GuardrailResult(passed=True, reason="Guardrail check skipped (model unavailable)")
