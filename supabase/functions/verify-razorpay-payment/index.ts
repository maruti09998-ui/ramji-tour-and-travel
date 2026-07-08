// @ts-nocheck
import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { hmac } from "https://deno.land/x/crypto@v0.10.0/hmac.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing Authorization header')
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      booking_type,
      booking_data
    } = await req.json()

    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')

    if (!keySecret) {
      throw new Error('Razorpay Key Secret is missing in environment variables.')
    }

    // Verify Signature
    const generatedSignature = hmac(
      "sha256",
      keySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`,
      "utf8",
      "hex"
    );

    if (generatedSignature !== razorpay_signature) {
      throw new Error("Invalid payment signature. Payment verification failed.");
    }

    // Signature is valid. Insert into Database.

    let result;
    if (booking_type === 'package') {
      result = await supabaseClient.from('bookings').insert({
        ...booking_data,
        payment_status: 'paid',
        razorpay_order_id,
        razorpay_payment_id
      }).select()
    } else {
      result = await supabaseClient.from('cab_bookings').insert({
        ...booking_data,
        payment_status: 'paid',
        razorpay_order_id,
        razorpay_payment_id
      }).select()
    }

    if (result.error) throw result.error;

    return new Response(
      JSON.stringify({ success: true, data: result.data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
