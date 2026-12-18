const loginForm = document.querySelector('#login-form');
const passwordInput = document.querySelector('#password');
const passwordToggle = document.querySelector('#password-toggle');
const formMessage = document.querySelector('#form-message');

passwordToggle.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  passwordToggle.textContent = isHidden ? 'Sembunyikan' : 'Lihat';
  passwordToggle.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
  passwordToggle.setAttribute('aria-pressed', String(isHidden));
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  formMessage.removeAttribute('data-kind');

  if (!loginForm.reportValidity()) {
    formMessage.textContent = 'Username dan password wajib diisi.';
    return;
  }

  formMessage.dataset.kind = 'success';
  formMessage.textContent = 'Form demo siap. Hubungkan autentikasi untuk mengaktifkan proses masuk.';
});
