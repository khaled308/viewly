# Viewly

A video platform split into four services, because upload, transcoding and playback are three
different problems: one is network, one is CPU, one is access control.

```
Browser ──▶ upload-service ──▶ S3 (multipart) + PostgreSQL (video record)
                   │
                   └── Kafka topic "transcode" ──▶ transcoder-service
                                                        │  ffmpeg → HLS ladder
                                                        └──▶ S3 (segments + playlists)
Browser ──▶ watch-service ──▶ signed S3 URLs (one hour)
```

## Services

| Service | What it does |
| --- | --- |
| `upload-service` | Opens a multipart upload to S3, records each part, writes the video row, then publishes the transcode job to Kafka |
| `transcoder-service` | Consumes the `transcode` topic, downloads the original, builds the HLS ladder with ffmpeg, uploads the playlists and segments |
| `watch-service` | Reads the video record and issues presigned playback URLs with a one-hour expiry, so the bucket stays private |
| `client` | Next.js front end: sign-in, upload, and a player |

Kafka and Zookeeper are in `docker-compose.yml`; the four services run alongside them, each with its
own `package.json` and Dockerfile where present.

## What is actually implemented

- **Multipart upload to S3.** `CreateMultipartUpload`, `UploadPart` and `CompleteMultipartUpload` in
  `upload-service/services/uploadS3.service.js`. The part size is a constant with a default of 50 MB
  (`FILE_PART_SIZE`), configurable through the environment.
- **Kafka handoff.** `upload-service/utils/kafka.js` produces to `transcode`; the transcoder consumes
  in group `my-app-group` and does the work per message.
- **Three HLS renditions.** 320x180 at 500k, 854x480 at 1000k, 1280x720 at 2500k, 10-second segments,
  written by ffmpeg through fluent-ffmpeg with a static binary.
- **Private playback.** The watch service signs URLs with `@aws-sdk/s3-request-presigner` and
  `expiresIn: 3600`.

## Running it

Each service reads its own environment. The ones that matter:

```
# upload-service and watch-service
DATABASE_URL, S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, KAFKA_BROKERS

# transcoder-service
KAFKA_BROKERS, S3_*, MP4_DIRECTORY, HLS_DIRECTORY

# client
NEXT_PUBLIC_API_URL
```

```sh
docker compose up zookeeper kafka
cd upload-service && npm install && npm start
cd transcoder-service && npm install && npm start
cd watch-service && npm install && npm start
cd client && npm install && npm run dev
```

## Tests

There is no test suite in this repository. The services are written as single entry points that
connect to Postgres, S3 and Kafka at startup, so nothing can be exercised without those dependencies
or without pulling the code apart into importable pieces. That refactor is deliberately not done
here: the repository is being edited by its author.

What CI does instead, so a broken file cannot land silently: installs each service, and syntax-checks
every JavaScript file with `node --check`.
