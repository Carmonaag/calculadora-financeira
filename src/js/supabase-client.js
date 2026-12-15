// Supabase Configuration (carregada de window.APP_CONFIG em src/js/config.js)
const appConfig = (typeof window !== 'undefined' && window.APP_CONFIG) ? window.APP_CONFIG : {};
const SUPABASE_URL = appConfig.SUPABASE_URL || '';
const SUPABASE_KEY = appConfig.SUPABASE_KEY || '';

let supabase = null;

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.info('ℹ️ Supabase não configurado; operando em modo local (localStorage).');
} else if (typeof window !== 'undefined' && typeof window.supabase !== 'undefined' && window.supabase.createClient) {
    try {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log('✅ Supabase initialized');
    } catch (error) {
        console.error('❌ Failed to initialize Supabase:', error);
    }
} else if (typeof createClient !== 'undefined') {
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
    isConfigured() {
        return Boolean(supabase);
    },

    async login(email, password) {
        if (!supabase) return { error: { message: 'Supabase not initialized' } };
        return await supabase.auth.signInWithPassword({ email, password });
    },

    async register(email, password, name) {
        if (!supabase) return { error: { message: 'Supabase not initialized' } };
        return await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: name } }
        });
    },

    async loginWithProvider(provider) {
        if (!supabase) return { error: { message: 'Supabase not initialized' } };
        return await supabase.auth.signInWithOAuth({ provider });
    },

    async getSession() {
        if (!supabase) return { data: { session: null } };
        return await supabase.auth.getSession();
    },

    async logout() {
        if (!supabase) return;
        return await supabase.auth.signOut();
    }
};
