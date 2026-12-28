import test from "node:test";
import assert from "node:assert/strict";
import { getTableConfig } from "drizzle-orm/pg-core";
import { videos } from "../schemas/video.schema.js";

const config = getTableConfig(videos);
const column = (name) => config.columns.find((entry) => entry.name === name);
const index = (name) => config.indexes.find((entry) => entry.config.name === name);

test("the video table has the columns the services write", () => {
  for (const name of ["id", "title", "author", "description", "url", "created_at", "updated_at"]) {
    assert.ok(column(name), `missing column ${name}`);
  }
  assert.equal(column("url").notNull, true);
  assert.equal(column("created_at").notNull, true);
});

test("the same object cannot become two video rows", () => {
  const unique = index("videos_url_key");

  assert.ok(unique, "expected a unique index on url");
  assert.equal(unique.config.unique, true);
  assert.deepEqual(
    unique.config.columns.map((entry) => entry.name),
    ["url"]
  );
});

test("the newest-first listing has an index to read", () => {
  const createdAt = index("videos_created_at_idx");

  assert.ok(createdAt, "expected an index on created_at");
  assert.deepEqual(
    createdAt.config.columns.map((entry) => entry.name),
    ["created_at"]
  );
});
