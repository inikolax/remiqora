"""YuE2 on small video cards: the session options that lower its peak, and when they are used.

audio.cpp already runs YuE2 in stages by default (`yue2.mem_saver`, on unless a perf preset turns it off): the
language model writes the song and drops its cache, the acoustic model renders it, both leave the card and only then
the decoder starts. Its weights and the acoustic model's are still on the card together while the song is rendered;
ACE Music 0.4.2 separates that step too, which here would take a change in the engine. What the options can still do:

- `yue2.vae_tile_frames`: the decoder works on 1024 latent frames (41 s) at a time, which needs several GB of working
  memory. In tiles of 256 it needs about a quarter; the overlap between tiles stays the engine's own.
- `yue2.attention_tile_rows`: cards without flash attention (GTX 16xx, RTX 20xx) compute the acoustic model's attention
  in pieces of up to 3 GB; 1024 rows keep a piece near 1 GB. Cards with flash attention ignore it.

Neither changes the weights, the seed or the sampling. The setting is `engine.yue2` / `memory` (engine_settings):
auto (by the card's memory), on or off. It is read at every take; a change makes the engine load YuE2 again.
"""
from __future__ import annotations

from typing import Optional

from . import engine_settings, sysinfo

# ACE Music's line for the same model: a 12 GB card reports a little less than 12 GiB
SMALL_CARD_BYTES = int(11.5 * 1024 ** 3)
OPTIONS = {"yue2.vae_tile_frames": "256", "yue2.attention_tile_rows": "1024"}

_card_total: Optional[int] = None


def card_total() -> Optional[int]:
    """The card's memory in bytes, None when it is not known. Kept once read: a nvidia-smi that fails once must not
    change the options, which would reload the model."""
    global _card_total
    if _card_total is None:
        card = sysinfo.gpu()
        _card_total = int(card["total"]) if card and card.get("total") else None
    return _card_total


def saving() -> bool:
    mode = engine_settings.get("yue2")["memory"]
    if mode != "auto":
        return mode == "on"
    total = card_total()
    return total is not None and total < SMALL_CARD_BYTES


def session_options() -> dict[str, str]:
    """What is added to the session options YuE2 is loaded with ({} on a card with room). May run nvidia-smi."""
    return dict(OPTIONS) if saving() else {}
