-- Follow-up to 20261026000000_data_cleanup: a title fixed by hand in a local
-- admin before that migration was generated, so the scan skipped it.
-- Guarded by the old value, like the original.
UPDATE "Song" SET title = 'ተመስገን እንጂ ምን ልበል', "titleLatin" = 'Temesgen Enji Men Lebel'
WHERE slug = 'tamrat-haileakiel-damatemesgen-enji-men-lebel-tamrat-haile'
  AND title IS NOT DISTINCT FROM 'Tamrat Haile/Akiel Dama/Temesgen Enji Men Lebel'
  AND "titleLatin" IS NOT DISTINCT FROM NULL;
