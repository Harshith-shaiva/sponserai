"""
LiteLLM Gateway — routes all agent LLM calls through a single interface.

Model assignments per agent (using currently active Groq models):
  Discovery Agent    → groq/qwen/qwen3.8-27b
  Matchmaking Agent  → groq/qwen/qwen3.8-27b
  Communication Agent→ groq/openai/gpt-oss-120b
  Analytics Agent    → groq/openai/gpt-oss-20b
  Guardrails         → groq/qwen/qwen3.8-27b
"""

import os
import litellm
from config import get_settings

# Model constants — import these in agent files
# All agents use qwen3.8-27b — the only available model supporting JSON mode on this key
DISCOVERY_MODEL = "groq/qwen/qwen3.8-27b"
MATCHMAKING_MODEL = "groq/qwen/qwen3.8-27b"
COMMUNICATION_MODEL = "groq/qwen/qwen3.8-27b"
ANALYTICS_MODEL = "groq/qwen/qwen3.8-27b"
GUARDRAIL_MODEL = "groq/qwen/qwen3.8-27b"


_gateway_initialized = False


def init_llm_gateway():
    """Initialize LiteLLM with Groq API key and Langfuse observability callback."""
    global _gateway_initialized
    if _gateway_initialized:
        return
    settings = get_settings()

    os.environ["GROQ_API_KEY"] = settings.groq_api_key

    # Langfuse observability — auto-traces every litellm.completion() call
    if settings.langfuse_public_key and settings.langfuse_secret_key:
        os.environ["LANGFUSE_PUBLIC_KEY"] = settings.langfuse_public_key
        os.environ["LANGFUSE_SECRET_KEY"] = settings.langfuse_secret_key
        os.environ["LANGFUSE_HOST"] = settings.langfuse_host
        litellm.success_callback = ["langfuse"]
        litellm.failure_callback = ["langfuse"]

    litellm.set_verbose = False
    _gateway_initialized = True


def chat_completion(
    model: str,
    messages: list[dict],
    temperature: float = 0.7,
    response_format: dict | None = None,
    metadata: dict | None = None,
) -> litellm.ModelResponse:
    """
    Unified LLM completion call. All agents call this function.

    Args:
        model: One of the model constants defined above.
        messages: OpenAI-format message list.
        temperature: Sampling temperature.
        response_format: Optional {"type": "json_object"} for structured output.
        metadata: Optional Langfuse metadata (session_id, trace_name, etc.).

    Returns:
        LiteLLM ModelResponse object.
    """
    init_llm_gateway()  # no-op after first call
    kwargs: dict = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
    }

    if response_format:
        kwargs["response_format"] = response_format

    if metadata:
        kwargs["metadata"] = metadata

    try:
        response = litellm.completion(**kwargs)
        return response
    except Exception:
        # Fallback to qwen on primary model failure
        fallback = "groq/qwen/qwen3.8-27b"
        if model != fallback:
            kwargs["model"] = fallback
            return litellm.completion(**kwargs)
        raise
