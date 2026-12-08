import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { community, links, nextMeetup, organizers, faq } from "../frontend/data/community.js";
import { sanitizeUrl } from "../frontend/app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

test("frontend/index.html has required structure and hooks", () => {
  const html = fs.readFileSync(path.join(rootDir, "frontend", "index.html"), "utf8");
  const h1Matches = html.match(/<h1\b/gi) || [];

  assert.equal(h1Matches.length, 1, "Expected exactly one <h1>");
  assert.match(html, /<main\b/i);
  assert.match(html, /data-meetup/);
  assert.match(html, /data-organizers/);
  assert.match(html, /data-faq/);
  assert.match(html, /<script[^>]*type="module"[^>]*src="\.\/app\.js"/i);
});

test("community data exports have valid shapes", () => {
  assert.equal(typeof community.name, "string");
  assert.ok(community.name.length > 0);
  assert.equal(typeof community.independentNotice, "string");
  assert.ok(community.independentNotice.length > 0);

  assert.ok(["tba", "scheduled"].includes(nextMeetup.status));
  assert.ok(Array.isArray(organizers) && organizers.length >= 1);
  assert.ok(Array.isArray(faq) && faq.length >= 3);
});

test("all configured URLs pass sanitizeUrl", () => {
  for (const [key, value] of Object.entries(links)) {
    if (value) {
      assert.ok(sanitizeUrl(value) !== "", `links.${key} failed sanitizeUrl`);
    }
  }

  if (nextMeetup.rsvpUrl) {
    assert.ok(sanitizeUrl(nextMeetup.rsvpUrl) !== "", "nextMeetup.rsvpUrl failed sanitizeUrl");
  }

  for (const [index, person] of organizers.entries()) {
    if (person.url) {
      assert.ok(sanitizeUrl(person.url) !== "", `organizers[${index}].url failed sanitizeUrl`);
    }
  }
});

test("sanitizeUrl allows https/mailto and rejects unsafe schemes", () => {
  assert.equal(sanitizeUrl("https://example.com"), "https://example.com/");
  assert.equal(sanitizeUrl("mailto:test@example.com"), "mailto:test@example.com");

  assert.equal(sanitizeUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeUrl("data:text/html,x"), "");
  assert.equal(sanitizeUrl("http://example.com"), "");
  assert.equal(sanitizeUrl("vbscript:msgbox(1)"), "");
  assert.equal(sanitizeUrl("/relative/path"), "");
});

test("frontend/app.js does not use innerHTML", () => {
  const appJs = fs.readFileSync(path.join(rootDir, "frontend", "app.js"), "utf8");
  assert.equal(appJs.includes("innerHTML"), false);
});
