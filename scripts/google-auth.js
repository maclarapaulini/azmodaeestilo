import { supabase } from '../database/supaBase.js';
import { azRedirecionarPorTipo } from '../database/perfilAuth.js';

const AZ_GOOGLE_CLIENT_ID = '359091971325-t3gng9ua3hta1dl48eipj0ckdo9puj5q.apps.googleusercontent.com';

function azGoogleStatus(msg) {
    const el = document.querySelector('.auth-panel:not([hidden]) .auth-status');
    if (el) el.textContent = msg;
}

async function handleGoogleCredential(response) {
    azGoogleStatus('Entrando com o Google...');

    try {
        const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: response.credential
        });

        if (error) throw error;

        console.log('[GOOGLE] Login concluído:', data.user.id);
        await azRedirecionarPorTipo(data.session);
    } catch (error) {
        console.error('[GOOGLE] Falha no login:', error);
        azGoogleStatus('Não foi possível entrar com o Google. Tenta de novo?');
    }
}

function renderGoogleButtons() {
    if (!window.google || !google.accounts) {
        azGoogleStatus('Não foi possível carregar o login do Google.');
        return;
    }

    google.accounts.id.initialize({
        client_id: AZ_GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential
    });

    document.querySelectorAll('.google-slot').forEach((slot) => {
        google.accounts.id.renderButton(slot, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            shape: 'pill',
            locale: 'pt-BR',
            text: slot.dataset.mode === 'signup' ? 'signup_with' : 'signin_with',
            width: 320
        });
    });
}

if (document.readyState === 'complete') {
    renderGoogleButtons();
} else {
    window.addEventListener('load', renderGoogleButtons);
}