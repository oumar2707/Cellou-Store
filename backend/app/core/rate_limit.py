"""
Limiteur de requêtes simple en mémoire (fenêtre glissante, par IP et par route).

Suffisant pour une instance unique de l'API. Si vous lancez plusieurs workers
ou plusieurs conteneurs, remplacez-le par une solution partagée (Redis, ou
limit_req de Nginx).
"""
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

_lock = threading.Lock()
_hits: dict[str, deque] = defaultdict(deque)


def _client_ip(request: Request) -> str:
    # Uvicorn est lancé avec --proxy-headers : request.client contient l'IP réelle
    return request.client.host if request.client else "unknown"


def reset_rate_limits() -> None:
    with _lock:
        _hits.clear()


class RateLimit:
    def __init__(self, max_calls: int, period_seconds: int, scope: str):
        self.max_calls = max_calls
        self.period = period_seconds
        self.scope = scope

    def __call__(self, request: Request) -> None:
        key = f"{self.scope}:{_client_ip(request)}"
        now = time.monotonic()
        with _lock:
            q = _hits[key]
            while q and now - q[0] > self.period:
                q.popleft()
            if len(q) >= self.max_calls:
                retry = int(self.period - (now - q[0])) + 1
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Trop de tentatives. Veuillez réessayer dans quelques minutes.",
                    headers={"Retry-After": str(retry)},
                )
            q.append(now)


login_limit = RateLimit(10, 15 * 60, "login")
register_limit = RateLimit(5, 60 * 60, "register")
password_reset_limit = RateLimit(5, 60 * 60, "password_reset")
public_form_limit = RateLimit(10, 10 * 60, "public_form")
order_limit = RateLimit(10, 10 * 60, "order")
chat_limit = RateLimit(30, 60, "chat")
