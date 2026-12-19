# Portofolio DheTen

Galeri pixel art dan portofolio interaktif DheTen. Byte, maskot komputer di pulau melayang, mengikuti pengunjung dari beranda ke galeri, studio, dan kotak pos.

## Menjalankan situs

Buka `index.html` di browser. Situs memakai HTML, CSS, JavaScript, Canvas, dan Web Audio tanpa dependensi eksternal.

## Build

Jalankan `node build.mjs` dari direktori proyek. Build menyalin file web dan gambar PNG yang dirujuk HTML dan CSS ke `dist/`. Direktori keluaran dibuat ulang pada setiap build.

## Vercel

Impor repo GitHub `dheten-porto`, gunakan nama proyek `dheten-porto` dan direktori root repo. Konfigurasi build dan direktori keluaran ada di `vercel.json`.

## Mengganti karya

Ubah elemen di bagian `.prints` dalam `index.html`. Simpan PNG di `kebutuhan/galeri/` dan sesuaikan judul, deskripsi alt serta kategori filter.

## Formulir kontak

Formulir memakai Vercel Function di /api/contact. Tambahkan variabel berikut di Settings → Environment Variables pada proyek Vercel, kemudian deploy ulang. Jangan simpan nilai rahasia di GitHub.

| Variabel | Isi |
|---|---|
| CONTACT_TO | Alamat email penerima pesan |
| CONTACT_FROM | Alamat pengirim pada domain terverifikasi di Resend |
| RESEND_API_KEY | Kunci untuk mengirim email lewat Resend |
| TURNSTILE_SITE_KEY | Site key publik widget Cloudflare Turnstile |
| TURNSTILE_SECRET_KEY | Secret key server untuk verifikasi Turnstile |

Daftarkan hostname deployment yang sebenarnya di widget Turnstile. Gunakan hostname produksi untuk uji akhir. Formulir dinonaktifkan jika konfigurasi belum lengkap. Halaman file lokal dan folder dist saja tidak menjalankan fungsi server.

Untuk pengujian terbatas ke alamat pemilik akun Resend, pengirim uji onboarding@resend.dev dapat digunakan sesuai [batasan Resend](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain). Pakai domain terverifikasi untuk produksi. Lihat [validasi Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/). Pertimbangkan aturan pembatasan frekuensi POST /api/contact pada firewall Vercel jika spam berlanjut.

Jalankan `node tests/contact.test.mjs` untuk tes lokal dengan respons layanan simulasi. Setelah deploy, kirim satu pesan uji dan cek kotak masuk dan folder spam penerima.
