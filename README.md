# Pipecat + Sarvam Voice Agent

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Pipecat](https://img.shields.io/badge/Pipecat-voice%20pipeline-13A10E)](https://docs.pipecat.ai/)
[![Sarvam](https://img.shields.io/badge/Sarvam-STT%20%2B%20TTS-F97316)](https://docs.sarvam.ai/)
[![Nebius](https://img.shields.io/badge/Nebius-Token%20Factory-111827)](https://api.tokenfactory.nebius.com/)

A minimal real-time voice assistant built with Pipecat, Sarvam AI, and Nebius Token Factory. It runs one clean streaming pipeline:

```
mic -> Sarvam STT -> conversation context -> Nebius LLM -> Sarvam TTS -> speaker
```

The project is intentionally small, but it gives you the important pieces of a modern voice agent: streaming speech recognition, a configurable OpenAI-compatible chat model, Indian-language text-to-speech, and browser-ready WebRTC through the Pipecat development runner.

- **Live website:** [tirth1263.github.io/pipecat-sarvam](https://tirth1263.github.io/pipecat-sarvam/)
- **Repository:** [github.com/tirth1263/pipecat-sarvam](https://github.com/tirth1263/pipecat-sarvam)

## Why this project is useful

Most voice-agent demos hide a lot of moving parts. This one keeps the architecture visible. `main.py` shows the complete flow from transport input to STT, context aggregation, LLM generation, TTS, and transport output. You can run it locally with the built-in Pipecat browser client, then switch to Daily for remote testing without rewriting the bot.

It is a good starting point for:

- voice assistants for Indian users and multilingual conversations
- browser-based AI demos using WebRTC
- Daily-powered remote voice rooms
- experiments with Nebius Token Factory models
- learning how Pipecat processors fit together in a real pipeline

## Features

- **Streaming voice loop:** Sarvam streaming STT and TTS with Nebius `openai/gpt-oss-120b` by default.
- **Indic-language focus:** Sarvam models are designed for Indian speech and voices. Change language, model, and voice settings in `.env`.
- **Two transports:** WebRTC for local browser testing and Daily for room-based remote testing.
- **Tiny backend surface:** One `main.py` entrypoint plus `pyproject.toml`.
- **Runner-based development:** Pipecat serves the local FastAPI/uvicorn runner and browser client for you.
- **Configurable models:** STT, TTS, voice, LLM model, temperature, and token limits are environment-driven.

## How it works

The pipeline runs Advanced Voice Agent style: audio in through Daily or WebRTC, Sarvam STT -> user context -> Nebius LLM -> Sarvam TTS -> audio out, with assistant context closed for the next turn.

![Pipecat + Sarvam voice pipeline](flow.png)

1. Audio enters through the runner's transport.
2. `SarvamSTTService` turns speech into text.
3. The user context aggregator adds the transcript to the conversation.
4. `NebiusLLMService` generates a short spoken reply.
5. `SarvamTTSService` synthesizes speech.
6. The response streams back through WebRTC or Daily.
7. The assistant context aggregator saves the reply for the next turn.

## Tech stack

- Python 3.11+
- [Pipecat](https://docs.pipecat.ai/) with `daily`, `nebius`, `runner`, `sarvam`, and `webrtc` extras
- [Sarvam AI](https://docs.sarvam.ai/) for speech-to-text and text-to-speech
- [Nebius Token Factory](https://api.tokenfactory.nebius.com/) for OpenAI-compatible chat completions
- FastAPI and uvicorn through the Pipecat runner

## Prerequisites

- Python 3.11 or newer
- [uv](https://github.com/astral-sh/uv) recommended, or pip
- `SARVAM_API_KEY` from Sarvam AI
- `NEBIUS_API_KEY` from Nebius Token Factory
- Optional `DAILY_API_KEY` for Daily transport

## Environment variables

Create a `.env` file in this directory:

```env
SARVAM_API_KEY=your_sarvam_api_key
NEBIUS_API_KEY=your_nebius_api_key

# Optional model tuning
NEBIUS_MODEL=openai/gpt-oss-120b
NEBIUS_TEMPERATURE=0.4
NEBIUS_MAX_TOKENS=700

SARVAM_STT_MODEL=saaras:v3
SARVAM_STT_LANGUAGE=en-IN
SARVAM_STT_MODE=transcribe
SARVAM_STT_VAD_SIGNALS=false

SARVAM_TTS_MODEL=bulbul:v2
SARVAM_TTS_VOICE=anushka
SARVAM_TTS_LANGUAGE=hi-IN

# Only if you use Daily
DAILY_API_KEY=your_daily_api_key
DAILY_SAMPLE_ROOM_URL=https://your-domain.daily.co/your-room
```

## Install and run

From the repository root:

```bash
uv sync
```

WebRTC opens a local server and browser test client:

```bash
uv run python main.py
# or explicitly
uv run python main.py -t webrtc
```

Then open:

```text
http://localhost:7860/client
```

Daily lets the bot join a Daily room:

```bash
uv run python main.py -t daily
```

Use this for runner options such as host and port:

```bash
uv run python main.py --help
```

## Selecting models

You can swap models without touching the pipeline:

- **STT:** `saaras:v3`, `saaras:v2.5`, `saarika:v2.5`
- **TTS:** `bulbul:v2`, `bulbul:v3`, `bulbul:v3-beta`
- **LLM:** any Nebius Token Factory model id, such as `openai/gpt-oss-120b` or `openai/gpt-oss-20b`

For Sarvam TTS, change `SARVAM_TTS_VOICE` to a supported voice id. For Sarvam STT, change `SARVAM_STT_LANGUAGE` to the language code you want to transcribe.

## Project layout

| File | Role |
| --- | --- |
| `main.py` | `bot()` pipeline: transport, Sarvam STT/TTS, Nebius LLM, context |
| `flow.png` | Architecture diagram for the voice pipeline |
| `pyproject.toml` | Dependencies and Python version |
| `.env.example` | Environment variable template |
| `app/`, `public/`, `package.json` | Published project website |

## Note on "PyTorch was not found"

If you see a Hugging Face or transformers message about PyTorch missing, it is usually harmless for this demo. The app uses Sarvam and Nebius over the network, not local Hugging Face checkpoints. Install `torch` only if you add local model code that needs it.

## Deployment notes

The voice agent can be deployed wherever a Python ASGI app and outbound network access are available. For production, store API keys as platform secrets, restrict runner origins with `PIPECAT_ALLOWED_ORIGINS`, and use Daily or a production WebRTC architecture for remote users.

The included website is a separate Next.js project page that explains the architecture, setup, and model choices.

## License

MIT
