-- ==========================================
-- 0001_seed_data.sql
-- Base seed data for Ramji Travels
-- ==========================================

-- Insert Destinations
INSERT INTO destinations (id, name, country, city, image_url, popularity_score) VALUES
('d1000000-0000-0000-0000-000000000001', 'Jaipur', 'India', 'Jaipur', 'https://images.unsplash.com/photo-1477587458883-47145ed94245?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 100),
('d2000000-0000-0000-0000-000000000002', 'Kathmandu Valley', 'Nepal', 'Kathmandu', 'https://images.unsplash.com/photo-1581881067989-7e3eaf45f4f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 95),
('d3000000-0000-0000-0000-000000000003', 'Munnar', 'India', 'Munnar', 'https://images.unsplash.com/photo-1593693397690-362cb9666c59?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 90),
('d4000000-0000-0000-0000-000000000004', 'Pokhara', 'Nepal', 'Pokhara', 'https://images.unsplash.com/photo-1543731068-7e0f5beff43a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 85)
ON CONFLICT (id) DO NOTHING;

-- Insert Packages
INSERT INTO travel_packages (id, destination_id, title, description, price, duration_days, includes, exclusions, hotel_details, vehicle_details, image_url, day_wise_itinerary) VALUES
(
  'b1000000-0000-0000-0000-000000000001', 
  'd1000000-0000-0000-0000-000000000001', 
  'Golden Triangle Tour', 
  'Explore the rich heritage and architectural marvels of Delhi, Agra, and Jaipur.', 
  800.00, 
  6, 
  ARRAY['Daily Breakfast', 'Guided Tours', 'Monument Entry Fees'], 
  ARRAY['Flights', 'Personal Expenses'],
  '4-Star Heritage Hotels',
  'Private AC Sedan',
  'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  '[{"title": "Day 1: Arrival in Delhi", "description": "Pickup and hotel check-in. Evening free for leisure."}, {"title": "Day 2: Agra Sightseeing", "description": "Visit the majestic Taj Mahal and Agra Fort."}]'::jsonb
),
(
  'b2000000-0000-0000-0000-000000000002', 
  'd3000000-0000-0000-0000-000000000003', 
  'Kerala Backwaters & Beaches', 
  'Relax in the serene backwaters of Alleppey and the sun-kissed beaches of Kovalam.', 
  950.00, 
  7, 
  ARRAY['Houseboat Stay', 'All Meals on Houseboat', 'Airport Transfers'], 
  ARRAY['Flights', 'Travel Insurance'],
  'Premium Houseboat & 4-Star Beach Resorts',
  'Private AC SUV',
  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  '[{"title": "Day 1: Arrival in Kochi", "description": "Transfer to Munnar. Enjoy the scenic drive through tea plantations."}, {"title": "Day 2: Alleppey Houseboat", "description": "Check-in to a traditional Kerala houseboat for a backwater cruise."}]'::jsonb
),
(
  'b3000000-0000-0000-0000-000000000003', 
  'd2000000-0000-0000-0000-000000000002', 
  'Mystical Nepal Expedition', 
  'Discover the ancient temples of Kathmandu and the stunning Himalayan peaks of Pokhara.', 
  1200.00, 
  10, 
  ARRAY['Domestic Flights (Nepal)', 'Trekking Permits', 'Experienced Guide'], 
  ARRAY['International Flights', 'Trekking Gear'],
  '3-Star Boutique Hotels & Teahouses',
  'Private Transfer / Domestic Air',
  'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  '[{"title": "Day 1: Kathmandu Arrival", "description": "Traditional Nepali welcome dinner."}, {"title": "Day 2: Pokhara Flight", "description": "Short scenic flight to Pokhara and lakeside exploration."}]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Insert Testimonials
INSERT INTO testimonials (id, user_name, user_location, rating, comment) VALUES
('c1000000-0000-0000-0000-000000000001', 'Sarah & John', 'New York, USA', 5, 'Ramji Travels planned our honeymoon flawlessly! The houseboat in Kerala was a dream.'),
('c2000000-0000-0000-0000-000000000002', 'David M.', 'London, UK', 5, 'The Golden Triangle tour was incredible. Very knowledgeable guides and seamless transfers.'),
('c3000000-0000-0000-0000-000000000003', 'Anita Sharma', 'Mumbai, India', 4, 'Great itinerary builder tool. We customized our entire Nepal trip exactly how we wanted it.')
ON CONFLICT (id) DO NOTHING;
