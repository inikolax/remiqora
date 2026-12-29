"""Stable codes for the errors of ACE Music's tools and preparations, beside the English text: the page translates the
code and shows the text as what the engine said. A refused request answers {"detail": text, "code": code}, a job that
ended with an error has both `error` and `code`.

An exception gets its code where it is raised (coded()); one without a code takes the default of whoever catches it.
"""
from __future__ import annotations

from typing import Any, Callable, TypeVar

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse, Response
from fastapi.routing import APIRoute

CODES = frozenset({
    # the request (400)
    "bad_request", "track_not_found", "audio_missing", "track_too_long", "same_track", "passage_too_short",
    "passage_too_long", "bad_pitch", "unknown_model", "unknown_language",
    # this install cannot do it (409): the features' ace_music_<feature>_reason
    "not_installed", "engine_too_old", "backend_unsupported", "encoder_missing", "language_model_missing", "filter_missing",
    "audiocpp_missing", "separator_missing", "model_missing", "words_needed", "unavailable",
    # not now (409)
    "busy_generating", "busy_preparing", "busy_midi",
    # nothing to give (404, 409)
    "not_found", "job_not_found", "words_not_checked", "no_times", "split_not_found", "stem_not_found", "not_four_stems",
    # a job that failed
    "engine_start_failed", "engine_no_answer", "engine_failed", "timeout", "out_of_memory", "separation_failed",
    "audio_changed", "ffmpeg_missing", "ffmpeg_failed", "internal",
    # an export (track_export.check)
    "no_encoder", "no_stem", "no_stems",
})

E = TypeVar("E", bound=Exception)


def coded(exc: E, code: str) -> E:
    exc.code = code  # type: ignore[attr-defined]
    return exc


def code_of(exc: BaseException, default: str) -> str:
    code = getattr(exc, "code", None)
    return code if isinstance(code, str) and code in CODES else default


class CodedError(HTTPException):
    """An HTTPException whose answer has a `code` too; raised in a router with route_class=CodedRoute."""

    def __init__(self, status_code: int, detail: str, code: str) -> None:
        super().__init__(status_code=status_code, detail=detail)
        self.code = code


class CodedRoute(APIRoute):
    def get_route_handler(self) -> Callable[[Request], Any]:
        handler = super().get_route_handler()

        async def answer(request: Request) -> Response:
            try:
                return await handler(request)
            except CodedError as exc:
                return JSONResponse({"detail": exc.detail, "code": exc.code}, status_code=exc.status_code)

        return answer
