![Formatarr: convert your media library with simple rules](docs/assets/banner.png)

A user-friendly alternative to Tdarr: automatically convert your media library with simple rules, from a clean web interface. No ffmpeg knowledge required.

![Queue page with two running jobs](docs/assets/queue.png)

## Features

- **Libraries**: point Formatarr at your media folders, scan them on a schedule or when files change.
- **Rules**: describe the format your files should have, Formatarr converts the ones that differ.
- **Workers**: run ffmpeg on one or several machines, with Intel, AMD or NVIDIA hardware encoding.
- **Radarr / Sonarr**: rescan your media after each conversion.
- **Web UI**: follow the queue and inspect every file, in English or French.

## Installation

Formatarr is made of a **server** (API and web interface), which scans your libraries and queues jobs, and one or more **workers**, which run them.

> [!WARNING]
> Converted files replace the originals and no backup is kept. Try your rules on a copy first.

### 1. Server

```yaml
services:
  formatarr:
    image: ghcr.io/bassintag/formatarr:latest
    restart: unless-stopped
    ports:
      - "8080:80"
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Etc/UTC
    volumes:
      - ./config:/config
      - /path/to/media:/media
```

Run `docker compose up -d`, open `http://<server-ip>:8080` and create your account.

The `PUID` / `PGID` user needs write access to your media folders. Behind a reverse proxy, serve Formatarr at the root of a domain (sub-paths are not supported) and allow large uploads and streaming responses.

### 2. Worker

In **Settings > Workers**, click **Add worker** and copy the token: it is shown only once. Then start the worker from another folder, on the same machine or on another one:

```yaml
services:
  worker:
    image: ghcr.io/bassintag/formatarr-worker:latest
    restart: unless-stopped
    environment:
      API_URL: http://<server-ip>:8080/api
      WORKER_TOKEN: <token>
    volumes:
      - work:/work

volumes:
  work:
```

### 3. First library

In **Libraries**, click **Add library**, enter a folder as the server sees it (for example `/media/movies`), enable some [rules](#rules), then click **Scan**.

To update, run `docker compose pull && docker compose up -d`.

### Other examples

These files run the server and a worker together. Set `WORKER_TOKEN` (and optionally `MEDIA_DIR`) in a `.env` file next to them.

- [CPU](docker/compose/cpu.yml)
- [Intel](docker/compose/intel.yml)
- [AMD](docker/compose/amd.yml)
- [NVIDIA](docker/compose/nvidia.yml)

## Workers

Pick the image matching your hardware:

| Encoding           | Image tag | Container needs                                                                                                                                   |
| ------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| CPU                | `latest`  | nothing                                                                                                                                           |
| Intel (amd64 only) | `intel`   | the `/dev/dri` device                                                                                                                             |
| AMD                | `amd`     | the `/dev/dri` device                                                                                                                             |
| NVIDIA             | `nvidia`  | the [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html) and a GPU reservation |

At startup, a worker logs the `hardware encoders` it detected. Codecs your GPU can't encode fall back to the CPU.

- No shared storage is needed: workers download each file, convert it and upload the result. `/work` needs room for both.
- A worker runs one job at a time. To run more in parallel, add more workers, each with its own token.

| Variable                | Description                                                  |
| ----------------------- | ------------------------------------------------------------ |
| `API_URL`               | Server URL, ending with `/api`                               |
| `WORKER_TOKEN`          | Token of this worker                                         |
| `HARDWARE_ACCELERATION` | `false` to encode on the CPU (default in the `latest` image) |
| `WORK_DIR`              | Temporary files folder (default `/work`)                     |

## Rules

Each library has its own rules, all optional:

<img src="docs/assets/library-rules.png" alt="Rules of a library" width="480">

| Rule               | Values                                                  |
| ------------------ | ------------------------------------------------------- |
| Container          | MKV, MP4                                                |
| Video codec        | H264, HEVC, AV1, VP9                                    |
| Max resolution     | 2160p, 1080p, 720p                                      |
| Max bitrate        | video bitrate, in Mbps                                  |
| Audio codec        | AAC, AC3, EAC3, Opus, MP3, FLAC                         |
| Subtitle languages | languages to keep, as tagged in your files (`eng, fre`) |

### Examples

| Goal                      | Rules to enable                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------- |
| Play on most devices      | Container **MP4**, Video codec **H264**, Max resolution **1080p**, Audio codec **AAC** |
| Save disk space           | Container **MKV**, Video codec **HEVC**, Max resolution **1080p**, Max bitrate **10**  |
| Remove unwanted subtitles | Subtitle languages **eng, fre**                                                        |

### How rules apply

- A file matching every enabled rule is left untouched. Otherwise, only the unmet rules are applied and everything else is copied. For example, the bitrate cap only applies to files above it.
- Max resolution compares the video height: 3840×1600 is downscaled to 1080p, 1920×800 is not.
- Subtitles without a language are always kept. An empty language list removes all the others.
- Converting to MP4 drops image-based subtitles (PGS, VobSub) and converts incompatible audio to AAC.

## Radarr / Sonarr

1. In **Settings > Integrations**, click **Add integration** with the URL and API key of your instance, then click **Test**.
2. Enable the integration on each library it manages.

Radarr and Sonarr must see your files under the same paths as Formatarr.

## License

MIT, see [LICENSE](LICENSE).
