import hashlib
import hmac
import json
import secrets
from uuid import UUID

from redis.asyncio import Redis

from zxcrunet.identity.application.ports import IssuedVerification, TokenPurpose

#: Wrong codes a single verification email accepts before the code stops working.
MAX_FAILED_CODE_ATTEMPTS = 5


def _digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _hash_code(token_hash: str, code: str) -> str:
    # Salted with the verification's own token hash so equal codes don't share a digest.
    return hashlib.sha256(f"{token_hash}:{code}".encode()).hexdigest()


def _decode(raw: bytes | str | None) -> UUID | None:
    if raw is None:
        return None
    return UUID(raw.decode() if isinstance(raw, bytes) else raw)


def _decode_json(raw: bytes | str | None) -> dict[str, object] | None:
    if raw is None:
        return None
    text = raw.decode() if isinstance(raw, bytes) else raw
    parsed: object = json.loads(text)
    return parsed if isinstance(parsed, dict) else None


class RedisSessionStore:
    """`sess:<sha256(token)>` → user id, plus `user-sess:<user id>` set for revoking all."""

    def __init__(self, redis: Redis) -> None:
        self._redis = redis

    async def create(self, user_id: UUID, ttl_seconds: int) -> str:
        token = secrets.token_urlsafe(32)
        key = f"sess:{_digest(token)}"
        index = f"user-sess:{user_id}"
        async with self._redis.pipeline(transaction=True) as pipe:
            pipe.set(key, str(user_id), ex=ttl_seconds)
            pipe.sadd(index, key)
            pipe.expire(index, ttl_seconds)
            await pipe.execute()
        return token

    async def get_user_id(self, token: str) -> UUID | None:
        return _decode(await self._redis.get(f"sess:{_digest(token)}"))

    async def delete(self, token: str) -> None:
        key = f"sess:{_digest(token)}"
        user_id = _decode(await self._redis.getdel(key))
        if user_id is not None:
            await self._redis.srem(f"user-sess:{user_id}", key)

    async def delete_all(self, user_id: UUID) -> None:
        index = f"user-sess:{user_id}"
        keys = await self._redis.smembers(index)
        if keys:
            await self._redis.delete(*keys)
        await self._redis.delete(index)


class RedisOneTimeTokenStore:
    def __init__(self, redis: Redis) -> None:
        self._redis = redis

    async def issue(self, purpose: TokenPurpose, user_id: UUID, ttl_seconds: int) -> str:
        token = secrets.token_urlsafe(32)
        await self._redis.set(f"tok:{purpose}:{_digest(token)}", str(user_id), ex=ttl_seconds)
        return token

    async def consume(self, purpose: TokenPurpose, token: str) -> UUID | None:
        return _decode(await self._redis.getdel(f"tok:{purpose}:{_digest(token)}"))

    async def issue_verification(self, user_id: UUID, ttl_seconds: int) -> IssuedVerification:
        user_key = f"verify:user:{user_id}"
        previous = _decode_json(await self._redis.get(user_key))
        old_token_hash = previous.get("token_hash") if previous else None

        token = secrets.token_urlsafe(32)
        code = f"{secrets.randbelow(1_000_000):06d}"
        token_hash = _digest(token)
        payload = json.dumps(
            {
                "token_hash": token_hash,
                "code_hash": _hash_code(token_hash, code),
                "attempts": 0,
            }
        )

        async with self._redis.pipeline(transaction=True) as pipe:
            if isinstance(old_token_hash, str):
                pipe.delete(f"tok:{TokenPurpose.VERIFY_EMAIL}:{old_token_hash}")
            pipe.set(f"tok:{TokenPurpose.VERIFY_EMAIL}:{token_hash}", str(user_id), ex=ttl_seconds)
            pipe.set(user_key, payload, ex=ttl_seconds)
            await pipe.execute()
        return IssuedVerification(token=token, code=code)

    async def consume_verification_token(self, token: str) -> UUID | None:
        token_hash = _digest(token)
        user_id = _decode(await self._redis.getdel(f"tok:{TokenPurpose.VERIFY_EMAIL}:{token_hash}"))
        if user_id is None:
            return None
        user_key = f"verify:user:{user_id}"
        current = _decode_json(await self._redis.get(user_key))
        if current and current.get("token_hash") == token_hash:
            await self._redis.delete(user_key)
        return user_id

    async def consume_verification_code(self, user_id: UUID, code: str) -> bool:
        clean = "".join(code.split())
        user_key = f"verify:user:{user_id}"
        record = _decode_json(await self._redis.get(user_key))
        if record is None:
            return False

        token_hash = record.get("token_hash")
        code_hash = record.get("code_hash")
        attempts = record.get("attempts")
        if (
            not isinstance(token_hash, str)
            or not isinstance(code_hash, str)
            or not isinstance(attempts, int)
            or attempts >= MAX_FAILED_CODE_ATTEMPTS
        ):
            return False

        if hmac.compare_digest(_hash_code(token_hash, clean), code_hash):
            async with self._redis.pipeline(transaction=True) as pipe:
                pipe.delete(user_key)
                pipe.delete(f"tok:{TokenPurpose.VERIFY_EMAIL}:{token_hash}")
                await pipe.execute()
            return True

        ttl = await self._redis.ttl(user_key)
        if ttl > 0:
            record["attempts"] = attempts + 1
            await self._redis.set(user_key, json.dumps(record), ex=ttl)
        return False
