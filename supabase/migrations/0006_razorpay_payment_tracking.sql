-- Add razorpay_payment_id to track Razorpay transactions
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS razorpay_payment_id text;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS razorpay_order_id text;

ALTER TABLE public.cab_bookings ADD COLUMN IF NOT EXISTS razorpay_payment_id text;
ALTER TABLE public.cab_bookings ADD COLUMN IF NOT EXISTS razorpay_order_id text;
