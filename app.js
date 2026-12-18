import { firebaseConfig } from './firebase-config.js';

const loginForm = document.querySelector('#login-form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const passwordToggle = document.querySelector('#password-toggle');
const formMessage = document.querySelector('#form-message');
const formTitle = document.querySelector('#form-title');
const formDescription = document.querySelector('#form-description');
const modeToggle = document.querySelector('#mode-toggle');
const submitButton = loginForm.querySelector('button[type="submit"]');

let firebaseAuthModules;
let isRegistrationMode = false;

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
        createAccount: authSdk.createUserWithEmailAndPassword,
      };
    }).catch((error) => {
      firebaseAuthModules = undefined;
      throw error;
    });
  }

  return firebaseAuthModules;
}

function getAuthErrorMessage(error, isRegistration) {
  const messages = {
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/invalid-credential': 'Email atau password tidak sesuai.',
    'auth/user-disabled': 'Akun ini dinonaktifkan. Hubungi administrator.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
    'auth/network-request-failed': 'Tidak dapat terhubung ke Firebase. Periksa koneksi internet.',
    'auth/operation-not-allowed': 'Login Email/Password belum diaktifkan di Firebase.',
    'auth/unauthorized-domain': 'Domain situs belum diizinkan di Firebase Authentication.',
    'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk dengan akun Anda.',
    'auth/weak-password': 'Password terlalu lemah. Gunakan password minimal 6 karakter.',
  };

  return messages[error.code] ?? (
    isRegistration
      ? 'Pendaftaran gagal. Periksa konfigurasi Firebase atau hubungi administrator.'
      : 'Login gagal. Periksa konfigurasi Firebase atau hubungi administrator.'
  );
}

passwordToggle.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  passwordToggle.textContent = isHidden ? 'Sembunyikan' : 'Lihat';
  passwordToggle.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
  passwordToggle.setAttribute('aria-pressed', String(isHidden));
});

modeToggle.addEventListener('click', () => {
  isRegistrationMode = !isRegistrationMode;
  formMessage.textContent = '';
  formMessage.removeAttribute('data-kind');
  formTitle.textContent = isRegistrationMode ? 'Buat akun baru' : 'Masuk ke akun Anda';
  formDescription.textContent = isRegistrationMode
    ? 'Daftar menggunakan email dan password.'
    : 'Silakan masukkan informasi akun untuk melanjutkan.';
  submitButton.firstChild.textContent = isRegistrationMode ? 'Buat akun ' : 'Masuk ';
  modeToggle.textContent = isRegistrationMode ? 'Masuk' : 'Buat akun';
  modeToggle.parentElement.firstChild.textContent = isRegistrationMode
    ? 'Sudah punya akun? '
    : 'Belum punya akun? ';
  passwordInput.autocomplete = isRegistrationMode ? 'new-password' : 'current-password';
  passwordInput.minLength = isRegistrationMode ? 6 : 0;
  passwordInput.placeholder = isRegistrationMode ? 'Minimal 6 karakter' : 'Masukkan password';
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formMessage.removeAttribute('data-kind');

  if (!loginForm.reportValidity()) {
    formMessage.textContent = isRegistrationMode && passwordInput.validity.tooShort
      ? 'Password minimal 6 karakter.'
      : 'Masukkan email dan password yang valid.';
    return;
  }

  if (!hasFirebaseConfig()) {
    formMessage.textContent = 'Konfigurasi Firebase belum diisi di firebase-config.js.';
    return;
  }

  submitButton.disabled = true;
  modeToggle.disabled = true;
  submitButton.firstChild.textContent = 'Memeriksa... ';
  formMessage.textContent = '';

  try {
    const { auth, signIn, createAccount } = await getFirebaseAuth();
    const result = isRegistrationMode
      ? await createAccount(auth, emailInput.value.trim(), passwordInput.value)
      : await signIn(auth, emailInput.value.trim(), passwordInput.value);
    formMessage.dataset.kind = 'success';
    formMessage.textContent = isRegistrationMode
      ? `Akun berhasil dibuat untuk ${result.user.email}.`
      : `Berhasil masuk sebagai ${result.user.email}.`;
  } catch (error) {
    console.error('Firebase authentication failed:', error);
    formMessage.textContent = getAuthErrorMessage(error, isRegistrationMode);
  } finally {
    submitButton.disabled = false;
    modeToggle.disabled = false;
    submitButton.firstChild.textContent = isRegistrationMode ? 'Buat akun ' : 'Masuk ';
  }
});
