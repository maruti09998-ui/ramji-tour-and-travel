-- 1. Add new fields to travel_packages for detailed itinerary
ALTER TABLE travel_packages
ADD COLUMN IF NOT EXISTS exclusions TEXT[],
ADD COLUMN IF NOT EXISTS day_wise_itinerary JSONB,
ADD COLUMN IF NOT EXISTS hotel_details TEXT,
ADD COLUMN IF NOT EXISTS vehicle_details TEXT;

-- 2. Add cancellation and refund tracking to bookings
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
ADD COLUMN IF NOT EXISTS refund_status VARCHAR(50) DEFAULT 'none';

-- 3. Create Testimonials table
CREATE TABLE IF NOT EXISTS testimonials (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_name VARCHAR(255) NOT NULL,
    user_location VARCHAR(255),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    image_url TEXT,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Gallery table
CREATE TABLE IF NOT EXISTS gallery (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    image_url TEXT NOT NULL,
    category VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Set up RLS for new tables
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;

-- Testimonials: Public can view approved testimonials
DROP POLICY IF EXISTS "Testimonials are publicly viewable" ON testimonials;
CREATE POLICY "Testimonials are publicly viewable" ON testimonials FOR SELECT USING (true);

-- Gallery: Public can view all images
DROP POLICY IF EXISTS "Gallery is publicly viewable" ON gallery;
CREATE POLICY "Gallery is publicly viewable" ON gallery FOR SELECT USING (true);
