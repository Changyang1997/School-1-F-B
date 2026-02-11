// Login Page
// NamTheun2 School Management System

const LoginPage = {
    render(container) {
        container.innerHTML = `
            <div class="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-dark-background p-4">
                <div class="bg-white dark:bg-dark-surface p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-700">
                    <div class="text-center mb-8">
                        <h1 class="text-2xl font-bold text-slate-800 dark:text-white">${t('login_title')}</h1>
                        <p class="text-slate-500 dark:text-slate-400 mt-2">${t('login_subtitle')}</p>
                    </div>

                    <form id="login-form" class="space-y-6">
                        <div>
                            <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">${t('username')}</label>
                            <div class="relative">
                                <i data-lucide="user" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                                <input 
                                    type="text" 
                                    id="login-username"
                                    class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="${t('username')}"
                                >
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">${t('password')}</label>
                            <div class="relative">
                                <i data-lucide="lock" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"></i>
                                <input 
                                    type="password" 
                                    id="login-password"
                                    class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="${t('password')}"
                                >
                            </div>
                        </div>

                        <p id="login-error" class="text-rose-500 text-sm text-center hidden"></p>

                        <button 
                            type="submit" 
                            class="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all"
                        >
                            ${t('login_btn')}
                        </button>
                    </form>

                    <div class="mt-6 text-center">
                        <button id="back-home-btn" class="text-sm text-slate-500 hover:text-blue-500 underline">
                            ${t('back_home')}
                        </button>
                    </div>
                </div>
            </div>
        `;

        refreshIcons();
        this.bindEvents();
    },

    bindEvents() {
        const form = document.getElementById('login-form');
        const backBtn = document.getElementById('back-home-btn');
        const errorEl = document.getElementById('login-error');

        form?.addEventListener('submit', (e) => {
            e.preventDefault();

            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;

            const isValid = VALID_CREDENTIALS.some(
                cred => cred.user === username && cred.pass === password
            );

            if (isValid) {
                AppState.set('isAdmin', true);
                Layout.hideLoginPage();
                Layout.render();
                Router.render();
            } else {
                errorEl.textContent = t('login_error');
                errorEl.classList.remove('hidden');
            }
        });

        backBtn?.addEventListener('click', () => {
            Layout.hideLoginPage();
        });
    }
};
