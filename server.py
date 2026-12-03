import hashlib
import io
import json
import os
import re
import urllib.error
import urllib.request
import wave
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
AUDIO_DIR = BASE_DIR / "assets" / "audio"
TTS_CACHE_DIR = AUDIO_DIR / "tts"
TTS_MODEL = "google/gemini-3.8-flash-tts"
TTS_VOICE = "Zephyr"


def load_api_key() -> str:
    if os.environ.get("OPENROUTER_API_KEY"):
        return os.environ["OPENROUTER_API_KEY"].strip()
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("OPENROUTER_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


OPENROUTER_API_KEY = load_api_key()
TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)


def find_bgm_url() -> str | None:
    for stem in ("bgm_changhua", "bgm_taichung"):
        for ext in (".mp3", ".wav", ".ogg"):
            candidate = AUDIO_DIR / f"{stem}{ext}"
            if candidate.exists() and candidate.stat().st_size > 0:
                return f"./assets/audio/{stem}{ext}"
    return None


class ChanghuaServerHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".glb": "model/gltf-binary",
        ".mp3": "audio/mpeg",
        ".wav": "audio/wav",
        ".ogg": "audio/ogg",
    }

    def log_message(self, format, *args):
        pass

    def send_json(self, code: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        clean_path = self.path.split("?", 1)[0]
        if clean_path in ("/.env", "/scripts", "/server.py") or clean_path.startswith("/scripts/"):
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return

        if clean_path == "/api/audio-status":
            bgm_url = find_bgm_url()
            self.send_json(
                200,
                {
                    "hasBgm": bgm_url is not None,
                    "bgmUrl": bgm_url,
                    "ttsReady": bool(OPENROUTER_API_KEY),
                    "ttsModel": TTS_MODEL,
                    "voice": TTS_VOICE,
                },
            )
            return

        super().do_GET()

    def do_POST(self):
        clean_path = self.path.split("?", 1)[0]
        if clean_path != "/api/tts":
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 32768:
            self.send_json(400, {"error": "Invalid request body size"})
            return

        try:
            req_data = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self.send_json(400, {"error": "Invalid JSON"})
            return

        text = str(req_data.get("text") or "").strip()
        if not text:
            self.send_json(400, {"error": "Missing 'text'"})
            return

        raw_id = str(req_data.get("id") or "").strip()
        safe_id = re.sub(r"[^a-zA-Z0-9_-]", "", raw_id)
        if not safe_id:
            safe_id = hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]

        cache_wav = TTS_CACHE_DIR / f"{safe_id}.wav"
        cache_mp3 = TTS_CACHE_DIR / f"{safe_id}.mp3"
        for cache_path, mime in ((cache_wav, "audio/wav"), (cache_mp3, "audio/mpeg")):
            if cache_path.exists() and cache_path.stat().st_size > 256:
                audio_bytes = cache_path.read_bytes()
                try:
                    self.send_response(200)
                    self.send_header("Content-Type", mime)
                    self.send_header("Content-Length", str(len(audio_bytes)))
                    self.send_header("X-Cache", "HIT")
                    self.end_headers()
                    self.wfile.write(audio_bytes)
                except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
                    pass
                return

        if not OPENROUTER_API_KEY:
            self.send_json(503, {"error": "Missing OPENROUTER_API_KEY on server"})
            return

        tts_payload = {
            "model": TTS_MODEL,
            "input": text,
            "voice": TTS_VOICE,
        }
        api_req = urllib.request.Request(
            "https://openrouter.ai/api/v1/audio/speech",
            data=json.dumps(tts_payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:8770",
                "X-OpenRouter-Title": "Changhua Islands 3D Map",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(api_req, timeout=45) as resp:
                audio_bytes = resp.read()
                ctype = resp.headers.get("Content-Type", "audio/mpeg")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            self.send_json(502, {"error": f"OpenRouter TTS HTTP {e.code}", "detail": err_body[:400]})
            return
        except Exception as e:
            self.send_json(502, {"error": f"OpenRouter TTS request failed: {e}"})
            return

        if len(audio_bytes) < 128 or "application/json" in ctype:
            self.send_json(502, {"error": "Unexpected non-audio TTS response"})
            return

        if "audio/pcm" in ctype or not audio_bytes.startswith((b"ID3", b"\xff\xfb", b"\xff\xf3", b"RIFF", b"OggS")):
            rate_m = re.search(r"rate=(\d+)", ctype)
            ch_m = re.search(r"channels=(\d+)", ctype)
            rate = int(rate_m.group(1)) if rate_m else 24000
            channels = int(ch_m.group(1)) if ch_m else 1
            buf = io.BytesIO()
            with wave.open(buf, "wb") as wf:
                wf.setnchannels(channels)
                wf.setsampwidth(2)
                wf.setframerate(rate)
                wf.writeframes(audio_bytes)
            out_bytes = buf.getvalue()
            out_mime = "audio/wav"
            out_path = cache_wav
        else:
            out_bytes = audio_bytes
            out_mime = ctype.split(";", 1)[0].strip() if ctype.startswith("audio/") else "audio/mpeg"
            out_path = cache_wav if out_mime == "audio/wav" else cache_mp3

        out_path.write_bytes(out_bytes)
        try:
            self.send_response(200)
            self.send_header("Content-Type", out_mime)
            self.send_header("Content-Length", str(len(out_bytes)))
            self.send_header("X-Cache", "MISS")
            self.end_headers()
            self.wfile.write(out_bytes)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass


class DedicatedHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = False


def main():
    port = int(os.environ.get("PORT", "8770"))
    handler = partial(ChanghuaServerHandler, directory=str(BASE_DIR))
    server = DedicatedHTTPServer(("127.0.0.1", port), handler)
    print(f"Changhua 3D Map server running on http://localhost:{port}/ (TTS ready: {bool(OPENROUTER_API_KEY)})", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
