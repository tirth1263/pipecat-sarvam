import os
from typing import Any

from dotenv import load_dotenv
from loguru import logger

from pipecat.audio.vad.silero import SileroVADAnalyzer
from pipecat.frames.frames import LLMRunFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.worker import PipelineParams, PipelineWorker
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import (
    LLMContextAggregatorPair,
    LLMUserAggregatorParams,
)
from pipecat.runner.types import RunnerArguments
from pipecat.runner.utils import create_transport
from pipecat.services.nebius import NebiusLLMService
from pipecat.services.sarvam import SarvamTTSService
from pipecat.services.sarvam.stt import SarvamSTTService
from pipecat.transports.base_transport import BaseTransport, TransportParams
from pipecat.transports.daily.transport import DailyParams
from pipecat.workers.runner import WorkerRunner

load_dotenv(override=True)


SYSTEM_PROMPT = os.getenv(
    "ASSISTANT_SYSTEM_PROMPT",
    (
        "You are a warm, concise real-time voice assistant for Indian users. "
        "Your answers are spoken aloud, so keep them natural, brief, and easy to hear. "
        "Avoid markdown, long lists, emojis, and special formatting. "
        "When helpful, you can understand and respond to Indian-language context."
    ),
)


def required_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def optional_float(name: str) -> float | None:
    value = os.getenv(name)
    return float(value) if value else None


def optional_int(name: str) -> int | None:
    value = os.getenv(name)
    return int(value) if value else None


def optional_bool(name: str, default: bool = False) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def compact_settings(settings: dict[str, Any]) -> dict[str, Any]:
    return {key: value for key, value in settings.items() if value is not None}


transport_params = {
    "daily": lambda: DailyParams(
        audio_in_enabled=True,
        audio_out_enabled=True,
    ),
    "webrtc": lambda: TransportParams(
        audio_in_enabled=True,
        audio_out_enabled=True,
    ),
}


async def run_bot(transport: BaseTransport, runner_args: RunnerArguments):
    logger.info("Starting Pipecat + Sarvam voice agent")

    sarvam_api_key = required_env("SARVAM_API_KEY")
    nebius_api_key = required_env("NEBIUS_API_KEY")

    stt_settings = compact_settings(
        {
            "model": os.getenv("SARVAM_STT_MODEL", "saaras:v3"),
            "language": os.getenv("SARVAM_STT_LANGUAGE", "en-IN"),
            "vad_signals": optional_bool("SARVAM_STT_VAD_SIGNALS", False),
            "high_vad_sensitivity": (
                True if optional_bool("SARVAM_STT_VAD_SIGNALS", False) else None
            ),
        }
    )
    stt = SarvamSTTService(
        api_key=sarvam_api_key,
        mode=os.getenv("SARVAM_STT_MODE", "transcribe"),
        settings=SarvamSTTService.Settings(**stt_settings),
    )

    llm_settings = compact_settings(
        {
            "model": os.getenv("NEBIUS_MODEL", "openai/gpt-oss-120b"),
            "temperature": optional_float("NEBIUS_TEMPERATURE") or 0.4,
            "max_tokens": optional_int("NEBIUS_MAX_TOKENS") or 700,
        }
    )
    llm = NebiusLLMService(
        api_key=nebius_api_key,
        settings=NebiusLLMService.Settings(**llm_settings),
    )

    tts_settings = compact_settings(
        {
            "model": os.getenv("SARVAM_TTS_MODEL", "bulbul:v2"),
            "voice": os.getenv("SARVAM_TTS_VOICE", "anushka"),
            "language": os.getenv("SARVAM_TTS_LANGUAGE", "hi-IN"),
            "pace": optional_float("SARVAM_TTS_PACE"),
            "pitch": optional_float("SARVAM_TTS_PITCH"),
            "loudness": optional_float("SARVAM_TTS_LOUDNESS"),
            "temperature": optional_float("SARVAM_TTS_TEMPERATURE"),
        }
    )
    tts = SarvamTTSService(
        api_key=sarvam_api_key,
        settings=SarvamTTSService.Settings(**tts_settings),
    )

    context = LLMContext()
    context.add_message({"role": "developer", "content": SYSTEM_PROMPT})

    user_aggregator, assistant_aggregator = LLMContextAggregatorPair(
        context,
        user_params=LLMUserAggregatorParams(vad_analyzer=SileroVADAnalyzer()),
    )

    pipeline = Pipeline(
        [
            transport.input(),
            stt,
            user_aggregator,
            llm,
            tts,
            transport.output(),
            assistant_aggregator,
        ]
    )

    worker = PipelineWorker(
        pipeline,
        params=PipelineParams(
            enable_metrics=True,
            enable_usage_metrics=True,
        ),
        idle_timeout_secs=runner_args.pipeline_idle_timeout_secs,
    )

    @transport.event_handler("on_client_connected")
    async def on_client_connected(transport, client):
        logger.info("Client connected")
        context.add_message(
            {
                "role": "developer",
                "content": (
                    "Greet the user in one short sentence, introduce yourself as a "
                    "Sarvam-powered voice assistant, and invite them to speak."
                ),
            }
        )
        await worker.queue_frames([LLMRunFrame()])

    @transport.event_handler("on_client_disconnected")
    async def on_client_disconnected(transport, client):
        logger.info("Client disconnected")
        await worker.cancel()

    runner = WorkerRunner(handle_sigint=runner_args.handle_sigint)
    await runner.add_workers(worker)
    await runner.run()


async def bot(runner_args: RunnerArguments):
    """Entry point used by the Pipecat development runner."""
    transport = await create_transport(runner_args, transport_params)
    await run_bot(transport, runner_args)


if __name__ == "__main__":
    from pipecat.runner.run import main

    main()
