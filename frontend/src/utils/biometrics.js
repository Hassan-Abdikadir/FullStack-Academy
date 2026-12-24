/**
 * WebAuthn Biometric Touch ID / Face ID Authentication Utility
 */

export const isBiometricsSupported = () => {
    return (
        typeof window !== 'undefined' &&
        window.PublicKeyCredential !== undefined &&
        typeof window.PublicKeyCredential === 'function'
    );
};

export const registerBiometricLogin = async (userEmail) => {
    if (!isBiometricsSupported()) {
        throw new Error('Biometric authentication is not supported on this device/browser.');
    }

    try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        const userId = new TextEncoder().encode(userEmail || 'user-id');

        const publicKeyCredentialCreationOptions = {
            challenge,
            rp: {
                name: 'FullStack Academy',
                id: window.location.hostname,
            },
            user: {
                id: userId,
                name: userEmail,
                displayName: userEmail,
            },
            pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
            authenticatorSelection: {
                authenticatorAttachment: 'platform',
                userVerification: 'preferred',
            },
            timeout: 60000,
        };

        const credential = await navigator.credentials.create({
            publicKey: publicKeyCredentialCreationOptions,
        });

        if (credential) {
            localStorage.setItem('biometric_enabled', 'true');
            return true;
        }
        return false;
    } catch (err) {
        console.warn('Biometric setup canceled or failed:', err);
        return false;
    }
};
