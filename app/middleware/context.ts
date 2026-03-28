import { createContext } from "react-router";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export const supabaseContext = createContext<SupabaseClient>();
export const supabaseHeadersContext = createContext<Headers>();
export const userContext = createContext<User | null>();
