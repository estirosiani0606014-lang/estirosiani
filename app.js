import { firebaseConfig } from './firebase-config.js';

const loginForm = document.querySelector('#login-form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const passwordToggle = document.querySelector('#password-toggle');
const formMessage = document.querySelector('#form-message');
const submitButton = loginForm.querySelector('button[type="submit"]');

let firebaseAuthModules;

function hasFirebaseConfig() {
  return ['apiKey', 'authDomain', 'projectId', 'appId'].every((key) => {
    const value = firebaseConfig[key];
    return typeof value === 'string' && value.trim().length > 0;
  });
}

async function getFirebaseAuth() {
  if (!firebaseAuthModules) {
    firebaseAuthModules = Promise.all([
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
    ]).then(([appSdk, authSdk]) => {
      const appName = 'klinik-sehat-login';
      const app = appSdk.getApps().find((entry) => entry.name === appName)
        ?? appSdk.initializeApp(firebaseConfig, appName);
      return {
        auth: authSdk.getAuth(app),
        signIn: authSdk.signInWithEmailAndPassword,
      };
    }).catch((error) => {
      firebaseAuthModules = undefined;
      throw error;
    });
  }

  return firebaseAuthModules;
}

function getLoginErrorMessage(error) {
  const messages = {
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/invalid-credential': 'Email atau password tidak sesuai.',
    'auth/user-disabled': 'Akun ini dinonaktifkan. Hubungi administrator.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
    'auth/network-request-failed': 'Tidak dapat terhubung ke Firebase. Periksa koneksi internet.',
    'auth/operation-not-allowed': 'Login Email/Password belum diaktifkan di Firebase.',
    'auth/unauthorized-domain': 'Domain situs belum diizinkan di Firebase Authentication.',
  };

  return messages[error.code] ?? 'Login gagal. Periksa konfigurasi Firebase atau hubungi administrator.';
}

passwordToggle.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  passwordToggle.textContent = isHidden ? 'Sembunyikan' : 'Lihat';
  passwordToggle.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
  passwordToggle.setAttribute('aria-pressed', String(isHidden));
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formMessage.removeAttribute('data-kind');

  if (!loginForm.reportValidity()) {
    formMessage.textContent = 'Masukkan email dan password yang valid.';
    return;
  }

  if (!hasFirebaseConfig()) {
    formMessage.textContent = 'Konfigurasi Firebase belum diisi di firebase-config.js.';
    return;
  }

  submitButton.disabled = true;
  submitButton.firstChild.textContent = 'Memeriksa... ';
  formMessage.textContent = '';

  try {
    const { auth, signIn } = await getFirebaseAuth();
    const result = await signIn(auth, emailInput.value.trim(), passwordInput.value);
    formMessage.dataset.kind = 'success';
    formMessage.textContent = `Berhasil masuk sebagai ${result.user.email}.`;
  } catch (error) {
    console.error('Firebase sign-in failed:', error);
    formMessage.textContent = getLoginErrorMessage(error);
  } finally {
    submitButton.disabled = false;
    submitButton.firstChild.textContent = 'Masuk ';
  }
});
