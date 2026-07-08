import { Database } from './types/supabase';

// Assuming supabase is loaded via CDN globally
declare const supabase: any;

const SUPABASE_URL = 'https://qshdfoxntmqszvkqsrtv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzaGRmb3hudG1xc3p2a3FzcnR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyODMwNTUsImV4cCI6MjA5Nzg1OTA1NX0.lsjI0qtTSIbxIvX_rcHV0ocm7rEXtnsiB1g5s00HkJI';

export const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
(window as any).supabaseClient = supabaseClient;

