import logging
from langchain_groq import ChatGroq
from app.config import get_settings

logger = logging.getLogger(__name__)


def get_groq_llm(temperature: float = 0.3) -> ChatGroq:
    """Return a configured ChatGroq LLM instance."""
    settings = get_settings()
    api_key = settings.groq_api_key.strip()
    if not api_key:
        logger.error("GROQ_API_KEY is not configured.")
        raise RuntimeError("GROQ_API_KEY is not configured.")
    return ChatGroq(
        api_key=api_key,
        model=settings.groq_model,
        temperature=temperature,
    )
