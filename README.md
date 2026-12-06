# LearningIOT

Di Vercel, `public/` disajikan sebagai situs statis. API materi dan simulator menjalankan Mora 0.4.1 untuk Linux lewat fungsi Node.js. Paket Mora diverifikasi dengan SHA-256 saat build.

Koleksi proyek dari antarmuka tersimpan di browser untuk perangkat dan alamat situs yang sama. Penyimpanan ini tidak dibagikan ke pengunjung lain.

Website belajar IoT dari nol dengan format presentasi visual (mirip PPT) dan simulator sirkuit interaktif ala Wokwi, dijalankan langsung oleh server HTTP dan mesin simulasi bahasa **Mora** (`.mr`).

## Catatan Arsitektur: WeaveUI vs Mora Web

`WeaveUI` (`../WeaveUI`) saat ini adalah prototipe antarmuka desktop native Windows (Win32) untuk Mora dan belum memiliki target WebAssembly browser. Karena itu, **BelajarIOT** memakai kemampuan server HTTP bawaan **Mora** (`http.serve`) untuk menyajikan website lengkap, API kurikulum slide, katalog komponen, dan mesin eksekusi simulasi rangkaian (`POST /api/simulate`) secara murni di `.mr`.

## Struktur Proyek

```text
BelajarIOT/
  mora.toml                 Manifest paket Mora
  src/
    main.mr                 Server HTTP Mora (routing file statis & API JSON)
    slides.mr               Kurikulum 7 slide presentasi visual dari nol
    components.mr           Katalog 10 komponen dengan analogi pemula
    projects.mr             4 proyek latihan sirkuit siap jalan
    simulator.mr            Mesin simulator kode & pengaman arus berbasis Mora
  tests/
    simulator_test.mr       Pengujian otomatis (mora test)
  public/
    index.html              Kerangka halaman semantik & aksesibel
    css/                    Token tema terang/gelap, layout 3-tahap, komponen
    js/                     Pengendali slide animasi, simulator, dan aplikasi
    assets/
      components/           10 foto komponen asli seragam dari Wikimedia Commons
      originals/            Berkas foto asli sebelum dinormalisasi
      CREDITS.md            Lisensi dan tautan sumber Wikimedia Commons
```

## Cara Menjalankan

Dari folder `BelajarIOT`:

```powershell
..\Mora\target\release\mora.exe run src/main.mr
```

Lalu buka browser ke `http://127.0.0.1:8080`. Untuk mengganti port, atur variabel lingkungan `BELAJARIOT_ADDR` (misal `127.0.0.1:9090`).

## Pengujian Otomatis

```powershell
..\Mora\target\release\mora.exe check src/main.mr
..\Mora\target\release\mora.exe test tests/simulator_test.mr
```
