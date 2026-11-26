// src/scripts/seed-demo-users.ts

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DemoUser } from '../lib/types.ts';

async function seedDemoUsers() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    console.error('Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
    return;
  }
  const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

  const demoUsers: Omit<DemoUser, 'id'>[] = [
    {
      created_at: new Date().toISOString(),
      name: 'Aarav Gurung',
      email: 'aarav@example.com',
      phone: null,
      photo_url: null,
      role: 'user',
    },
    {
      created_at: new Date().toISOString(),
      name: 'Sita Adhikari',
      email: 'sita@example.com',
      phone: null,
      photo_url: null,
      role: 'owner',
    },
    {
      created_at: new Date().toISOString(),
      name: 'Neha Shrestha',
      email: 'neha@example.com',
      phone: null,
      photo_url: null,
      role: 'user',
    },
  ];

  for (const user of demoUsers) {
    const { data, error } = await supabase.from('users').insert(user);
    if (error) {
      console.error('Error inserting user', user.name, error.message);
    } else {
      console.log('Inserted user', user.name, data);
    }
  }
}

seedDemoUsers().then(() => process.exit());
