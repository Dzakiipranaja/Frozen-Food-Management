# Sindoe135 Frozen Food Ponorogo

**Tim:** A26-CS220 | **UMKM mitra:** Sindoe135 Frozen Food Ponorogo

## 1. Tujuan

Menyiapkan dataset stok yang bersih, lalu menganalisisnya untuk tiga kebutuhan aplikasi:

1. Mengklasifikasikan produk menjadi Fast, Medium, dan Slow Moving.
2. Menghitung stok per batch berdasarkan prinsip FEFO (First Expired, First Out) dan menandai batch yang berisiko kedaluwarsa.
3. Menyusun rekomendasi restock mingguan.

## Pertanyaan Bisnis dan File Jawabannya

Tabel berikut memetakan setiap pertanyaan bisnis ke file hasil analisis yang menjawabnya. Semua file berada di folder `hasil_bersih/`.

### Pertanyaan Bisnis

| No | Pertanyaan | Dijawab oleh |
|---|---|---|
| 1 | Produk mana yang paling laku dan paling kurang laku selama periode penjualan (asli 55 hari, dummy 70 hari)? | `rekap_moving_3_kelas_3.csv` |
| 2 | Produk mana yang tergolong Fast, Medium, dan Slow Moving, dan apakah Threshold serta K-Means sejalan? | `fast_moving_3.csv`, `medium_moving_3.csv`, `slow_moving_3.csv`, `klasifikasi_asli.csv`, `klasifikasi_gabungan.csv`, `tabel_silang_asli.csv`, `tabel_silang_gabungan.csv`, `perbandingan_metode.csv`, `grafik_asli_utama.png`, `grafik_gabungan_utama.png` |
| 3 | Seberapa stabil klasifikasi Threshold jika batas digeser 10%? | `perbandingan_metode.csv` (kolom `pindah_ambang_-10%` dan `pindah_ambang_+10%`) |
| 4 | Produk mana yang perlu dipesan dan berapa jumlahnya? | `rekomendasi_restock.csv` (kolom `saran_pesan`, `target_stok`, `sisa_stok`) |
| 5 | Batch mana yang berisiko tidak habis terjual sebelum kedaluwarsa dan perlu dijual lebih dulu? | `stok_batch_fefo.csv` (kolom `urutan_fefo`, `status`, `berisiko_tidak_habis`) |
| 6 | Produk mana yang tidak bergerak tetapi masih menyimpan stok sehingga modal tertahan? | `tidak_bergerak_3.csv`, `rekap_moving_3_kelas_3.csv` (kolom `sisa_stok`) |
| 7 | Produk Fast mana yang stoknya menipis dan berisiko kehabisan? | `fast_moving_3.csv`, `rekomendasi_restock.csv` (kolom `stok_menipis`) |
| 8 | Produk Slow mana yang stoknya masih banyak sehingga pemesanan sebaiknya ditahan atau perlu promosi? | `slow_moving_3.csv`, `rekomendasi_restock.csv` (kolom `sisa_stok`, `saran_pesan`) |

## 2. Sumber Data

| Dataset | Isi | Periode | Keterangan |
|---|---|---|---|
| `dataset_asli` | 55 produk, 258 batch masuk, 631 baris penjualan, 9 penyesuaian stok | 1 Okt - 24 Nov 2026 | Daftar produk dan harga berasal dari katalog mitra. Pembelian, penjualan, dan penyesuaian stok adalah hasil simulasi (seed 42) |
| `dataset_dummy` | 55 produk, 382 batch masuk, 1.119 baris penjualan, 16 penyesuaian stok | 1 Okt - 9 Des 2026 | Seluruhnya data buatan untuk melengkapi pengujian |
| `dataset_gabungan` | 110 produk, 640 batch masuk, 1.750 baris penjualan, 25 penyesuaian stok | 1 Okt - 9 Des 2026 | Gabungan keduanya. ID diberi awalan `ASL-` ountuk dataset asli dan `DUM-` untuk dataset dummy agar sumber tetap terlacak |
| `dataset_bersih` | Isi sama dengan gabungan setelah pemeriksaan kualitas | 1 Okt - 9 Des 2026 | Masukan untuk analisis |

Catatan penting: yang asli hanya daftar produk dan harga. Seluruh riwayat transaksi, baik pada kelompok asli maupun dummy, adalah simulasi.

## 3. Alur Pengolahan

1. Pembentukan data asli dan dummy: `dataasli.py` dan `dummy.py`.
2. Penggabungan: `gabungdata.py`. ID produk dibuat ulang dari P001 dan ID batch, transaksi, serta penyesuaian diberi awalan sumber.
3. Pembersihan: `cleaning_Data_Stok_UMKM_Frozen_Food.ipynb`. Hasilnya disimpan di `dataset_bersih`.
4. Analisis: `analisis.py`. Hasilnya disimpan di `hasil_bersih`.

## 4. Pembersihan dan Validasi

Pembersihan meliputi perapian spasi pada teks, penyeragaman nilai kosong, konversi kolom tanggal ke datetime, serta pemeriksaan duplikasi dan relasi antartabel.

| Pemeriksaan | Hasil |
|---|---:|
| Baris duplikat pada seluruh tabel | 0 |
| Batch dengan tanggal kedaluwarsa lebih awal dari tanggal masuk | 0 |
| Penjualan dengan `id_produk` tidak terdaftar | 0 |
| Penjualan dengan `id_barang_masuk` tidak terdaftar | 0 |
| Penyesuaian stok dengan `id_barang_masuk` tidak terdaftar | 0 |
| Nilai kosong | Hanya `id_pembelian` pada 110 baris Stok Awal (memang diperbolehkan) |

Pemeriksaan stok negatif per batch, kesesuaian produk pada batch, dan urutan FEFO tidak dilakukan di notebook. Stok negatif diperiksa pada tahap analisis (bagian 5.7).

## 5. Analisis (`hasil_bersih`)

### 5.1 Masukan dan Keluaran

Masukan: `produk.csv`, `penjualan.csv`, `barang_masuk.csv`, dan `penyesuaian_stok.csv` dari `dataset_bersih`. Analisis dijalankan pada dua kelompok:

| Kelompok | Produk aktif yang diklasifikasikan |
|---|---:|
| Asli (produk dari katalog mitra) | 53 (2 produk tidak bergerak) |
| Gabungan (asli dan dummy) | 108 (2 produk asli tidak bergerak) |

Rata-rata dan rasio penjualan dihitung pada periode penjualan masing-masing sumber: asli 1 Okt - 24 Nov 2026 (55 hari), dummy 1 Okt - 9 Des 2026 (70 hari).

Produk berstatus `Tidak bergerak` (tanpa penjualan) dan `Data belum cukup` (data kurang dari 28 hari) tidak ikut diklasifikasikan. Sumber produk dibedakan lewat awalan `ASL` pada ID batch.

### 5.2 Parameter

| Parameter | Nilai | Status |
|---|---|---|
| Lama pengiriman distributor (`LEAD_TIME`) | 2 hari | Asumsi |
| Jarak antarpesanan (`REVIEW`) | 7 hari | Asumsi |
| Stok pengaman (`SS_HARI`) | 2 hari penjualan | Asumsi |
| Stok minimum (`STOK_MIN`) | 5 pack | Asumsi, sama dengan batas peringatan |
| Peringatan kedaluwarsa (`WARN_EXP_HARI`) | 14 hari | Asumsi |
| Jendela penjualan terbaru (`JENDELA`) | 28 hari | Asumsi |

### 5.3 Fitur

| Fitur | Definisi |
|---|---|
| `rata_mingguan`, `rata_bulanan` | Rata-rata pack terjual per minggu dan per bulan |
| `rasio_hari_jual` | Persentase hari yang memiliki penjualan |
| `variasi` | Koefisien variasi penjualan mingguan |
| `sisa_stok` | Total sisa stok batch yang belum kedaluwarsa |
| `d_harian` | Rata-rata penjualan harian pada 28 hari terakhir |

### 5.4 Metode Klasifikasi

| Aspek | Threshold Persentil | K-Means |
|---|---|---|
| Fitur | `rata_mingguan` | log(1 + `rata_mingguan`), `rasio_hari_jual`, `variasi` (distandarisasi) |
| Aturan | Slow di bawah P33, Fast mulai P67, sisanya Medium | K = 3, `random_state=42`, `n_init=50` |
| Penamaan kelas | Sesuai batas | Klaster diurutkan dari rata-rata penjualan terendah ke tertinggi |

Hasil kedua metode dibandingkan dengan tingkat kesepakatan, Cohen's Kappa, Adjusted Rand Index (ARI), Silhouette Score, dan uji sensitivitas ambang -10% dan +10%.

### 5.5 Hasil Perbandingan Metode

| Metrik | Asli | Gabungan |
|---|---:|---:|
| Produk aktif | 53 | 108 |
| Batas P33 (pack/minggu) | 5,39 | 6,66 |
| Batas P67 (pack/minggu) | 10,05 | 12,58 |
| Tingkat kesepakatan | 75,47% (40 dari 53) | 72,22% (78 dari 108) |
| Cohen's Kappa | 0,634 | 0,583 |
| ARI | 0,392 | 0,308 |
| Silhouette Threshold | 0,231 | 0,223 |
| Silhouette K-Means | 0,416 | 0,425 |
| Produk berpindah kelas, ambang -10% | 6 | 13 |
| Produk berpindah kelas, ambang +10% | 7 | 18 |

**Distribusi kelas**

| Kelas | Asli: Threshold | Asli: K-Means | Gabungan: Threshold | Gabungan: K-Means |
|---|---:|---:|---:|---:|
| Slow | 18 | 13 | 36 | 19 |
| Medium | 16 | 23 | 36 | 66 |
| Fast | 19 | 17 | 36 | 23 |
| Total | 53 | 53 | 108 | 108 |

**Produk yang berbeda kelas antarmetode**

| Perpindahan (Threshold ke K-Means) | Asli | Gabungan |
|---|---:|---:|
| Slow ke Medium | 5 | 17 |
| Medium ke Fast | 3 | 0 |
| Fast ke Medium | 5 | 13 |
| Total berbeda kelas | 13 dari 53 | 30 dari 108 |
| Kelas sama | 40 | 78 |

### 5.6 Interpretasi

- Kedua metode sepakat pada sekitar tiga perempat produk: 75,5% pada data asli dan 72,2% pada data gabungan.
- Pada data gabungan, seluruh perbedaan berupa K-Means menempatkan produk di Medium padahal Threshold menilainya Slow (17 produk) atau Fast (13 produk). Kelas Slow dan Fast dari K-Means seluruhnya termasuk dalam kelas yang sama pada Threshold, sehingga K-Means lebih ketat untuk kelas ekstrem.
- Threshold membagi produk sama banyak (36, 36, 36) karena persentil memang membagi data menjadi tiga bagian, bukan karena pola data. K-Means membentuk kelas Medium yang besar (66 dari 108 produk gabungan, 23 dari 53 produk asli).
- Silhouette K-Means lebih tinggi daripada Threshold. Itu wajar karena K-Means mengoptimalkan kerapatan klaster, sehingga angka itu bukan bukti K-Means lebih benar.
- Uji sensitivitas menunjukkan 6 sampai 18 produk berpindah kelas bila batas digeser 10%, sehingga batas kelas sebaiknya tidak dibaca sebagai garis tegas.


### 5.7 Stok FEFO dan Risiko Kedaluwarsa

- Sisa setiap batch dihitung dari jumlah masuk dikurangi penjualan dan penyesuaian pada batch yang sama. Semua tabel dipotong pada tanggal penjualan terakhir.
- Batch diurutkan dari tanggal kedaluwarsa terdekat (lalu tanggal masuk) untuk menentukan urutan FEFO.
- Status batch: `KEDALUWARSA` (sisa hari 0 atau kurang), `Hampir kedaluwarsa` (14 hari atau kurang), `Aman`.
- Kolom `berisiko_tidak_habis` menandai batch yang diperkirakan tidak habis terjual sebelum kedaluwarsa, yaitu bila sisa batch dibagi `d_harian` lebih besar daripada sisa hari batch.
- Hasil pada data gabungan: stok layak jual 7.226 pack dan 96 batch ditandai berisiko tidak habis terjual sebelum kedaluwarsa.
- Pemeriksaan stok negatif: periksa isi `cek_batch_minus.csv` setelah proses dijalankan.

### 5.8 Rekomendasi Restock

```
Target = max(d_harian x (LEAD_TIME + REVIEW + SS_HARI), STOK_MIN)
Pesan  = min(max(0, Target - sisa_stok), batas umur simpan)
Batas umur simpan = max(0, d_harian x median umur simpan - sisa_stok)
```
## 5.9 Temuan dan Ringkasan
* Jumlah produk Fast, Medium, dan Slow (Threshold Persentil, 108 produk aktif): 36 Fast, 36 Medium, dan 36 Slow (K-Means K=3: 23 Fast, 66 Medium, 19 Slow); produk terlaris: Tempura (P110, 309 pack), roti Hotdog (P085, 303 pack), dan Nugget Dino (P075, 273 pack).
* Dua produk tidak bergerak (P073 dan P084) padahal stoknya 72 dan 97 pack, jadi tidak disarankan ditambah stoknya.
* Produk yang perlu dipesan: 20 produk stoknya 0 dan 24 produk stoknya 5 pack atau kurang, dengan total saran pesan 421 pack (di 31 produk).
* Produk di dekat batas kelas mudah berpindah, jadi dipantau (30 produk beda kelas pada data gabungan, 13 produk pada data asli).
* Audit batch & FEFO: 0 batch minus, 309 Aman, 7 Hampir kedaluwarsa, dan 96 berisiko tidak habis dari 316 batch.

Hanya produk berstatus Aktif yang mendapat angka pesanan (total saran pesan 421 pack). Produk lain ditinjau manual. Kolom `stok_menipis` bernilai benar bila sisa stok 5 pack atau kurang.

### 6. File Keluaran

| Keperluan | File |
|---|---|
| Klasifikasi per kelompok | `klasifikasi_asli.csv`, `klasifikasi_gabungan.csv` |
| Perbandingan metode | `perbandingan_metode.csv`, `tabel_silang_asli.csv`, `tabel_silang_gabungan.csv` |
| Rekap produk dan daftar per kelas | `rekap_moving_3_kelas_3.csv`, `fast_moving_3.csv`, `medium_moving_3.csv`, `slow_moving_3.csv`, `tidak_bergerak_3.csv` |
| Stok dan FEFO | `stok_batch_fefo.csv`, `cek_batch_minus.csv` |
| Restock | `rekomendasi_restock.csv` |
| Grafik presentasi | `grafik_asli_utama.png`, `grafik_gabungan_utama.png` |
| Grafik evaluasi (produk berbeda kelas dilingkari) | `grafik_asli_evaluasi.png`, `grafik_gabungan_evaluasi.png` |

Untuk tim aplikasi, kelas produk ada pada kolom `kelas_threshold` dan `kelas_kmeans` di `rekap_moving_3_kelas_3.csv`. Nilainya bisa berupa `Fast`, `Medium`, `Slow`, atau teks status ("Tidak bergerak", "Data belum cukup") untuk produk tidak aktif.

## 7. Cara Menjalankan Ulang

```bash
pip install numpy pandas matplotlib scikit-learn
python analisis.py
```

Letakkan `dataset_bersih/` di folder yang sama dengan skrip. File opsional `label_manual.csv` (kolom `id_produk`, `label`) menambahkan akurasi dan F1 ke `perbandingan_metode.csv`.

## 8. Batasan

- Seluruh transaksi adalah simulasi. Hasil membuktikan alur analisis berjalan, bukan menggambarkan penjualan toko.
- Kelas Fast, Medium, dan Slow adalah pengelompokan berdasarkan pola penjualan.
- Parameter restock masih asumsi dan menunggu konfirmasi owner.
- Periode penjualan berbeda antar sumber (asli 55 hari, dummy 70 hari). Analisis menghitung rata-rata dan rasio penjualan pada periode masing-masing sumber.
- Rekomendasi restock adalah saran pendukung keputusan, bukan pemesanan otomatis.
