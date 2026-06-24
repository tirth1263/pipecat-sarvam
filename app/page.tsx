import {
  AudioLines,
  Bot,
  BrainCircuit,
  ExternalLink,
  Github,
  Languages,
  Mic,
  Radio,
  Server,
  Sparkles,
  Terminal,
  Waves,
} from "lucide-react";

const repoUrl = "https://github.com/tirth1263/pipecat-sarvam";
const assetBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const steps = [
  ["01", "Audio enters", "Browser or Daily streams microphone audio into Pipecat."],
  ["02", "Sarvam STT", "Streaming speech recognition converts Indic speech to text."],
  ["03", "Context", "The user turn is saved before the reply is generated."],
  ["04", "Nebius LLM", "An OpenAI-compatible model writes a concise spoken answer."],
  ["05", "Sarvam TTS", "Text is synthesized into Indian-language speech."],
  ["06", "Audio out", "The response streams back through WebRTC or Daily."],
];

const commands = [
  ["Install", "uv sync"],
  ["WebRTC", "uv run python main.py -t webrtc"],
  ["Daily", "uv run python main.py -t daily"],
];

export default function Home() {
  return (
    <main>
      <header className="topbar" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Pipecat Sarvam home">
          <span className="brandIcon">
            <AudioLines size={18} />
          </span>
          Pipecat + Sarvam
        </a>
        <nav>
          <a href="#pipeline">Pipeline</a>
          <a href="#run">Run</a>
          <a href="#models">Models</a>
          <a className="iconLink" href={repoUrl} target="_blank" rel="noreferrer">
            <Github size={18} />
            <span>GitHub</span>
          </a>
        </nav>
      </header>

      <section className="hero" id="top">
        <img
          className="heroImage"
          src={`${assetBasePath}/flow.png`}
          alt=""
          aria-hidden="true"
        />
        <div className="heroOverlay">
          <p className="eyebrow">Real-time voice AI for Indian-language workflows</p>
          <h1>Pipecat + Sarvam Voice Agent</h1>
          <p className="heroCopy">
            A minimal streaming assistant that listens through WebRTC or Daily, transcribes
            with Sarvam, thinks through Nebius Token Factory, and speaks back with Sarvam TTS.
          </p>
          <div className="heroActions">
            <a className="primaryAction" href={repoUrl} target="_blank" rel="noreferrer">
              <Github size={18} />
              View repository
            </a>
            <a className="secondaryAction" href="#run">
              <Terminal size={18} />
              Run locally
            </a>
          </div>
        </div>
      </section>

      <section className="introBand" aria-label="Project highlights">
        <div>
          <Mic size={22} />
          <span>Streaming STT</span>
        </div>
        <div>
          <BrainCircuit size={22} />
          <span>Nebius LLM</span>
        </div>
        <div>
          <Waves size={22} />
          <span>Sarvam TTS</span>
        </div>
        <div>
          <Radio size={22} />
          <span>WebRTC + Daily</span>
        </div>
      </section>

      <section className="section" id="pipeline">
        <div className="sectionHeading">
          <p className="eyebrow">How it works</p>
          <h2>One pipeline, seven clear stages.</h2>
          <p>
            The bot keeps the voice loop easy to inspect: transport input, Sarvam STT,
            user context, Nebius LLM, Sarvam TTS, transport output, and assistant context.
          </p>
        </div>
        <div className="diagramFrame">
          <img
            src={`${assetBasePath}/flow.png`}
            alt="Pipecat Sarvam voice pipeline diagram"
          />
        </div>
        <div className="stepsGrid">
          {steps.map(([number, title, body]) => (
            <article className="step" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section split" id="run">
        <div className="sectionHeading">
          <p className="eyebrow">Get started</p>
          <h2>Browser testing first, Daily when you need remote rooms.</h2>
          <p>
            Copy `.env.example` to `.env`, add keys for Sarvam and Nebius, then start
            the Pipecat runner. The built-in browser client is served at `/client`.
          </p>
        </div>
        <div className="terminalPanel" aria-label="Install and run commands">
          {commands.map(([label, command]) => (
            <div className="commandRow" key={label}>
              <span>{label}</span>
              <code>{command}</code>
            </div>
          ))}
          <div className="commandRow">
            <span>Client</span>
            <code>http://localhost:7860/client</code>
          </div>
        </div>
      </section>

      <section className="section featureGrid" id="models">
        <article>
          <Languages size={28} />
          <h2>Indic speech focus</h2>
          <p>
            Sarvam STT and TTS are built for Indian-language experiences. Tune language,
            model, and voice from environment variables.
          </p>
        </article>
        <article>
          <Bot size={28} />
          <h2>OpenAI-compatible replies</h2>
          <p>
            Nebius Token Factory powers the chat step with `openai/gpt-oss-120b` by
            default, and any compatible model id can be swapped in.
          </p>
        </article>
        <article>
          <Server size={28} />
          <h2>Runner-ready transport</h2>
          <p>
            Pipecat's development runner handles WebRTC setup, Daily session details,
            FastAPI routes, and the local browser client.
          </p>
        </article>
        <article>
          <Sparkles size={28} />
          <h2>Small, readable codebase</h2>
          <p>
            The backend stays concentrated in `main.py`, making it simple to customize
            the pipeline, prompts, voices, and model choices.
          </p>
        </article>
      </section>

      <section className="section envSection" aria-label="Environment variables">
        <div className="sectionHeading">
          <p className="eyebrow">Configuration</p>
          <h2>Environment-driven by design.</h2>
        </div>
        <pre>
          <code>{`SARVAM_API_KEY=your_sarvam_api_key
NEBIUS_API_KEY=your_nebius_api_key
NEBIUS_MODEL=openai/gpt-oss-120b
SARVAM_STT_MODEL=saaras:v3
SARVAM_TTS_MODEL=bulbul:v2
SARVAM_TTS_VOICE=anushka`}</code>
        </pre>
      </section>

      <footer>
        <span>Built with Pipecat, Sarvam AI, and Nebius Token Factory.</span>
        <a href={repoUrl} target="_blank" rel="noreferrer">
          Repository <ExternalLink size={15} />
        </a>
      </footer>
    </main>
  );
}
