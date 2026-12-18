# Klinik Sehat

Halaman login responsif untuk portal layanan klinik, dibuat dengan HTML, CSS, dan JavaScript.

## Menyiapkan Firebase Authentication

1. Buat project di [Firebase Console](https://console.firebase.google.com/) dan daftarkan aplikasi web.
2. Di **Authentication → Sign-in method**, aktifkan **Email/Password**.
3. Pengguna dapat mendaftar sendiri dengan email dan password melalui halaman portal.
4. Salin konfigurasi aplikasi web (`apiKey`, `authDomain`, `projectId`, dan `appId`) ke `firebase-config.js`.
5. Di **Authentication → Settings → Authorized domains**, tambahkan `estirosiani0606014-lang.github.io`.
6. Commit perubahan `firebase-config.js`; GitHub Pages akan menerbitkan ulang situs.

Konfigurasi Firebase aplikasi web digunakan di sisi browser dan bukan kunci admin. Jangan pernah memasukkan service-account key atau kredensial Admin SDK ke repository. Batasi penggunaan API key melalui Firebase/Google Cloud Console.

## Menjalankan

Buka situs GitHub Pages atau sajikan file melalui server lokal yang mendukung ES modules. Login dan pendaftaran menggunakan Firebase Authentication dengan metode Email/Password. Pendaftaran hanya membuat akun autentikasi; atur aturan akses dan otorisasi data klinik secara terpisah sebelum menyediakan data pasien. Tautan **Hubungi administrator** membuka halaman Issues repository; jangan kirim password atau data pribadi melalui laporan publik.
