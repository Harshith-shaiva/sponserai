"""
Email MCP Tool — sends sponsorship proposals via SendGrid API.
Falls back to logging if SENDGRID_API_KEY is not set.
"""
from config import get_settings

settings = get_settings()


def send_email(to_email: str, subject: str, body: str) -> dict:
    """
    Send an email via SendGrid or log it if no API key is configured.

    Returns dict with: success (bool), message_id (str), method (str)
    """
    if settings.sendgrid_api_key:
        return _sendgrid_send(to_email, subject, body)
    return _log_email(to_email, subject, body)


def _sendgrid_send(to_email: str, subject: str, body: str) -> dict:
    """Live send via SendGrid API."""
    try:
        import httpx
        response = httpx.post(
            "https://api.sendgrid.com/v3/mail/send",
            headers={
                "Authorization": f"Bearer {settings.sendgrid_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "personalizations": [{"to": [{"email": to_email}]}],
                "from": {"email": settings.sendgrid_from_email, "name": "SponsorAI"},
                "subject": subject,
                "content": [{"type": "text/plain", "value": body}],
            },
            timeout=10,
        )
        if response.status_code in (200, 202):
            return {"success": True, "message_id": response.headers.get("X-Message-Id", ""), "method": "sendgrid"}
        else:
            print(f"[Email] SendGrid error {response.status_code}: {response.text}")
            return {"success": False, "message_id": "", "method": "sendgrid"}
    except Exception as e:
        print(f"[Email] SendGrid exception: {e}")
        return {"success": False, "message_id": "", "method": "sendgrid"}


def _log_email(to_email: str, subject: str, body: str) -> dict:
    """Log email to stdout when no API key is configured (development mode)."""
    print(f"\n{'='*60}")
    print(f"[EmailMCP] SIMULATED EMAIL SEND")
    print(f"To: {to_email}")
    print(f"Subject: {subject}")
    print(f"Body preview: {body[:200]}...")
    print(f"{'='*60}\n")
    return {"success": True, "message_id": "simulated", "method": "log"}
