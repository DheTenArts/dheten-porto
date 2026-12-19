# Portofolio DheTen

Galeri pixel art dan portofolio interaktif DheTen. Byte, maskot komputer di pulau melayang, mengikuti pengunjung dari beranda ke galeri, studio, dan kotak pos.

## Menjalankan situs

Buka `index.html` di browser. Situs memakai HTML, CSS, JavaScript, Canvas, dan Web Audio tanpa dependensi eksternal.

## Build

Jalankan `node build.mjs` dari direktori proyek. Build menyalin file web dan gambar PNG yang dirujuk HTML dan CSS ke `dist/`. Direktori keluaran dibuat ulang pada setiap build.

## Publikasi

Repo publik berisi tampilan dan aset web. Formulir membutuhkan layanan kontak yang dikelola terpisah. Build statis dapat dilihat tanpa layanan itu. Deployment produksi dilakukan lewat Vercel CLI dari salinan lokal yang memiliki fungsi kontak.

## Mengganti karya

Ubah elemen di bagian `.prints` dalam `index.html`. Simpan PNG di `kebutuhan/galeri/` dan sesuaikan judul, deskripsi alt serta kategori filter.
