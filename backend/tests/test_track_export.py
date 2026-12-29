"""Downloads as M4A, Opus and Ogg, a stem as a download, and several tracks as one ZIP (app/track_export.py,
app/tagging.py). Needs ffmpeg where audio is really converted (skipped without)."""
from __future__ import annotations

import asyncio
import base64
import io
import os
import zipfile
from pathlib import Path
from urllib.parse import unquote

import pytest

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_track_covers import client, fresh_db, make_track, png_bytes  # noqa: F401
from test_download_formats import FFMPEG, make, probe, sine_wav
from app import covers, db, tagging, track_export

needs_ffmpeg = pytest.mark.skipif(not FFMPEG, reason="ffmpeg not available")


@pytest.fixture(autouse=True)
def downloads(tmp_path, monkeypatch) -> Path:
    path = tmp_path / "downloads"
    monkeypatch.setattr(tagging, "DOWNLOAD_TMP_DIR", path)
    return path


def left(path: Path) -> list[Path]:
    return list(path.iterdir()) if path.is_dir() else []


def unpack(content: bytes) -> dict[str, bytes]:
    with zipfile.ZipFile(io.BytesIO(content)) as z:
        assert z.testzip() is None
        return {n: z.read(n) for n in z.namelist()}


def filename(r) -> str:
    return unquote(r.headers["content-disposition"].split("filename*=utf-8''")[-1]).split('filename="')[-1].rstrip('"')


def stems_of(tid: int, tmp_path: Path, *names: str, audio: bytes = b"RIFF stem") -> None:
    out = {}
    for name in names:
        (tmp_path / f"{tid}-{name}.wav").write_bytes(audio)
        out[name] = str(tmp_path / f"{tid}-{name}.wav")
    db.update_track_stems(tid, out)


# ---------------------------------------------------------------- the formats

@needs_ffmpeg
@pytest.mark.parametrize("fmt,ctype,codec", [("m4a", "audio/mp4", "aac"), ("opus", "audio/ogg", "opus"), ("ogg", "audio/ogg", "vorbis")])
def test_formats_carry_tags_and_the_cover(client, tmp_path, downloads, fmt, ctype, codec):  # noqa: F811
    if tagging.encoder_for(fmt) is None:
        pytest.skip(f"this ffmpeg has no encoder for {fmt}")
    tid = make(tmp_path, rate=96000)
    r = client.get(f"/api/tracks/{tid}/download", params={"format": fmt, "album": "Мой альбом", "track_no": 3})
    assert r.status_code == 200 and r.headers["content-type"] == ctype and filename(r) == f"Night Drive.{fmt}"
    out = tmp_path / f"out.{fmt}"
    out.write_bytes(r.content)
    info = probe(out)
    (audio,) = [s for s in info["streams"] if s["codec_type"] == "audio"]
    assert audio["codec_name"] == codec and audio["sample_rate"] == "48000"
    (picture,) = [s for s in info["streams"] if s["codec_type"] == "video"]
    assert picture["codec_name"] == "mjpeg" and picture["disposition"]["attached_pic"] == 1 and picture["width"] == 64
    tags = {k.lower(): v for k, v in {**info["format"].get("tags", {}), **audio.get("tags", {})}.items()}
    assert tags["title"] == "Night Drive" and tags["album"] == "Мой альбом" and tags["track"] == "3"
    assert "Generated with Remiqora" in tags["comment"] and "la la la" in tags["lyrics"]
    assert left(downloads) == []


@needs_ffmpeg
def test_a_stem(client, tmp_path):  # noqa: F811
    tid = make(tmp_path)
    wav = tmp_path / "stem.wav"
    sine_wav(wav)
    stems_of(tid, tmp_path, "vocals", "lead guitar", audio=wav.read_bytes())
    r = client.get(f"/api/tracks/{tid}/download", params={"stem": "vocals", "format": "mp3"})
    assert r.status_code == 200 and filename(r) == "Night Drive (vocals).mp3"
    r = client.get(f"/api/tracks/{tid}/download", params={"stem": "lead guitar"})
    assert r.status_code == 200 and filename(r) == "Night Drive (lead guitar).wav" and r.content[:4] == b"RIFF"
    for name in ("drums", "../vocals", ""):
        assert client.get(f"/api/tracks/{tid}/download", params={"stem": name}).status_code == 404
    assert client.get(f"/api/tracks/{make_track('x')}/download", params={"stem": "vocals"}).status_code == 404


def test_a_missing_encoder_is_said(client, monkeypatch):  # noqa: F811
    monkeypatch.setattr(tagging, "get_ffmpeg_bin", lambda: "ffmpeg")
    monkeypatch.setattr(tagging, "_ffmpeg_encoders", lambda exe: frozenset({"libmp3lame", "flac", "aac_at", "vorbis"}))
    assert tagging.export_formats() == ["mp3", "flac", "wav", "m4a"] and tagging.encoder_for("m4a") == "aac_at"
    tid = make_track("a")
    for url in (f"/api/tracks/{tid}/download", f"/api/tracks/export.zip?ids={tid}"):
        r = client.get(url, params={"format": "ogg", "ids": str(tid)})
        assert r.status_code == 503 and "without an encoder for Ogg Vorbis" in r.text
    monkeypatch.setattr(tagging, "get_ffmpeg_bin", lambda: None)
    assert tagging.export_formats() == []
    r = client.get(f"/api/tracks/{tid}/download", params={"format": "mp3"})
    assert r.status_code == 503 and "ffmpeg was not found" in r.json()["error"]
    # as it is stored, everything still works
    assert client.get(f"/api/tracks/{tid}/download", params={"format": "wav"}).content == b"RIFF fake wav"
    assert unpack(client.get("/api/tracks/export.zip", params={"ids": tid, "format": "wav"}).content) == {"a.wav": b"RIFF fake wav"}


def test_encoders_are_asked_for_once(monkeypatch, tmp_path):
    exe = tmp_path / "ffmpeg"
    exe.write_text("x")
    calls = []

    def fake(cmd, **kw):
        calls.append(cmd)
        return type("R", (), {"stdout": b"Encoders:\n A..... = Audio\n ------\n A....D aac                  AAC\n V....D mjpeg  x\n"})()

    monkeypatch.setattr(tagging.subprocess, "run", fake)
    assert tagging._ffmpeg_encoders(str(exe)) == tagging._ffmpeg_encoders(str(exe)) == {"aac"}
    assert len(calls) == 1 and tagging._ffmpeg_encoders(str(tmp_path / "none")) == frozenset()


# ---------------------------------------------------------------- names

def test_safe_names():
    for text, name in (('a/b\\c:d*e?"f<g>h|i', "a_b_c_d_e_f_g_h_i"), ("Группа крови ♭", "Группа крови ♭"), ("  x.. ", "x"),
                       ("con", "_con"), ("LPT1.wav", "_LPT1.wav"), ("Console", "Console"), ("...", "track"), ("???", "track"),
                       ("", "track"), ("a\x00b\n\tc", "a_b_c"), ("song\u202egpm.exe", "song_gpm.exe"), ("\ud800x", "_x"),
                       ("и\u0306", "й")):
        assert tagging.safe_name(text) == name, text
    assert len(tagging.safe_name("ж" * 500)) == 120
    taken: set[str] = set()
    assert [track_export.unique_name(n, taken) for n in ("Song.mp3", "song.mp3", "Song (2).mp3", "SONG.mp3")] == [
        "Song.mp3", "song (2).mp3", "Song (2) (2).mp3", "SONG (3).mp3"]


# ---------------------------------------------------------------- the archive

def test_zip_as_stored(client, tmp_path, monkeypatch, downloads):  # noqa: F811
    monkeypatch.setattr(tagging, "get_ffmpeg_bin", lambda: None)
    ids = [make_track(t) for t in ("Группа: крови", "same", "Same", "CON", "not exported")]
    stems_of(ids[1], tmp_path, "vocals", "drums")
    r = client.get("/api/tracks/export.zip", params={"ids": ",".join(map(str, [*ids, ids[0]]))})
    assert r.status_code == 200 and r.headers["content-type"] == "application/zip"
    assert filename(r).startswith("Remiqora ") and filename(r).endswith(".zip")
    assert unpack(r.content) == dict.fromkeys(
        ["Группа_ крови.wav", "same.wav", "Same (2).wav", "_CON.wav", "not exported.wav"], b"RIFF fake wav")
    # with the stems, and named by the album
    r = client.get("/api/tracks/export.zip", params={"ids": f"{ids[1]},{ids[0]}", "stems": "true", "album": "Мой: альбом"})
    assert filename(r) == "Мой_ альбом.zip"
    files = unpack(r.content)
    assert list(files) == ["01 same.wav", "01 same (vocals).wav", "01 same (drums).wav", "02 Группа_ крови.wav"]
    assert files["01 same (drums).wav"] == b"RIFF stem"
    r = client.get("/api/tracks/export.zip", params={"ids": str(ids[0])})
    assert filename(r) == "Группа_ крови.zip"
    assert left(downloads) == []


def test_zip_refuses_and_reports(client, tmp_path, monkeypatch, downloads):  # noqa: F811
    good, broken, lost = make_track("good"), make_track("broken"), make_track("lost")
    for ids, status in (("", 400), ("a", 400), (",".join(map(str, range(1, 202))), 400), (f"{good},999", 404)):
        assert client.get("/api/tracks/export.zip", params={"ids": ids}).status_code == status, ids
    assert client.get("/api/tracks/export.zip", params={"ids": good, "format": "exe"}).status_code == 422
    Path(db.get_track(lost)["audio_path"]).unlink()
    monkeypatch.setattr(tagging, "format_problem", lambda fmt: None)

    async def write(src, tags, cover=None, fmt=None):
        if tags["title"] == "broken":
            return None
        downloads.mkdir(exist_ok=True)
        out = downloads / "x.opus"
        out.write_bytes(b"OggS " + tags["title"].encode())
        return out

    monkeypatch.setattr(tagging, "write_tagged_copy", write)
    files = unpack(client.get("/api/tracks/export.zip", params={"ids": f"{broken},{good},{lost}", "format": "opus"}).content)
    assert files["good.opus"] == b"OggS good" and set(files) == {"good.opus", "NOT EXPORTED.txt"}
    text = files["NOT EXPORTED.txt"].decode("utf-8-sig")
    assert "broken: it could not be converted to Opus" in text and "lost: its audio file is missing" in text
    assert left(downloads) == []


def test_a_broken_off_zip_leaves_nothing(fresh_db, monkeypatch, downloads):  # noqa: F811
    """The browser went away half way: the copy it was on is removed with the response."""
    from app.api.routes_tracks import _ZipResponse

    tid = make_track("a")

    async def write(src, tags, cover=None, fmt=None):
        downloads.mkdir(exist_ok=True)
        out = downloads / "x.wav"
        out.write_bytes(os.urandom(5 * 1024 * 1024))
        return out

    monkeypatch.setattr(tagging, "write_tagged_copy", write)
    sent = 0

    async def send(message):
        nonlocal sent
        if message.get("body"):
            sent += 1
            assert left(downloads)
            raise OSError("gone")

    async def main():
        async def receive():
            await asyncio.sleep(60)

        response = _ZipResponse(track_export.zip_tracks([tid], None, False, None))
        with pytest.raises(BaseException):
            await response({"type": "http", "asgi": {"spec_version": "2.4"}}, receive, send)

    asyncio.run(main())
    assert sent == 1 and left(downloads) == []


def test_picture_tag(tmp_path, downloads):
    if not FFMPEG:
        pytest.skip("ffmpeg not available")
    cover = tmp_path / "c.png"
    cover.write_bytes(png_bytes(32, 16))
    path = asyncio.run(tagging._picture_metadata(FFMPEG, cover))
    value = Path(path).read_text().split("METADATA_BLOCK_PICTURE=")[1].strip().replace("\\=", "=")
    block = base64.b64decode(value)
    assert block[:4] == b"\0\0\0\3" and block[8:18] == b"image/jpeg" and covers.jpeg_size(block[42:]) == (32, 16)
    assert left(downloads) == [Path(path)]
