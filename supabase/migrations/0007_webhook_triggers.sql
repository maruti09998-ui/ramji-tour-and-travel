-- Create webhooks for Make.com / Zapier integrations

-- Drop existing triggers if they exist to allow for idempotency
DROP TRIGGER IF EXISTS on_booking_created ON public.bookings;
DROP TRIGGER IF EXISTS on_cab_booking_created ON public.cab_bookings;
DROP TRIGGER IF EXISTS on_contact_message_created ON public.contact_messages;

-- 1. Trigger for 'bookings' table
CREATE TRIGGER on_booking_created
AFTER INSERT ON public.bookings
FOR EACH ROW EXECUTE FUNCTION supabase_functions.http_request(
  'https://hook.eu1.make.com/39xs5w19aqqmn1y7rypygxmjxf7tks3o', -- ⚠️ Replace this with your actual Webhook URL
  'POST',
  '{"Content-type":"application/json"}',
  '{}',
  '1000'
);

-- 2. Trigger for 'cab_bookings' table
CREATE TRIGGER on_cab_booking_created
AFTER INSERT ON public.cab_bookings
FOR EACH ROW EXECUTE FUNCTION supabase_functions.http_request(
  'https://hook.eu1.make.com/39xs5w19aqqmn1y7rypygxmjxf7tks3o', -- ⚠️ Replace this with your actual Webhook URL
  'POST',
  '{"Content-type":"application/json"}',
  '{}',
  '1000'
);

-- 3. Trigger for 'contact_messages' table
CREATE TRIGGER on_contact_message_created
AFTER INSERT ON public.contact_messages
FOR EACH ROW EXECUTE FUNCTION supabase_functions.http_request(
  'https://hook.eu1.make.com/39xs5w19aqqmn1y7rypygxmjxf7tks3o', -- ⚠️ Replace this with your actual Webhook URL
  'POST',
  '{"Content-type":"application/json"}',
  '{}',
  '1000'
);
