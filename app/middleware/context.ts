import { createContext } from 'react-router';

import type { TypedSupabaseClient } from '../lib/supabase.server';
import type { User } from '@supabase/supabase-js';

export const supabaseContext = createContext<TypedSupabaseClient>();
export const userContext = createContext<User | null>();
