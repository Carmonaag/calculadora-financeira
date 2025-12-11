// Supabase Configuration
// ⚠️ REPLACE WITH YOUR PROJECT KEYS ⚠️
const SUPABASE_URL = 'https://ccmlvmwtqlxczuhjsyno.supabase.co';
const SUPABASE_KEY = 'sb_publishable_G32LuNSmFiBZ3Jb6CE2KxA_OVOWlvZY';

// Initialize Client
let supabase;

// Check if the library is loaded via CDN (usually exposes 'supabase' global)
if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
    try {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log('✅ Supabase initialized');
    } catch (error) {
        console.error('❌ Failed to initialize Supabase:', error);
    }
} else if (typeof createClient !== 'undefined') {
    // Fallback if defined globally
    try {
        supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log('✅ Supabase initialized');
    } catch (error) {
        console.error('❌ Failed to initialize Supabase:', error);
    }
} else {
    console.error('⚠️ Supabase JS library not found. Check CDN link.');
}

const SupabaseService = {
    /**
     * Login with Email and Password
     */
    async login(email, password) {
        if (!supabase) return { error: { message: 'Supabase not initialized' } };
        return await supabase.auth.signInWithPassword({
            email,
            password
        });
    },

    /**
     * Register new user
     */
    async register(email, password, name) {
        if (!supabase) return { error: { message: 'Supabase not initialized' } };
        return await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                }
            }
        });
    },

    /**
     * Login with OAuth Provider (Google, GitHub)
     */
    async loginWithProvider(provider) {
        if (!supabase) return { error: { message: 'Supabase not initialized' } };
        return await supabase.auth.signInWithOAuth({
            provider
        });
    },

    /**
     * Get Current Session
     */
    async getSession() {
        if (!supabase) return { data: { session: null } };
        return await supabase.auth.getSession();
    },

    /**
     * Logout
     */
    async logout() {
        if (!supabase) return;
        return await supabase.auth.signOut();
    }
};
