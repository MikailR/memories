-- Increase images bucket file size limit from 5MB to 20MB
-- Modern phone photos (iPhone, Pixel) regularly exceed 5MB
UPDATE storage.buckets
SET file_size_limit = 20971520  -- 20MB
WHERE id = 'images';
