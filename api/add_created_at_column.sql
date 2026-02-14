-- Add created_at column to rides table for 24-hour auto-delete functionality
-- Run this SQL command in your database to add the timestamp column

ALTER TABLE rides ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Update existing records to have created_at timestamp
UPDATE rides SET created_at = NOW() WHERE created_at IS NULL;

-- Optional: Add index for better performance
CREATE INDEX idx_rides_created_at ON rides(created_at);

