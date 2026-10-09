INSERT INTO domains (slug, name_en, name_ar, icon)
VALUES ('artificial-intelligence', 'Artificial Intelligence', 'الذكاء الاصطناعي', 'brain')
ON DUPLICATE KEY UPDATE name_en = VALUES(name_en), name_ar = VALUES(name_ar), icon = VALUES(icon);
