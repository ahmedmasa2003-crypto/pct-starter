-- "Book and pass the official exam" is removed from every checklist (Ahmed's
-- decision): it was the only self-reported tick left, and the proof +
-- review step already covers it. Its ticks are removed with it (CASCADE).
DELETE FROM cert_topics WHERE title_en = 'Book and pass the official exam';
