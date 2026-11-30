export function createIbaasAuthenticator({
    refs,
    sendUrl,
    csrf,
    getIbaasSession,
    onIbaasSessionUpdate,
    syncAuthBadges,
}) {
    let modalResolver = null;

    function close(result) {
        if (refs.twoFactorModal) {
            refs.twoFactorModal.hidden = true;
        }
        if (modalResolver) {
            const resolve = modalResolver;
            modalResolver = null;
            resolve(result);
        }
    }

    async function handleSubmit() {
        const code = (refs.twoFactorInput?.value || '').trim();
        if (!code) {
            if (refs.twoFactorError) {
                refs.twoFactorError.hidden = false;
                refs.twoFactorError.textContent = 'Informe o código TOTP.';
            }
            refs.twoFactorInput?.focus();
            return;
        }

        if (refs.twoFactorSubmitBtn) {
            refs.twoFactorSubmitBtn.disabled = true;
            refs.twoFactorSubmitBtn.textContent = 'Validando...';
        }
        if (refs.twoFactorError) {
            refs.twoFactorError.hidden = true;
            refs.twoFactorError.textContent = '';
        }

        try {
            const response = await fetch(sendUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrf,
                },
                body: JSON.stringify({
                    service: 'ibaas',
                    base_url: refs.ibaasBaseUrl.value.trim() || null,
                    endpoint: '/v1/auth/login-2fa',
                    method: 'POST',
                    body: JSON.stringify({ code }),
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (data.ibaas_session) {
                onIbaasSessionUpdate(data.ibaas_session);
                syncAuthBadges();
            }

            if (data.ibaas_session?.has_token) {
                if (refs.twoFactorInput) refs.twoFactorInput.value = '';
                close({ ok: true });
                return;
            }

            const detail = data.body?.message || data.body?.error || data.error || `HTTP ${data.status || response.status}`;
            if (refs.twoFactorError) {
                refs.twoFactorError.hidden = false;
                refs.twoFactorError.textContent = `Código TOTP inválido ou recusado: ${detail}`;
            }
            refs.twoFactorInput?.focus();
            refs.twoFactorInput?.select();
        } catch (err) {
            if (refs.twoFactorError) {
                refs.twoFactorError.hidden = false;
                refs.twoFactorError.textContent = `Erro ao validar TOTP: ${err.message}`;
            }
        } finally {
            if (refs.twoFactorSubmitBtn) {
                refs.twoFactorSubmitBtn.disabled = false;
                refs.twoFactorSubmitBtn.textContent = 'Validar e Continuar';
            }
        }
    }

    function promptTwoFactor() {
        if (!refs.twoFactorModal) {
            return Promise.resolve({ ok: false, reason: 'Modal TOTP indisponível.' });
        }

        if (refs.twoFactorInput) refs.twoFactorInput.value = '';
        if (refs.twoFactorError) {
            refs.twoFactorError.hidden = true;
            refs.twoFactorError.textContent = '';
        }
        refs.twoFactorModal.hidden = false;
        setTimeout(() => refs.twoFactorInput?.focus(), 50);

        return new Promise((resolve) => {
            modalResolver = resolve;
        });
    }

    async function ensureAuthenticated() {
        const session = getIbaasSession();
        if (session?.has_token) {
            return { ok: true };
        }

        const username = refs.ibaasUsername.value.trim();
        const password = refs.ibaasPassword.value;

        if ((!username || !password) && session?.has_two_factor_id) {
            refs.progressLabel.textContent = 'Aguardando código TOTP (2FA)...';
            return promptTwoFactor();
        }

        if (!username || !password) {
            return { ok: false, reason: 'Sessão IBaaS não autenticada e credenciais não informadas.' };
        }

        refs.progressLabel.textContent = 'Autenticando sessão IBaaS...';
        const response = await fetch(sendUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrf,
            },
            body: JSON.stringify({
                service: 'ibaas',
                base_url: refs.ibaasBaseUrl.value.trim() || null,
                endpoint: '/v1/auth/login',
                method: 'POST',
                body: JSON.stringify({ username, password }),
            }),
        });

        const data = await response.json().catch(() => ({}));
        if (data.ibaas_session) {
            onIbaasSessionUpdate(data.ibaas_session);
            syncAuthBadges();
        }

        if (data.ibaas_session?.has_token) {
            return { ok: true };
        }

        if (data.ibaas_session?.has_two_factor_id || data.body?.two_factor_required) {
            refs.progressLabel.textContent = 'Aguardando código TOTP (2FA)...';
            return promptTwoFactor();
        }

        const detail = data.body?.message || data.body?.error || data.error || `HTTP ${data.status || response.status}`;
        return {
            ok: false,
            reason: `Falha ao autenticar no IBaaS (/v1/auth/login): ${detail}`,
        };
    }

    refs.twoFactorSubmitBtn?.addEventListener('click', handleSubmit);
    refs.twoFactorCancelBtn?.addEventListener('click', () => {
        close({ ok: false, reason: 'Validação 2FA cancelada pelo usuário.' });
    });
    refs.twoFactorModal?.addEventListener('click', (event) => {
        if (event.target === refs.twoFactorModal) {
            close({ ok: false, reason: 'Validação 2FA cancelada pelo usuário.' });
        }
    });
    refs.twoFactorInput?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            handleSubmit();
        }
    });

    return {
        ensureAuthenticated,
        cancelIfOpen: () => {
            if (refs.twoFactorModal && !refs.twoFactorModal.hidden) {
                close({ ok: false, reason: 'Validação 2FA cancelada pelo usuário.' });
                return true;
            }
            return false;
        },
    };
}

