import logging
from langchain_groq import ChatGroq
from app.config import get_settings

logger = logging.getLogger(__name__)


def get_groq_llm(temperature: float = 0.3) -> ChatGroq:
    """Return a configured ChatGroq LLM instance."""
    settings = get_settings()
    if not settings.groq_api_key:
        logger.warning("GROQ_API_KEY is not set. LLM calls will fail without a valid key.")
    return ChatGroq(
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        temperature=temperature,
    )
