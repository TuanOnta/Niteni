"""Speaks the films of the lessons, on this computer. Nothing is sent anywhere.

    python scripts/speak.py            every film with a line that nobody has spoken yet
    python scripts/speak.py dns tls    only these films

Only someone who changes what is said in a film needs this. It writes two files for each film
into content/voices: the sound, and a list that says where in it each line is.

It needs Python 3.10 or newer, ffmpeg, and once:

    pip install kokoro-onnx pyyaml

The voice is Kokoro-82M, under the Apache License 2.0. Download its two files, about 350 MB,
from https://github.com/thewh1teagle/kokoro-onnx/releases into one folder. They are called
kokoro-v1.0.onnx and voices-v1.0.bin. Then say where they are:

    KOKORO=path/to/folder python scripts/speak.py
"""

import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np
import yaml

CONTENT = Path(__file__).resolve().parent.parent / "content"
MODEL = Path(os.environ.get("KOKORO", "."))
MODEL_FILES = ("kokoro*.onnx", "voices*.bin")
# Spoken lines are kept here, so that changing one sentence doesn't speak all others again.
SPOKEN = Path(tempfile.gettempdir()) / "niteni-voice"
RATE = 24_000
PAUSE = 0.15

NARRATOR = "narrator"
# Who sounds how: the voice, and how fast it speaks. People in a film sound like they look.
VOICES = {
    NARRATOR: ("af_heart", 0.87),
    "bun": ("bf_emma", 0.9),
    "curls": ("af_sarah", 0.92),
    "elder": ("bm_george", 0.9),
    "helmet": ("am_fenrir", 0.92),
    "hood": ("am_onyx", 0.95),
    "long": ("af_bella", 0.9),
    "short": ("am_michael", 0.92),
    "veil": ("bf_isabella", 0.9),
}

# What the voice would read in a way that nobody says.
SAY = {
    "169.254.169.254": "one six nine, two five four, one six nine, two five four",
    "/tmp": "slash temp",
    "ATT&CK": "attack",
    "DKIM": "dee kim",
    "DMARC": "dee mark",
    "Kerberos": "Kerberus",
    "SIEM": "seem",
    "SIM": "sim",
    "SYN": "sin",
}


def sentence(text):
    """Spoken words need an end, or the voice stays up."""
    return text if re.search(r'[.?!"]$', text) else f"{text}."


def lines_of(film):
    """Everything that is spoken, in order: who says it, how they look, and the words.

    `Film::lines` in crates/core/src/film.rs does the same, and a test compares the two.
    """
    looks = {name: cast["looks"] for name, cast in film["cast"].items()}
    yield NARRATOR, NARRATOR, film["title"]
    for number, scene in enumerate(film["scenes"]):
        for beat in scene["beats"]:
            if beat.get("say"):
                yield NARRATOR, NARRATOR, beat["say"]
            for action in beat.get("do") or []:
                action = action.get("with", action)
                if "become" in action:
                    looks[action["become"]["who"]] = action["become"]["looks"]
                if "talk" in action:
                    who = action["talk"]["who"]
                    yield who, looks[who], action["talk"]["text"]
        if scene.get("evidence"):
            question = "What can be seen? " if number == 0 else ""
            yield NARRATOR, NARRATOR, question + sentence(scene["evidence"])
    if film.get("remember"):
        yield NARRATOR, NARRATOR, film["remember"]


def readable(text):
    """Writes words the way they sound."""
    for word, sound in SAY.items():
        text = re.sub(rf"(?<![\w.]){re.escape(word)}(?!\w)", sound, text)
    # The number of a Windows event is read in pairs, like a year: 4768, 4887, 5136.
    return re.sub(r"\b(4[678]|51)(\d\d)\b", r"\1 \2", text)


class Speaker:
    """Speaks one line at a time. The model is only loaded when a line is missing."""

    def __init__(self):
        self.kokoro = None

    def speak(self, looks, text):
        voice, speed = VOICES[looks]
        words = readable(text)
        name = hashlib.sha256(f"{voice} {speed} {words}".encode()).hexdigest()[:24]
        file = SPOKEN / f"{name}.npy"
        if file.exists():
            return np.load(file)
        if self.kokoro is None:
            self.kokoro = self.load()
        language = "en-gb" if voice.startswith("b") else "en-us"
        sound, rate = self.kokoro.create(words, voice=voice, speed=speed, lang=language)
        assert rate == RATE
        # Without the silence around it, and every voice equally loud.
        loud = np.flatnonzero(np.abs(sound) > 0.012)
        sound = sound[max(0, loud[0] - RATE // 50) : loud[-1] + RATE // 12]
        sound = sound / np.sqrt(np.mean(sound**2)) * 0.085
        sound = np.clip(sound, -0.97, 0.97).astype(np.float32)
        fade = np.linspace(0, 1, RATE // 100, dtype=np.float32)
        sound[: len(fade)] *= fade
        sound[-len(fade) :] *= fade[::-1]
        part = file.with_suffix(f".{os.getpid()}.npy")
        np.save(part, sound)
        part.replace(file)
        return sound

    @staticmethod
    def load():
        import onnxruntime
        from kokoro_onnx import Kokoro

        files = [next(MODEL.glob(name), None) for name in MODEL_FILES]
        if None in files:
            sys.exit("The voice isn't here. The first lines of this script say where to get it.")
        model, voices = map(str, files)
        options = onnxruntime.SessionOptions()
        options.intra_op_num_threads = int(os.environ.get("THREADS", "4"))
        session = onnxruntime.InferenceSession(
            model, options, providers=["CPUExecutionProvider"]
        )
        return Kokoro.from_session(session, voices)


def write(key, spoken):
    """Puts all lines into one sound file, and writes down where they are."""
    places, sounds, at = [], [], PAUSE
    silence = np.zeros(int(PAUSE * RATE), dtype=np.float32)
    for who, text, sound in spoken:
        length = len(sound) / RATE
        places.append([who, text, round(at * 1000), round((at + length) * 1000)])
        sounds += [silence, sound]
        at += length + PAUSE
    samples = np.concatenate([*sounds, silence])
    folder = CONTENT / "voices"
    folder.mkdir(exist_ok=True)
    places_file = folder / f"{key}.yaml"
    # Without this list, a film counts as not spoken. So nobody misses it when this breaks off.
    places_file.unlink(missing_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        raw = Path(temporary) / "voice.wav"
        with wave.open(str(raw), "wb") as file:
            file.setparams((1, 2, RATE, len(samples), "NONE", ""))
            file.writeframes((samples * 32767).astype("<i2").tobytes())
        encode = ["-c:a", "libopus", "-b:a", "24k", "-application", "voip", "-map_metadata", "-1"]
        command = ["ffmpeg", "-y", "-loglevel", "error", "-i", raw, *encode, "-fflags", "+bitexact"]
        subprocess.run([*command, folder / f"{key}.webm"], check=True)
    lines = [f"- {json.dumps(place, ensure_ascii=False)}\n" for place in places]
    places_file.write_text("".join(lines), encoding="utf-8", newline="\n")


def is_spoken(key, lines):
    """Whether the voice of a film still says what its storyboard says."""
    file = CONTENT / "voices" / f"{key}.yaml"
    if not file.exists() or not file.with_suffix(".webm").exists():
        return False
    spoken = [(by, text) for by, text, _, _ in yaml.safe_load(file.read_text("utf-8"))]
    return spoken == [(who, text) for who, _, text in lines]


def main():
    SPOKEN.mkdir(exist_ok=True)
    wanted = sys.argv[1:]
    speaker = Speaker()
    for file in sorted((CONTENT / "films").glob("*.yaml")):
        lines = list(lines_of(yaml.safe_load(file.read_text("utf-8"))))
        if file.stem in wanted or (not wanted and not is_spoken(file.stem, lines)):
            write(file.stem, [(who, text, speaker.speak(looks, text)) for who, looks, text in lines])
            print(file.stem, flush=True)


if __name__ == "__main__":
    main()
