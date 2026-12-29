"""The new part of a take made from a song ACE Music did not make is as loud as the song around it
(app/ace_music_level.py). The service is a fake whose files are built as the engine builds them; ffmpeg is real."""
from __future__ import annotations

import asyncio
import json
import math

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_ace_music_043 import eng  # noqa: E402,F401
from test_ace_music_studio import RATE, needs_ffmpeg, read_audio, write_wav  # noqa: E402
from test_ace_music_voice import make, svc  # noqa: E402,F401
from test_backend_review_dec13 import am, run  # noqa: E402,F401
from test_track_covers import fresh_db  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402

from app import ace_music_level as level  # noqa: E402
from app import ace_music_options, ace_music_studio, db  # noqa: E402
from app.track_store import store_track  # noqa: E402

pytestmark = needs_ffmpeg
SONG_S, QUIET, LOUD, TURNED = 20, 0.1, 0.25, 0.8  # LOUD is 8 dB over QUIET; TURNED: the engine's gain of the whole file


def sound(shape, seconds: float) -> list[float]:
    """A tone whose level at each second is shape(t)."""
    return [shape(i / RATE) * math.sin(2 * math.pi * 440 * i / RATE) for i in range(round(RATE * seconds))]


def replaced(t: float) -> float:
    """8-12 s written again, with the engine's margins."""
    return TURNED * (LOUD if 7.8 <= t < 12.2 else QUIET)


def rms(audio, start: float, end: float) -> float:
    part = audio[round(start * RATE) * 2:round(end * RATE) * 2]
    return 20 * math.log10(math.sqrt(sum(v * v for v in part) / len(part)) + 1e-9)


@pytest.fixture()
def wav(tmp_path):
    return lambda shape, seconds=SONG_S: write_wav(tmp_path / "made.wav", sound(shape, seconds))


def fit(tmp_path, wav, take, cut: dict, song=lambda t: QUIET, take_s: float = SONG_S):
    (tmp_path / "song.wav").write_bytes(wav(song))
    made = wav(take, take_s)

    async def body():
        return await level.fit(made, tmp_path / "song.wav", cut, SONG_S, take_s)

    out, gain = asyncio.run(body())
    (tmp_path / "a.wav").write_bytes(made)
    (tmp_path / "b.flac").write_bytes(out)
    return read_audio(tmp_path / "a.wav"), read_audio(tmp_path / "b.flac"), gain


def outside_same(a, b, start: float, end: float) -> bool:
    lo, hi = round(start * RATE) * 2, round(end * RATE) * 2
    return len(a) == len(b) and a[:lo] == b[:lo] and a[hi:] == b[hi:]


def test_where_the_new_part_is():
    part = level.new_part
    assert part({"seconds": 11.62, "until": 25.9}, 60, 60) == (11.6, 25.92, 25.92, 0.64, 0.64, 0)
    assert part({"seconds": 30, "until": 30, "length": 8}, 89.6, 97.6) == (30, 38, 30, 0.64, 0.64, 0)
    assert part({"seconds": 15, "until": 20}, 20, 20)[3:] == (0.64, 0, 0)
    assert part({"seconds": 60}, 89.6, 89.96) == (60, 89.96, 89.6, 0, 0, 10.24)
    # a cut has no new part, a variation is new as a whole
    assert part({"seconds": 4, "until": 9, "length": 0}, 60, 55) is None
    assert part({"rerender": True, "strength": 0.4}, 60, 60) is None


def test_a_replaced_part_fits_and_the_rest_is_untouched(tmp_path, wav):
    a, b, gain = fit(tmp_path, wav, replaced, {"seconds": 8, "until": 12})
    assert gain == pytest.approx(-8, abs=0.3)
    # the engine turned the song down as a whole: the part fits it as it is in the take
    assert rms(b, 8, 12) == pytest.approx(rms(b, 2, 7), abs=0.3)
    assert outside_same(a, b, 7.36, 12.64)


def test_an_inserted_part_and_silence_take_the_level_next_to_them(tmp_path, wav):
    _, b, _ = fit(tmp_path, wav, replaced, {"seconds": 8, "until": 8, "length": 4}, take_s=SONG_S + 4)
    assert rms(b, 8, 12) == pytest.approx(rms(b, 2, 7), abs=0.3)
    _, b, _ = fit(tmp_path, wav, replaced, {"seconds": 8, "until": 12}, song=lambda t: 0 if 8 <= t < 12 else QUIET)
    assert rms(b, 8, 12) == pytest.approx(rms(b, 2, 7), abs=0.3)


def test_a_rewritten_end_fits_along_the_fade_of_the_engine(tmp_path, wav):
    def take(t: float) -> float:
        w = min(1.0, max(0.0, (t - 5) / 10.24))
        return TURNED * math.hypot(QUIET * (1 - w), LOUD * w)

    a, b, gain = fit(tmp_path, wav, take, {"seconds": 5.04})
    assert gain == pytest.approx(-8, abs=0.3) and outside_same(a, b, 5, SONG_S)
    assert rms(b, 16, 20) == pytest.approx(rms(b, 1, 5), abs=0.4)
    assert all(rms(b, s, s + 1) < rms(b, 1, 5) + 0.5 for s in range(5, 19))


def test_a_quiet_ending_is_no_level_for_new_music(tmp_path, wav):
    _, b, _ = fit(tmp_path, wav, lambda t: LOUD if t > 15 else QUIET, {"seconds": 15}, song=lambda t: QUIET / 10 if t > 15 else QUIET)
    assert rms(b, 18, 20) == pytest.approx(rms(b, 5, 10), abs=1)


def test_the_gain_is_bounded_and_nothing_clips(tmp_path, wav):
    assert fit(tmp_path, wav, lambda t: 0.9 if 8 <= t < 12 else 0.01, {"seconds": 8, "until": 12}, song=lambda t: 0.01)[2] == level.TURN_DOWN
    assert fit(tmp_path, wav, lambda t: 0.05 if 8 <= t < 12 else 0.4, {"seconds": 8, "until": 12}, song=lambda t: 0.4)[2] == level.TURN_UP
    # a part with a peak near full scale is not turned up
    peak = lambda t: 0.95 if 8 <= t < 8.01 else 0.1 if 8 <= t < 12 else 0.2  # noqa: E731
    a, b, gain = fit(tmp_path, wav, peak, {"seconds": 8, "until": 12}, song=lambda t: 0.2)
    assert gain == 0 and a == b


def test_a_take_that_fits_or_cannot_be_measured_is_saved_as_it_is(tmp_path, wav):
    a, b, gain = fit(tmp_path, wav, lambda t: QUIET, {"seconds": 8, "until": 12})
    assert gain == 0 and a == b
    (tmp_path / "song.wav").write_bytes(b"not audio")

    async def body(c, q):
        assert await level.fit(b"x", tmp_path / "song.wav", {"seconds": 8, "until": 12}, 20, 20) == (b"x", 0)
        assert await level.fit(b"x", tmp_path / "none.wav", {"seconds": 8, "until": 12}, 20, 20) == (b"x", 0)
    run(body)
    assert not list(ace_music_studio.WORK_DIR.iterdir())


def test_the_queue_fits_only_what_the_engine_did_not_make(eng, wav, monkeypatch):  # noqa: F811
    inner = eng.handler
    made = wav(replaced)

    async def handler(req: httpx.Request) -> httpx.Response:
        return httpx.Response(200, content=made) if req.url.path.endswith("/flac") else await inner(req)

    monkeypatch.setattr(eng, "handler", handler)
    # the fake says its songs have a second of audio
    monkeypatch.setattr("app.gen_queue.ACE_MUSIC_SR", 48000 / SONG_S)

    def song(model: str, params: dict) -> int:
        return store_track(model=model, title="s", lyrics="words", seed=None, duration_ms=SONG_S * 1000, wall_ms=None,
                           params=params, audio=wav(lambda t: QUIET), ext="wav")["id"]

    async def body(c, q):
        edit = {"seconds": 8, "until": 12}

        async def edited(track_id: int, **cut):
            job, (p,) = await make(c, {"retake": {"track_id": track_id, **(cut or edit)}})
            assert job["status"] == "done", job["error"]
            return json.loads(job["track_ids_json"])[0], p

        upload, own = song("upload", {"style": "folk"}), song("ace_music", {"caption": "folk", "session_id": "a" * 32})
        take, p = await edited(upload)
        audio = read_audio(db.get_track(take)["audio_path"])
        assert p["level_db"] == pytest.approx(-8, abs=0.3) and rms(audio, 8, 12) == pytest.approx(rms(audio, 2, 7), abs=0.3)
        # a song of the engine has one level
        kept, p = await edited(own)
        assert "level_db" not in p and open(db.get_track(kept)["audio_path"], "rb").read() == made
        # the engine holds the take as loud as it was: the next edit starts from the file, and is fitted too
        assert not ace_music_options.is_engine_song(db.get_track(take)) and ace_music_options.is_engine_song(db.get_track(kept))
        eng.calls.clear()
        _, p = await edited(take)
        assert eng.calls == ["upload", "encode"] and p["level_db"] < -6
        # a cut has nothing new; its take still holds music at the song's own level
        cut, p = await edited(upload, seconds=8, until=12, length=0)
        assert p["level_db"] == 0 and ace_music_options.is_engine_song(db.get_track(cut))
        assert "level_db" in (await edited(cut))[1]
        assert "level_db" not in (await edited(upload, rerender=True))[1]

    run(body)
