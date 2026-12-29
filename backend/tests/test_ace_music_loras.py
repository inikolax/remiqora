"""LoRAs for ACE Music's language model (save.lm_lora) beside the audio model's, and the list of LoRA files
(app/ace_music_loras.py). The files are made here: headers with a few zero weights; no engine is started."""
from __future__ import annotations

import json
import struct
from pathlib import Path

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_ace_music_043 import eng, refused  # noqa: E402,F401
from test_ace_music_voice import SONG, make, svc  # noqa: E402,F401
from test_backend_review_dec13 import am, run  # noqa: E402,F401
from test_track_covers import fresh_db, make_app, make_track  # noqa: E402,F401

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import ace_music_loras, db, engine_settings, features  # noqa: E402
from app.api.routes_ace_music_loras import router  # noqa: E402

LM = "base_model.model.model.language_model.layers.0.self_attn.q_proj"
EITHER = "layers.0.self_attn.q_proj"


def lora_bytes(module: str = EITHER, meta: dict | None = None, dtype: str = "F32", cut: int = 0) -> bytes:
    header = {f"{module}.lora_{side}.weight": {"dtype": dtype, "shape": [2, 2], "data_offsets": [i * 16, i * 16 + 16]}
              for i, side in enumerate("AB")}
    raw = json.dumps({**({"__metadata__": meta} if meta else {}), **header}).encode()
    return (struct.pack("<Q", len(raw)) + raw + b"\0" * 32)[: -cut or None]


@pytest.fixture()
def folder(fresh_db, monkeypatch) -> Path:  # noqa: F811
    path = fresh_db / "loras"
    monkeypatch.setattr(ace_music_loras, "LORAS_DIR", path)
    return path


@pytest.fixture()
def client(folder):
    app = make_app()
    app.include_router(router)
    with TestClient(app) as c:
        yield c


def upload(c, filename: str, data: bytes, config: bytes | None = None, **form):
    files = {"file": (filename, data), **({"config": ("adapter_config.json", config)} if config is not None else {})}
    return c.post("/api/ace-music/loras", files=files, data=form)


# ---------------------------------------------------------------- a song with it

def test_lm_lora_starts_the_engine_with_it(eng, am, tmp_path):  # noqa: F811
    _svc, _engines, restarts = am
    lm, dit = tmp_path / "words.safetensors", tmp_path / "warm.safetensors"
    lm.write_bytes(lora_bytes(LM))
    dit.write_bytes(lora_bytes(meta={"target": "dit"}))
    save = {"title": "t", "lm_lora": {"path": str(lm), "scale": 0.5}}
    alone = {"lm_lora": str(lm), "lm_lora_scale": "0.5"}
    both = {**alone, "dit_lora": str(dit), "dit_lora_scale": "1"}

    async def body(c, q):
        await make(c, SONG)
        job, (p,) = await make(c, SONG, save=save)
        assert job["status"] == "done", job["error"]
        assert restarts == [("ace_music", alone)]
        assert p["lm_lora"] == {"path": str(lm), "scale": 0.5, "name": "words"} and "dit_lora" not in p
        take = json.loads(job["track_ids_json"])[0]
        # both at once; the same again starts nothing; a change of strength does
        _, (p,) = await make(c, SONG, save={**save, "dit_lora": {"path": str(dit)}})
        assert restarts[1:] == [("ace_music", both)] and p["dit_lora"]["scale"] == 1.0 and p["lm_lora"]["scale"] == 0.5
        # a retake goes back to the one its take had
        _, (again,) = await make(c, {"retake": {"track_id": take, "seconds": 0.5}})
        assert restarts[2:] == [("ace_music", alone)] and again["lm_lora"]["name"] == "words" and "dit_lora" not in again
        _, _ = await make(c, SONG, save=save)
        assert len(restarts) == 3, "it runs with it already"
        await make(c, SONG, save={"title": "t", "lm_lora": {"path": str(lm), "scale": 0.6}})
        assert restarts[3:] == [("ace_music", {**alone, "lm_lora_scale": "0.6"})]
        await make(c, SONG)
        assert restarts[4:] == [("ace_music", {})]

        await refused(c, "keeps the LoRA", {"retake": {"track_id": take, "seconds": 0.5}}, save)
        await refused(c, "save.lm_lora: this LoRA is for the audio model", SONG, {"title": "t", "lm_lora": {"path": str(dit)}})
        await refused(c, "save.dit_lora: this LoRA is for the language model", SONG, {"title": "t", "dit_lora": {"path": str(lm)}})
        for bad in (5, {}, {"path": "x.safetensors"}, {"path": str(tmp_path / "no.safetensors")}, {"path": str(lm), "scale": 2.1}):
            await refused(c, "save.lm_lora", SONG, {"title": "t", "lm_lora": bad})
        lm.unlink()
        job, _ = await make(c, {"retake": {"track_id": take, "seconds": 0.5}})
        assert job["status"] == "failed" and "any more" in job["error"]

    run(body)
    cmd = engine_settings.processes_for("ace_music", both)[0].cmd
    assert cmd[-8:] == ["--dit-lora", str(dit), "--dit-lora-scale", "1", "--lora", str(lm), "--lora-scale", "0.5"]
    assert "--lora" not in engine_settings.processes_for("ace_music")[0].cmd


def test_lm_lora_needs_no_audio_backend(monkeypatch):
    monkeypatch.setattr(features, "has_ace_music", lambda: True)
    monkeypatch.setattr(features, "ace_music_version", lambda: (0, 4, 3))
    monkeypatch.setattr(features, "_ace_music_audio_backend", lambda: "cpp")
    assert features.ace_music_reason("lm_lora") is None and features.ace_music_reason("dit_lora") == "backend_unsupported"


# ---------------------------------------------------------------- the list

def test_upload_list_delete(client, folder, tmp_path):
    assert client.get("/api/ace-music/loras").json() == {
        "folder": str(folder), "max_bytes": 2 * 1024 ** 3, "max_scale": 2.0, "loras": []}
    first = upload(client, "Тёплый звук.safetensors", lora_bytes(meta={"target": "dit"}))
    assert first.status_code == 200, first.text
    assert first.json() == {"name": "Тёплый звук", "path": str(folder / "Тёплый звук.safetensors"), "kind": "dit",
                            "size": len(lora_bytes(meta={"target": "dit"})), "source": "folder", "last_scale": None}
    assert upload(client, "тёплый звук.safetensors", lora_bytes()).json()["name"] == "тёплый звук (2)"
    # with its config: a folder, as the engine reads the alpha only beside the standard file name
    adapter = upload(client, "adapter_model.safetensors", lora_bytes(LM), b'{"peft_type": "LORA", "lora_alpha": 8}', name="Мой голос").json()
    assert adapter["name"] == "Мой голос" and adapter["kind"] == "lm" and Path(adapter["path"]).is_dir()
    assert sorted(p.name for p in Path(adapter["path"]).iterdir()) == ["adapter_config.json", "adapter_model.safetensors"]

    # one used from elsewhere is offered too, while it is there
    other, gone = tmp_path / "other.safetensors", tmp_path / "gone.safetensors"
    other.write_bytes(lora_bytes())
    make_track("t", {"lm_lora": {"path": str(gone), "scale": 1}}, "ace_music")
    make_track("t", {"lm_lora": {"path": str(other), "scale": 0.7}, "dit_lora": {"path": first.json()["path"], "scale": 1.5}}, "ace_music")
    (folder / "notes.txt").write_text("x")
    listed = client.get("/api/ace-music/loras").json()["loras"]
    assert [(x["name"], x["kind"], x["source"], x["last_scale"]) for x in listed] == [
        ("Мой голос", "lm", "folder", None), ("тёплый звук (2)", None, "folder", None), ("Тёплый звук", "dit", "folder", 1.5),
        ("other", "lm", "used", 0.7)]

    def remove(path) -> int:
        return client.delete("/api/ace-music/loras", params={"path": str(path)}).status_code

    # only what the list shows in our folder
    for path in (other, folder, folder / "notes.txt", folder / ".." / "loras" / "Тёплый звук.safetensors", "", "/"):
        assert remove(path) == 404, path
    assert other.is_file() and remove(adapter["path"]) == 200 and not Path(adapter["path"]).exists()
    assert remove(first.json()["path"]) == 200 and len(list(folder.iterdir())) == 2


def test_upload_is_checked(client, folder, monkeypatch):
    ok = lora_bytes()
    for match, name, data, config in (
            ("choose a .safetensors", "x.pt", ok, None), ("not a .safetensors", "x.safetensors", b"PK\x03\x04" * 9, None),
            ("not a .safetensors", "x.safetensors", b"", None),
            ("not a .safetensors", "x.safetensors", struct.pack("<Q", 2 ** 63) + b"{}", None),
            ("not a .safetensors", "x.safetensors", struct.pack("<Q", 20_000) + b"[" * 20_000, None),
            ("not a LoRA", "x.safetensors", lora_bytes().replace(b"lora_", b"bias_"), None),
            ("not complete", "x.safetensors", lora_bytes(cut=5), None),
            ("of a type", "x.safetensors", lora_bytes(dtype="I64"), None),
            ("not valid JSON", "x.safetensors", ok, b"{"), ("plain LoRA", "x.safetensors", ok, b'{"use_dora": true}'),
            ("larger than 256 KB", "x.safetensors", ok, b" " * 300_000)):
        r = upload(client, name, data, config)
        assert r.status_code == 400 and match in r.json()["detail"], (match, r.text)
    assert not folder.exists() or not list(folder.iterdir())
    # a name cannot lead anywhere
    for name in ("..\\..\\evil.safetensors", "../../evil.safetensors", "C:\\x\\evil.safetensors"):
        assert Path(upload(client, name, ok).json()["path"]).parent == folder
    for name in ("../..", "CON", "a/b:c", ".hidden"):
        path = Path(upload(client, "x.safetensors", ok, name=name).json()["path"])
        assert path.parent == folder and path.is_file() and not path.name.startswith("."), name
    monkeypatch.setattr(ace_music_loras, "MAX_BYTES", 10)
    assert upload(client, "x.safetensors", ok).status_code == 413
    # what a stopped upload left goes at the next start
    (folder / f".{'a' * 32}").write_text("x")
    count = len(list(folder.iterdir()))
    ace_music_loras.sweep()
    assert len(list(folder.iterdir())) == count - 1
