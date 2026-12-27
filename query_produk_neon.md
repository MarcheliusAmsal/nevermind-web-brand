# Query Produk Neon

Dokumen ini berisi query PostgreSQL untuk melihat, menambah, mengubah, dan menghapus produk pada database Neon.

Jalankan query di **Neon Console > SQL Editor**.

## Tag

`#Neon` `#PostgreSQL` `#Produk` `#Stok` `#Catalog` `#Build` `#SQL`

---

## 1. Melihat Semua Produk

**Tag:** `#LihatProduk` `#Produk` `#Stok`

```sql
SELECT
  id,
  name,
  slug,
  category,
  price,
  description,
  color,
  sizes,
  stock,
  created_at
FROM products
ORDER BY id;
```

**Fungsi:** Menampilkan seluruh produk beserta nama, kategori, harga, ukuran, stok, dan waktu dibuat. Query ini berguna untuk mencari `id` atau `slug` sebelum mengubah data.

---

## 2. Melihat Produk Beserta Gambar

**Tag:** `#LihatProduk` `#GambarProduk` `#Catalog`

```sql
SELECT
  p.id,
  p.name,
  p.slug,
  p.category,
  p.price,
  p.color,
  p.sizes,
  p.stock,
  pi.image_url,
  pi.image_type,
  pi.is_primary,
  pi.sort_order
FROM products p
LEFT JOIN product_images pi ON pi.product_id = p.id
ORDER BY p.id, pi.sort_order;
```

**Fungsi:** Menampilkan produk dan semua gambar yang terhubung. `LEFT JOIN` membuat produk tanpa gambar tetap muncul. Gunakan query ini untuk memeriksa apakah gambar produk sudah terdaftar.

---

## 3. Mencari Produk Berdasarkan Nama atau Slug

**Tag:** `#CariProduk` `#Slug` `#Produk`

```sql
SELECT
  id,
  name,
  slug,
  category,
  price,
  sizes,
  stock
FROM products
WHERE
  name ILIKE '%nama produk%'
  OR slug ILIKE '%nama-produk%';
```

**Fungsi:** Mencari produk dengan nama atau slug tertentu. Ganti `nama produk` dan `nama-produk` sesuai produk yang ingin dicari. `ILIKE` membuat pencarian tidak peka huruf besar atau kecil.

---

## 4. Menambah Produk Baru Tanpa Gambar

**Tag:** `#TambahProduk` `#ProdukBaru` `#Build`

```sql
INSERT INTO products (
  name,
  slug,
  category,
  price,
  description,
  color,
  sizes,
  stock
)
VALUES (
  'Nama Produk Baru',
  'nama-produk-baru',
  'jackets',
  1599000,
  'Deskripsi produk baru.',
  'Black',
  ARRAY['S', 'M', 'L', 'XL'],
  10
)
RETURNING id, name, slug, stock;
```

**Fungsi:** Menambahkan satu produk baru dan menampilkan `id`, nama, slug, serta stok hasil insertion.

**Nilai yang perlu diganti:**

- `name`: nama produk yang ditampilkan.
- `slug`: URL unik produk, misalnya `jacket-hitam-baru`.
- `category`: hanya `jackets`, `footwear`, atau `denim`.
- `price`: harga dalam rupiah tanpa titik atau koma.
- `description`: deskripsi produk.
- `color`: warna utama produk.
- `sizes`: daftar ukuran yang tersedia.
- `stock`: jumlah stok awal.

`slug` harus unik. PostgreSQL akan menolak produk baru jika slug sudah digunakan.

---

## 5. Menambah Produk Beserta Gambar

**Tag:** `#TambahProduk` `#TambahGambar` `#Build`

```sql
WITH produk_baru AS (
  INSERT INTO products (
    name,
    slug,
    category,
    price,
    description,
    color,
    sizes,
    stock
  )
  VALUES (
    'Nama Produk Baru',
    'nama-produk-baru',
    'jackets',
    1599000,
    'Deskripsi produk baru.',
    'Black',
    ARRAY['S', 'M', 'L', 'XL'],
    10
  )
  RETURNING id
)
INSERT INTO product_images (
  product_id,
  image_url,
  image_type,
  is_primary,
  sort_order
)
SELECT
  id,
  '/images/products/nama-produk-baru.jpg',
  'catalog',
  TRUE,
  1
FROM produk_baru
RETURNING product_id;
```

**Fungsi:** Menambahkan produk baru dan satu gambar utama dalam satu eksekusi. `WITH` mengambil `id` produk yang baru dibuat, lalu memasukkannya ke tabel `product_images`.

**Catatan:**

- File gambar harus sudah tersedia di `public/images/products`.
- `image_url` harus sesuai dengan lokasi file, misalnya `/images/products/nama-produk-baru.jpg`.
- `image_type` hanya boleh `catalog` atau `lifestyle`.
- `is_primary` bernilai `TRUE` untuk gambar utama.
- `sort_order` menentukan urutan gambar.

---

## 6. Menambah Gambar pada Produk yang Sudah Ada

**Tag:** `#TambahGambar` `#GambarProduk` `#Catalog`

```sql
INSERT INTO product_images (
  product_id,
  image_url,
  image_type,
  is_primary,
  sort_order
)
VALUES (
  1,
  '/images/products/nama-gambar-baru.jpg',
  'catalog',
  FALSE,
  2
)
RETURNING id, product_id, image_url;
```

**Fungsi:** Menambahkan satu gambar pada produk yang sudah ada.

- Ganti `1` dengan `id` produk.
- Ganti `image_url` dengan lokasi file gambar.
- Gunakan `TRUE` pada `is_primary` jika gambar tersebut menjadi gambar utama.
- Gunakan `sort_order` yang belum dipakai untuk mengatur urutan.

---

## 7. Menambah Stok Produk

**Tag:** `#TambahStok` `#Stok` `#Produk`

```sql
UPDATE products
SET stock = stock + 10
WHERE id = 1
RETURNING id, name, stock;
```

**Fungsi:** Menambah 10 unit pada stok produk dengan `id = 1`. Nilai stok lama tidak perlu diketahui karena query melakukan penambahan langsung pada nilai yang tersimpan.

Ganti:

- `10` dengan jumlah stok yang akan ditambahkan.
- `1` dengan `id` produk.

---

## 8. Mengubah Stok Menjadi Nilai Tertentu

**Tag:** `#SetStok` `#Stok` `#Produk`

```sql
UPDATE products
SET stock = 25
WHERE id = 1
RETURNING id, name, stock;
```

**Fungsi:** Mengubah stok produk menjadi tepat 25 unit. Gunakan query ini jika stok harus disetel ulang, bukan sekadar ditambah.

Ganti:

- `25` dengan jumlah stok akhir.
- `1` dengan `id` produk.

---

## 9. Mengubah Data Produk

**Tag:** `#EditProduk` `#Produk` `#Build`

```sql
UPDATE products
SET
  name = 'Nama Produk Baru',
  slug = 'slug-produk-baru',
  category = 'jackets',
  price = 1799000,
  description = 'Deskripsi produk yang diperbarui.',
  color = 'Black',
  sizes = ARRAY['S', 'M', 'L', 'XL']
WHERE id = 1
RETURNING id, name, slug, category, price, stock;
```

**Fungsi:** Mengubah informasi produk tanpa mengubah nilai stok. Query ini tidak menyertakan `stock`, sehingga stok lama tetap aman.

Ganti semua nilai contoh sesuai produk yang ingin diubah, lalu ganti `WHERE id = 1` dengan `id` produk yang benar.

---

## 10. Menghapus Produk

**Tag:** `#HapusProduk` `#Produk` `#Bahaya`

```sql
DELETE FROM products
WHERE id = 1
RETURNING id, name;
```

**Fungsi:** Menghapus produk dengan `id = 1`.

Gambar produk akan ikut terhapus karena tabel `product_images` memiliki `ON DELETE CASCADE`. Produk yang sudah masuk ke `order_items` tidak akan terhapus sepenuhnya karena `order_items.product_id` menggunakan `ON DELETE SET NULL`, sehingga riwayat pesanan tetap dapat disimpan.

Periksa terlebih dahulu dengan query nomor 1 atau 3 sebelum menjalankan query penghapusan.

---

## 11. Memeriksa Produk yang Tidak Memiliki Gambar

**Tag:** `#Validasi` `#GambarProduk` `#Build`

```sql
SELECT
  p.id,
  p.name,
  p.slug
FROM products p
LEFT JOIN product_images pi ON pi.product_id = p.id
WHERE pi.id IS NULL
ORDER BY p.id;
```

**Fungsi:** Menemukan produk yang belum memiliki gambar. Gunakan query ini sebelum build atau deployment untuk memastikan catalog tidak menampilkan produk tanpa gambar.

---

## 12. Memeriksa Produk dengan Stok Nol

**Tag:** `#Validasi` `#StokHabis` `#Build`

```sql
SELECT
  id,
  name,
  slug,
  stock
FROM products
WHERE stock = 0
ORDER BY id;
```

**Fungsi:** Menampilkan produk yang stoknya habis. Produk dengan stok nol akan ditampilkan sebagai `Stok Habis` pada aplikasi.

---

## 13. Menambah Stok Banyak Produk Sekaligus

**Tag:** `#TambahStok` `#Bulk` `#Stok`

```sql
UPDATE products
SET stock = stock + 5
WHERE id IN (1, 2, 3)
RETURNING id, name, stock;
```

**Fungsi:** Menambah 5 unit stok pada beberapa produk sekaligus. Ganti daftar `1, 2, 3` dengan `id` produk yang ingin ditambah.

Gunakan query ini dengan hati-hati karena semua produk dalam daftar `IN (...)` akan mengalami perubahan yang sama.

---

## 14. Menghapus Gambar Produk

**Tag:** `#HapusGambar` `#GambarProduk` `#Bahaya`

```sql
DELETE FROM product_images
WHERE id = 1
RETURNING id, product_id, image_url;
```

**Fungsi:** Menghapus satu gambar berdasarkan `id` gambar. Ganti `1` dengan `id` gambar yang ingin dihapus.

Gunakan query nomor 2 untuk melihat `id` gambar sebelum menghapusnya.

---

## Checklist Sebelum Build

**Tag:** `#Checklist` `#Build` `#Validasi`

1. Jalankan query nomor 1 untuk memastikan produk sudah benar.
2. Jalankan query nomor 2 untuk memastikan gambar terhubung ke produk yang tepat.
3. Jalankan query nomor 11 untuk memastikan tidak ada produk tanpa gambar.
4. Jalankan query nomor 12 untuk memeriksa produk dengan stok habis.
5. Pastikan `slug` unik dan tidak mengandung spasi.
6. Pastikan `category` hanya menggunakan `jackets`, `footwear`, atau `denim`.
7. Pastikan file gambar benar-benar ada di `public/images/products`.
8. Pastikan `image_url` pada database sama persis dengan path file gambar.

---

## Ringkasan Tag

- `#LihatProduk`: query untuk membaca produk.
- `#TambahProduk`: query untuk membuat produk baru.
- `#EditProduk`: query untuk mengubah data produk.
- `#HapusProduk`: query untuk menghapus produk.
- `#TambahStok`: query untuk menambah stok.
- `#SetStok`: query untuk mengganti nilai stok.
- `#TambahGambar`: query untuk menambah gambar produk.
- `#HapusGambar`: query untuk menghapus gambar.
- `#Validasi`: query pemeriksaan sebelum build.
- `#Build`: query yang relevan saat menyiapkan produk untuk build.
- `#Bahaya`: query yang dapat menghapus atau mengubah data secara permanen.
