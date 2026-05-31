import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wvpdzjkifhzbkquyxlip.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2cGR6amtpZmh6YmtxdXl4bGlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3Mzg5MTEsImV4cCI6MjA5MTMxNDkxMX0.MGQOnBU_PPo1j1yGHW1Pj7dPzEYsrZ9JAP9U_8ja7C0';

export const supabase = createClient(supabaseUrl, supabaseKey);