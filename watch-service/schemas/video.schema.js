import {
  pgTable,
  serial,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// One row per uploaded video. The watch service keeps its own copy of this
// table definition; the two have to stay identical or the two services
// disagree about the table they share.
export const videos = pgTable(
  "videos",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    author: text("author").notNull(),
    description: text("description"),
    // The location of the uploaded object. A complete-upload can be retried, so
    // the column is unique: the same object cannot become two videos.
    url: text("url").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("videos_url_key").on(table.url),
    // The home page lists newest first, which is this index read backwards.
    index("videos_created_at_idx").on(table.createdAt),
  ]
);
