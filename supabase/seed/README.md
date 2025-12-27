# Scripture Seed Data

## Books
Run `kjv_books.sql` to populate the books table.

## Verses
The KJV contains ~31,000 verses. You need to obtain the full KJV text data.

### Option 1: Download from Public API
```bash
# Use a public KJV API to download verses
# Example: https://bible-api.com or https://api.scripture.api.bible
```

### Option 2: Use Pre-formatted SQL
Download a KJV SQL dump from:
- https://github.com/scrollmapper/bible_databases
- Or use the `scripts/import-kjv.js` utility (see below)

### Import Script
We'll provide a Node.js script that:
1. Fetches KJV verse data from a public API
2. Formats it for our schema
3. Bulk inserts into the verses table

```bash
cd supabase/seed
node import-kjv.js
```

## Sample Data for Development
For quick testing, `sample_verses.sql` contains Genesis 1-3.
