import { createContext } from 'react-router';

import type { Database } from '../types/database';
import type { SupabaseClient, User } from '@supabase/supabase-js';

export type TypedSupabaseClient = SupabaseClient<Database>;

export const supabaseContext = createContext<TypedSupabaseClient>();
export const userContext = createContext<User | null>();
