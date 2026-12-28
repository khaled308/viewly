import "./env.js";
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

let server;
let baseUrl;

before(async () => {
  // A presigned URL is signed locally, so the client only needs an endpoint to
  // put in the URL: nothing is called.
  process.env.AWS_ENDPOINT = "http://127.0.0.1:9000";

  const { createApp } = await import("../index.js");
  server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("watching a key answers a signed url for that object", async () => {
  const response = await fetch(`${baseUrl}/api/watch/clip.mp4`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.ok(
    body.signedUrl.startsWith("http://127.0.0.1:9000/test-bucket/clip.mp4"),
    body.signedUrl
  );
  assert.match(body.signedUrl, /X-Amz-Signature=/);
  // The URL is only good for an hour.
  assert.match(body.signedUrl, /X-Amz-Expires=3600/);
});

test("an unknown route answers 404", async () => {
  const response = await fetch(`${baseUrl}/api/nope`);

  assert.equal(response.status, 404);
});
