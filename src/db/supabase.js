import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// ⚠️ REPLACE THESE WITH YOUR OWN SUPABASE CREDENTIALS ⚠️
const SUPABASE_URL = 'https://tbmpoeqghofnftmvplaz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_4J9eLL1kMod9UQxAldIyTg_803cU06K';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
