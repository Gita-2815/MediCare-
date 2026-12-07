# TheFirebaseApp — MediCare+ Portal (Tugas Mandiri Firebase Auth)

Aplikasi mobile React Native (Expo + TypeScript) berbasis **Firebase Authentication** yang dirancang mengikuti sistem desain klinis **MediCare+** (`medicare-DESIGN.md`) dan memenuhi kriteria **Tugas Mandiri** pada modul *Koneksi Firebase dengan React Native (Expo)*.

---

## Fitur yang Diimplementasikan

1. **Email & Password Login (`app/screens/Login.tsx`)**
   - Autentikasi menggunakan `signInWithEmailAndPassword`
   - Validasi form sebelum pengiriman (format email, panjang kata sandi minimal 6 karakter)
   - Toggle tampilkan/sembunyikan kata sandi
   - Fitur **Reset Kata Sandi** menggunakan `sendPasswordResetEmail`

2. **Pendaftaran Akun (`app/screens/Register.tsx`)**
   - Pembuatan akun baru menggunakan `createUserWithEmailAndPassword`
   - Penyimpanan nama tampilan via `updateProfile`
   - Pengiriman email verifikasi otomatis via `sendEmailVerification`
   - Persetujuan kebijakan privasi dengan komponen checkbox klinis

3. **Eksplorasi Metode Autentikasi Lainnya (`app/screens/Login.tsx`)**
   - **Google Auth (OAuth Browser Flow, tanpa input token manual)**: menggunakan `expo-auth-session/providers/google` (`useIdTokenAuthRequest`) + `expo-web-browser` dan `GoogleAuthProvider.credential` + `signInWithCredential`
   - **Facebook Auth (OAuth Browser Flow, tanpa input token manual)**: menggunakan `expo-auth-session/providers/facebook` (`useAuthRequest`) + `expo-web-browser` dan `FacebookAuthProvider.credential` + `signInWithCredential`
   - **Anonymous / Guest Auth**: akses cepat mode tamu menggunakan `signInAnonymously`

4. **Dashboard & Detail Klinis (`app/screens/Home.tsx`, `app/screens/Detail.tsx`)**
   - Menampilkan identitas pengguna, provider autentikasi aktif, serta status verifikasi email
   - Pengiriman ulang email verifikasi (`sendEmailVerification`) dan pembaruan status sesi (`reload`)
   - Halaman detail dengan filter chip untuk inspeksi metadata sesi Firebase Auth dan ringkasan rekam klinis
   - Logout menggunakan `signOut(FIREBASE_AUTH)`

---

## Instalasi Dependensi OAuth & Konfigurasi Firebase

1. Instal paket OAuth resmi Expo (jika belum terpasang):
   ```bash
   npx expo install expo-auth-session expo-crypto expo-web-browser
   ```
2. Aktifkan provider pada **Firebase Console → Build → Authentication → Sign-in method**:
   - **Email/Password**
   - **Anonymous**
   - **Google** & **Facebook**
3. Isi `OAUTH_CONFIG` di `FirebaseConfig.ts` (`googleWebClientId`, `googleAndroidClientId`, `googleIosClientId`, dan `facebookAppId`).

---

## Menjalankan Proyek

```bash
npx tsc --noEmit
npx expo start -c
```

---

## Panduan Laporan Tugas Mandiri

| No | Halaman | Keterangan Penjelasan Gambar |
|---|---|---|
| 1 | Halaman Login (`Login.tsx`) | Halaman login bertema MediCare+ dengan autentikasi Email/Password, lupa kata sandi, serta tombol masuk Google, Facebook (OAuth browser tanpa input token), dan Anonymous Guest. |
| 2 | Halaman Register (`Register.tsx`) | Halaman pendaftaran akun baru dengan validasi input, konfirmasi kata sandi, dan pengiriman email verifikasi otomatis. |
| 3 | Halaman Home (`Home.tsx`) | Halaman dashboard setelah berhasil masuk yang menampilkan identitas pengguna, status verifikasi email, nomor rekam medis, navigasi ke halaman detail, serta tombol Logout. |
| 4 | Halaman Detail (`Detail.tsx`) | Halaman detail untuk memeriksa metadata sesi Firebase Authentication (UID, provider, waktu login) dan ringkasan data rekam klinis. |

**Link Repository GitHub:** `<isi-link-repository-github-anda-di-sini>`
