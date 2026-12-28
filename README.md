# Homescribe

[![CI](https://github.com/Mazoriksay/homescribe/actions/workflows/ci.yml/badge.svg)](https://github.com/Mazoriksay/homescribe/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Mazoriksay/homescribe)](https://github.com/Mazoriksay/homescribe/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Turn voice notes, recordings, videos and links into a timestamped transcript,
a short summary and a to-do list, on your own computer or home server.
Speech recognition (Whisper) and summaries (a local LLM through Ollama) run
locally; nothing leaves the machine unless you choose a cloud API.

![A recording in Homescribe: the summary and to-do list above the player and the transcript](docs/screenshots/recording.png)

- **Fast on a home GPU:** a 22-minute recording is transcribed in about 40 s
  on an RTX 5070 Ti (batched faster-whisper); it also runs on a CPU.
- **Transcripts you can use:** sentence-sized segments with clickable
  timestamps, full-text search across everything, copy as text.
- **Summaries and to-dos** from the model you pick, with your own instructions
  or ready-made presets (meeting, lecture, YouTube review, tutorial, podcast and more). Long recordings are
  summarised in parts.
- **Links too:** paste a video or audio link (YouTube and anything else
  yt-dlp supports); a small browser extension keeps YouTube signed in.
- **Made for a home:** one-command install (Windows, Linux, macOS), English
  and Russian UI, light and dark theme, works on a phone, fits into a home
  dashboard. No accounts; only your local network gets in.

| Transcript                                                     | Search                                                   | Phone                                                 |
| -------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| ![Transcript with timestamps](docs/screenshots/transcript.png) | ![Search across recordings](docs/screenshots/search.png) | ![On a phone, dark theme](docs/screenshots/phone.png) |

**How it compares.** Good self-hosted tools already do this; pick by what
you need. As of October 2026 (from their READMEs):

|                       | Homescribe                                       | [Speakr](https://github.com/murtaza-nasir/speakr) | [OpenTranscribe](https://github.com/attevon-llc/OpenTranscribe) | [Scriberr](https://github.com/rishikanthc/Scriberr) |
| --------------------- | ------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------- |
| Speaker labels        | no                                               | yes                                               | yes                                                             | yes                                                 |
| Summaries, local LLM  | yes                                              | yes                                               | yes                                                             | yes                                                 |
| Links (yt-dlp)        | yes, with YouTube sign-in by a browser extension | no                                                | yes                                                             | yes                                                 |
| Export                | SRT, VTT, text, Markdown                         | SRT, DOCX, Markdown and templates                 | SRT, VTT, TXT                                                   | SRT, TXT, JSON                                      |
| Search in transcripts | yes                                              | yes, plus chat                                    | yes, plus chat                                                  | titles only                                         |
| Users                 | none, local network only                         | many, SSO                                         | many, SSO                                                       | one admin                                           |
| Install               | one command; sizes models to your GPU            | Docker Compose by hand                            | one command; Windows installer                                  | Docker Compose, Homebrew                            |
| What runs             | the app, Whisper, Ollama                         | the app plus a WhisperX service                   | the app, workers, OpenSearch and more                           | the app (Go + Python)                               |
| License               | MIT                                              | AGPL-3.0                                          | AGPL-3.0                                                        | MIT                                                 |

Homescribe is for one household: the least to set up and run, links
included, nothing to sign in to. If you need to know who said what, or
accounts for several people, Speakr or OpenTranscribe fit better today.

**Install** (needs Docker; the installer offers to set it up):

```sh
curl -fsSL https://raw.githubusercontent.com/mazoriksay/homescribe/main/install.sh | bash   # Linux, macOS
```

```powershell
irm https://raw.githubusercontent.com/mazoriksay/homescribe/main/install.ps1 | iex           # Windows
```

More in [Install](#install). The design and API are in [`SPEC.md`](SPEC.md).

**Status:** stages 1–3 of 5 are done (transcription, summaries and search,
links, a one-command installer). Recording in the browser and offline use
come next.

## Start and stop

After installing, the install folder (`~/homescribe`, on Windows
`%USERPROFILE%\homescribe`) has everything you need:

| What                   | Windows (double-click)  | Linux, macOS                     |
| ---------------------- | ----------------------- | -------------------------------- |
| Start, open in browser | `Start Homescribe.cmd`  | `~/homescribe/homescribe start`  |
| Stop, free the memory  | `Stop Homescribe.cmd`   | `~/homescribe/homescribe stop`   |
| What is running        | `Homescribe status.cmd` | `~/homescribe/homescribe status` |
| Get the newest version | `Update Homescribe.cmd` | `~/homescribe/homescribe update` |

On Windows the installer can also add "Homescribe - start" and
"Homescribe - stop" to the Start menu. Stopping keeps all recordings, models
and settings. The installer asks whether Homescribe should start with the
computer (default: no); run it again with `--autostart` / `-Autostart` or
`--no-autostart` / `-NoAutostart` to change that.

## Install

One command sets everything up. It checks Docker and offers to install it,
finds an NVIDIA GPU (and offers the NVIDIA Container Toolkit on Linux), then
asks what to download and shows a summary before anything is pulled:

- where speech recognition runs: the GPU, the CPU, or not on this computer;
- the Whisper model: `large-v3` (about 3.1 GB, best), `large-v3-turbo`
  (1.6 GB, much faster), `medium` (1.5 GB) or `small` (0.5 GB, for a CPU);
- a local AI for summaries: `qwen2.5:7b` (4.7 GB, good in Russian),
  `llama3.1:8b` (4.9 GB), `qwen2.5:3b` (1.9 GB) or none (a cloud API in
  Settings, or no summaries).

Each option shows its download size and how much memory it uses (video
memory on a GPU). Transcription runs first and the summary after it, but
each model stays loaded for a while after use (Whisper 10 s, Ollama about 5
minutes), so plan for both at once: for example `large-v3` (~4.5 GB) plus
`qwen2.5:7b` (~6 GB) need about 10.5 GB, and about 3 GB more on a GPU with
room for the faster batched recognition. The summary before downloading adds
this up; when it is more than the GPU has, the models take turns: Whisper
leaves video memory before the summary and the summary model after it, which
makes each recording about 10 s longer. The same switch, "Take turns on the
GPU", is in Settings → Video memory, for example for a large model you run in
Ollama outside Homescribe.

Models you already have are marked as downloaded and are not fetched again.
Downloads show their progress and resume where they stopped if the
connection drops; the speech model keeps downloading in Docker even if you
close the window, so running the installer again simply continues. Old image
versions are removed after an update, and models you no longer use (or
downloads you abandoned) are offered for deletion, so nothing piles up.

Then it finds a free port, starts everything and waits until it works.

**Linux / macOS**

```sh
curl -fsSL https://raw.githubusercontent.com/mazoriksay/homescribe/main/install.sh | bash
```

**Windows** (PowerShell; uses Docker Desktop)

```powershell
irm https://raw.githubusercontent.com/mazoriksay/homescribe/main/install.ps1 | iex
```

At the end it prints the addresses to open, for example
`http://192.168.1.20:8080`, and what the self-check found. The first start
downloads the speech model (about 3 GB).

To update, run the same command again. It keeps your port and settings.

Options skip the questions, for example
`bash install.sh --gpu --stt-model large-v3-turbo --llm-model qwen2.5:7b --yes`
or `.\install.ps1 -Cpu -SttModel small -NoLlm -Yes`: install folder, port,
GPU/CPU or no speech recognition here, the Whisper and summary models,
non-interactive. See `install.sh --help`.

What runs where: GPU acceleration works on Linux and on Windows with an
NVIDIA card. Docker on macOS has no GPU access, so speech recognition runs on
the CPU there (fine for voice notes, slow for hour-long recordings); point
Settings at a faster server if you have one.

### By hand with Docker Compose

The installer only writes `compose.yaml` and `.env` into `~/homescribe`. To
do it yourself:

```sh
mkdir homescribe && cd homescribe
curl -fsSLO https://raw.githubusercontent.com/mazoriksay/homescribe/main/compose.yaml
docker compose --profile gpu up -d     # or --profile cpu; add --profile llm-gpu for Ollama
```

Settings go into `.env` next to `compose.yaml` (see
[`.env.example`](.env.example)), for example `COMPOSE_PROFILES=gpu,llm-gpu`,
`HOMESCRIBE_PORT=8080`, `BASE_PATH=/homescribe` or `MAX_UPLOAD_MB=4096`. Data
lives in the `homescribe-data` volume. If something is missing, a notice at
the top of the page says what, and `GET /api/v1/health` lists the same checks.

To build the image from a checkout instead of pulling it:
`docker compose -f compose.yaml -f compose.dev.yaml --profile cpu up -d --build`.

## Transcribe a link

Paste a link under the upload area: YouTube and most video sites (via
[yt-dlp](https://github.com/yt-dlp/yt-dlp)), or a direct link to an audio or
video file. Only the audio is downloaded. The Docker image includes yt-dlp and
deno (the JavaScript runtime yt-dlp needs for YouTube) and keeps yt-dlp up to
date by itself; without Docker, install both and keep yt-dlp current.

If YouTube answers "Sign in to confirm you're not a bot" (common from server
and VPN addresses), the recording page offers **Connect YouTube**. In
Settings → YouTube either:

- install the Homescribe extension (Chrome, Edge, Yandex Browser, Opera,
  Brave: download it there, unpack, developer mode → "Load unpacked") and
  click "Connect this browser". It sends your youtube.com cookies to your
  server whenever they change, so they do not go stale. Firefox can load it
  only as a temporary add-on for now;
- or upload a `cookies.txt` exported for youtube.com in Netscape format.

Links that failed for this reason in the last 24 hours are tried again by
themselves once the cookies work. Use a separate Google account if you can:
the cookies sign the server in to it.

Links to this server or the local network are refused unless
`URL_IMPORT_ALLOW_PRIVATE=true` (for example to import from a NAS). Respect the
terms of the sites you download from.

## Put it in your home hub

Serve Homescribe under a path of the hub's own address, for example
`https://home.example.com/homescribe/`, with one reverse proxy in front of
both. One origin means no cross-origin embedding rules, no mixed
`http`/`https` and one certificate.

1. Set `BASE_PATH=/homescribe` for Homescribe.
2. Route `/homescribe/*` to Homescribe unchanged (do not strip the prefix) and
   everything else to the hub. A ready Caddy example is in
   [`deploy/Caddyfile.example`](deploy/Caddyfile.example).
3. In the hub, show `<iframe src="/homescribe/?lang=ru&theme=dark"
allow="microphone; clipboard-write; autoplay">`. The page posts
   `{ source: 'homescribe', type: 'ready' | 'navigate', path }` to the hub when
   it has loaded and on every navigation.

Behind a proxy every request comes from the proxy, so keep the proxy itself
reachable only from your LAN or tailnet.

If the hub stays on a different origin, list it in `FRAME_ANCESTORS` instead
(SPEC.md §11.1).

## HTTPS without your own certificate authority

Browsers need HTTPS for the microphone and for installing the app on a phone.
A self-signed certificate means installing it on every device, so use one of
these instead. Neither is tested by this project on your network; both are the
providers' documented setups.

**Tailscale (no domain, nothing to open):** with MagicDNS and HTTPS
certificates enabled for your tailnet, on the server run

```sh
tailscale serve --bg 8080
```

and open `https://<machine>.<tailnet>.ts.net/` on any device in the tailnet.
For the hub setup above, point `tailscale serve` at the proxy instead of at
Homescribe.

**Your own domain with Let's Encrypt (DNS challenge):** works for a server that
is only reachable on the LAN, because the certificate is proven through a DNS
record, not an open port. Use a reverse proxy with your DNS provider's plugin,
for example Caddy (see [`deploy/Caddyfile.example`](deploy/Caddyfile.example)),
and point the domain at the server's LAN address.

## Run without Docker

Requires Node.js 24, npm and `ffmpeg`/`ffprobe` on the `PATH`.

```sh
npm install
cp .env.example .env   # point STT_BASE_URL / LLM_BASE_URL at your servers
npm run build
npm start              # http://<this-machine>:8080
```

Only clients from `ALLOWED_NETWORKS` (loopback and private ranges by default)
are served. All settings are listed in [`.env.example`](.env.example) and
[`SPEC.md` §9](SPEC.md#9-configuration).

## Development

```sh
npm run dev:server     # API with reload
npm run dev:web        # Vite dev server, proxies /api
npm run typecheck && npm run lint && npm test
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for branches, commits and releases.
