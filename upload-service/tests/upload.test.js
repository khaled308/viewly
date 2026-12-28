import "./env.js";
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { startS3Stub } from "./s3-stub.js";

let stub;
let server;
let baseUrl;

// The app is imported after the stub is listening, because the S3 client is
// built once, at import, from the environment.
before(async () => {
  stub = await startS3Stub();
  process.env.AWS_ENDPOINT = stub.endpoint;

  const { createApp } = await import("../index.js");
  server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await stub.close();
});

const post = (path, body) =>
  fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

test("initialize without a file name is a bad request", async () => {
  const response = await post("/api/upload/initialize", {});

  assert.equal(response.status, 400);
});

test("initialize opens a multipart upload and answers its id", async () => {
  const response = await post("/api/upload/initialize", { fileName: "clip.mp4" });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.uploadId, "stub-upload-id");

  const initiate = stub.calls.find((call) => call.query.includes("uploads"));
  assert.ok(initiate, "the S3 stub should have seen a CreateMultipartUpload");
  assert.equal(initiate.path, "/test-bucket/clip.mp4");
});

test("a chunk without a file is a bad request", async () => {
  const response = await post("/api/upload/chunk", {
    chunkIndex: "1",
    fileName: "clip.mp4",
    uploadId: "stub-upload-id",
  });

  assert.equal(response.status, 400);
});

test("complete without the parts is a bad request", async () => {
  const response = await post("/api/upload/complete", {
    fileName: "clip.mp4",
    uploadId: "stub-upload-id",
    title: "A clip",
    author: "khaled",
  });

  assert.equal(response.status, 400);
});

test("an unknown route answers 404", async () => {
  const response = await fetch(`${baseUrl}/api/upload/nope`);

  assert.equal(response.status, 404);
});
