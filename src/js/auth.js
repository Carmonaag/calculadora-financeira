// Auth Logic for Financial Calculator

const AuthElements = {
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    tabLogin: document.getElementById('tabLogin'),
    tabRegister: document.getElementById('tabRegister'),
};

const AuthState = {
    isDarkMode: false,

    init() {
        this.loadTheme();
        this.initEventListeners();
    },

    loadTheme() {
        // Load from same storage as main app
        const saved = localStorage.getItem('financeCalcState');
        if (saved) {
            const state = JSON.parse(saved);
            this.isDarkMode = state.isDarkMode || false;
            this.applyTheme();
        } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            this.isDarkMode = true;
            this.applyTheme();
        }
    },

    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        this.applyTheme();

        // Update storage preserving other keys
        const saved = localStorage.getItem('financeCalcState');
        let state = {};
        if (saved) {
            state = JSON.parse(saved);
        }
        state.isDarkMode = this.isDarkMode;
        localStorage.setItem('financeCalcState', JSON.stringify(state));
    },

    applyTheme() {
        if (this.isDarkMode) {
            document.documentElement.classList.add('dark');
            AuthElements.themeIcon.textContent = '☀️';
        } else {
            document.documentElement.classList.remove('dark');
            AuthElements.themeIcon.textContent = '🌙';
        }
    },

    switchTab(tab) {
        if (tab === 'login') {
            AuthElements.loginForm.classList.remove('hidden');
            AuthElements.registerForm.classList.add('hidden');

            AuthElements.tabLogin.classList.add('text-indigo-600', 'border-b-2', 'border-indigo-600');
            AuthElements.tabLogin.classList.remove('text-gray-500', 'dark:text-slate-400');

            AuthElements.tabRegister.classList.remove('text-indigo-600', 'border-b-2', 'border-indigo-600');
            AuthElements.tabRegister.classList.add('text-gray-500', 'dark:text-slate-400');
        } else {
            AuthElements.loginForm.classList.add('hidden');
            AuthElements.registerForm.classList.remove('hidden');

            AuthElements.tabRegister.classList.add('text-indigo-600', 'border-b-2', 'border-indigo-600');
            AuthElements.tabRegister.classList.remove('text-gray-500', 'dark:text-slate-400');

            AuthElements.tabLogin.classList.remove('text-indigo-600', 'border-b-2', 'border-indigo-600');
            AuthElements.tabLogin.classList.add('text-gray-500', 'dark:text-slate-400');
        }
    },

    async handleLogin(e) {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        const email = e.target.querySelector('input[type="email"]').value;
        const password = e.target.querySelector('input[type="password"]').value;
        const originalText = btn.textContent;

        btn.disabled = true;
        btn.textContent = 'Entrando...';

        const { data, error } = await SupabaseService.login(email, password);

        if (error) {
            // Mensagens de erro mais amigáveis
            let errorMessage = 'Erro ao entrar';

            if (error.message.includes('Invalid login credentials')) {
                errorMessage = '❌ Email ou senha incorretos. Verifique suas credenciais e tente novamente.';
            } else if (error.message.includes('Email not confirmed')) {
                errorMessage = '📧 Por favor, confirme seu email antes de fazer login. Verifique sua caixa de entrada.';
            } else if (error.message.includes('Supabase not initialized')) {
                errorMessage = '⚠️ Erro de conexão. Tente novamente em alguns instantes.';
            } else {
                errorMessage = `❌ ${error.message}`;
            }

            alert(errorMessage);
            btn.disabled = false;
            btn.textContent = originalText;
        } else {
            window.location.href = 'index.html';
        }
    },

    async handleRegister(e) {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        const name = e.target.querySelector('input[type="text"]').value;
        const email = e.target.querySelector('input[type="email"]').value;
        const password = document.getElementById('registerPassword').value;
        const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
        const originalText = btn.textContent;

        // Validação de senha
        if (password !== passwordConfirm) {
            alert('🔒 As senhas não coincidem. Por favor, digite a mesma senha nos dois campos.');
            return;
        }

        if (password.length < 6) {
            alert('🔒 A senha deve ter pelo menos 6 caracteres.');
            return;
        }

        btn.disabled = true;
        btn.textContent = 'Criando conta...';

        const { data, error } = await SupabaseService.register(email, password, name);

        if (error) {
            let errorMessage = 'Erro ao registrar';

            if (error.message.includes('already registered')) {
                errorMessage = '⚠️ Este email já está cadastrado. Tente fazer login ou use outro email.';
            } else if (error.message.includes('Password should be')) {
                errorMessage = '🔒 A senha deve ter pelo menos 6 caracteres.';
            } else if (error.message.includes('Invalid email')) {
                errorMessage = '📧 Email inválido. Verifique o formato do email.';
            } else {
                errorMessage = `❌ ${error.message}`;
            }

            alert(errorMessage);
            btn.disabled = false;
            btn.textContent = originalText;
        } else {
            alert('✅ Conta criada com sucesso! Verifique seu email para confirmar o cadastro.');
            // Switch to login tab
            this.switchTab('login');
        }
    },

    initEventListeners() {
        AuthElements.themeToggle.addEventListener('click', () => this.toggleTheme());

        AuthElements.tabLogin.addEventListener('click', () => this.switchTab('login'));
        AuthElements.tabRegister.addEventListener('click', () => this.switchTab('register'));

        AuthElements.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        AuthElements.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    }
};

// Start
AuthState.init();
