import assert from "node:assert/strict";
import { test } from "node:test";
import { publishedLook } from "#routes/books/$id/-utils/published-book-look";
import captionTemplateFile from "@servenup/photo-data/captions/CAPTIONS.json";

/** A book on the portfolio with one page of two places, and the photo file the first one places. */
function file() {
  return {
    book: {
      id: "trip",
      name: "Trip",
      template: "",
      pages: [
        {
          id: "p1",
          layout: "pair-left",
          title: null,
          slots: [
            { photo: "photos/gate.json", caption: null },
            { photo: "photos/gone.json", caption: "Written by hand" },
          ],
        },
      ],
    },
    photos: { "photos/gate.json": { title: "The Gate", date: "2026-03-01" } },
  };
}

/** Whether the committed photo data has a Photo Book caption template to fill captions in from. */
const hasPhotoBookTemplate = (captionTemplateFile as { platform?: string }[]).some(
  (t) => t.platform === "photobook",
);

test("a place's caption is the one written by hand", () => {
  const look = publishedLook(file());
  const [, second] = file().book.pages[0]!.slots;
  assert.equal(look.captionFor(second!), "Written by hand");
});

test(
  "a place's caption is the Photo Book template filled in from its photo",
  { skip: !hasPhotoBookTemplate && "the photo data has no Photo Book caption template" },
  () => {
    const look = publishedLook(file());
    const [first] = file().book.pages[0]!.slots;
    assert.equal(look.captionFor(first!).split("\n")[0], "The Gate");
  },
);

test("a place whose photo the portfolio doesn't have has no photo and an empty caption", () => {
  const look = publishedLook(file());
  assert.equal(look.photo("photos/gone.json"), undefined);
  assert.equal(look.captionFor({ photo: "photos/gone.json", caption: null }), "");
  assert.deepEqual(look.photo("photos/gate.json"), { title: "The Gate", date: "2026-03-01" });
});
