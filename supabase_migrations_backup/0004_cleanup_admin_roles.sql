-- 1. Drop the helper function and triggers related to it
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;

-- 2. Drop the old role columns
ALTER TABLE public.profiles 
DROP COLUMN IF EXISTS is_admin CASCADE,
DROP COLUMN IF EXISTS role CASCADE;

-- 3. Re-create Profiles RLS policies (without admin check)
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- 4. Re-create Destinations RLS policies
DROP POLICY IF EXISTS "Destinations are publicly viewable" ON destinations;
CREATE POLICY "Destinations are publicly viewable" ON destinations FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can manage destinations" ON destinations;

-- 5. Re-create Travel Packages RLS policies
DROP POLICY IF EXISTS "Packages are publicly viewable" ON travel_packages;
CREATE POLICY "Packages are publicly viewable" ON travel_packages FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can manage packages" ON travel_packages;

-- 6. Re-create Bookings RLS policies
DROP POLICY IF EXISTS "Users can view own bookings" ON bookings;
CREATE POLICY "Users can view own bookings" ON bookings FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own bookings" ON bookings;
CREATE POLICY "Users can update own bookings" ON bookings FOR UPDATE USING (auth.uid() = user_id);

-- 7. Re-create Cab Bookings RLS policies
DROP POLICY IF EXISTS "Users can view own cab bookings" ON cab_bookings;
CREATE POLICY "Users can view own cab bookings" ON cab_bookings FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own cab bookings" ON cab_bookings;
CREATE POLICY "Users can update own cab bookings" ON cab_bookings FOR UPDATE USING (auth.uid() = user_id);

-- 8. Re-create Itineraries RLS policies
DROP POLICY IF EXISTS "Users can view own itineraries" ON itineraries;
CREATE POLICY "Users can view own itineraries" ON itineraries FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own itineraries" ON itineraries;
CREATE POLICY "Users can manage own itineraries" ON itineraries USING (auth.uid() = user_id);

-- 9. Re-create Reviews RLS policies
DROP POLICY IF EXISTS "Users can update own reviews" ON reviews;
CREATE POLICY "Users can update own reviews" ON reviews FOR UPDATE USING (auth.uid() = user_id);

-- 10. Re-create Contact Messages RLS policies
DROP POLICY IF EXISTS "Admins can view contact messages" ON contact_messages;
DROP POLICY IF EXISTS "Admins can update contact messages" ON contact_messages;

-- 11. Re-create Blog Posts RLS policies
DROP POLICY IF EXISTS "Admins can manage blog posts" ON blog_posts;

-- 12. Re-create User Favorites RLS policies
DROP POLICY IF EXISTS "Users can view own favorites" ON user_favorites;
CREATE POLICY "Users can view own favorites" ON user_favorites FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own favorites" ON user_favorites;
CREATE POLICY "Users can manage own favorites" ON user_favorites USING (auth.uid() = user_id);

-- Drop policies from 0003
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can view all bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can view all cab_bookings" ON cab_bookings;
