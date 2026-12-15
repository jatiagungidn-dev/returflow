# ReturnFlow

ReturnFlow adalah REST API untuk pencatatan dan pengelolaan pengembalian barang. Project ini dibangun sebagai latihan backend fundamental menggunakan Node.js, Express, TypeScript, Zod, dan PostgreSQL.

## Tujuan Project

Project ini berfokus pada konsep yang relevan untuk backend junior:

- CRUD API dengan TypeScript
- Validasi request menggunakan Zod
- Arsitektur Controller–Service–Repository
- Integrasi PostgreSQL
- Penanganan error terpusat
- Pengujian API dengan Vitest dan Supertest
- Migrasi dan desain relasi database
- Pengelolaan dokumen pengembalian beserta item di dalamnya

## Tech Stack

- Node.js
- TypeScript
- Express 5
- PostgreSQL
- `pg`
- Zod
- Vitest
- Supertest
- dotenv
- tsx

## Struktur Project

```text
return-work/
├── database/
│   ├── migrate.ts
│   └── migrations/
│       ├── items_table.sql
│       ├── return_documents_table.sql
│       └── return_items_table.sql
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   ├── errors/
│   ├── middlewares/
│   ├── modules/
│   │   ├── items/
│   │   └── return-documents/
│   └── types/
├── .env.example
├── package.json
└── tsconfig.json
```

## Instalasi

### 1. Install dependencies

```bash
npm install
```

### 2. Buat database PostgreSQL

Contoh membuat database lokal:

```sql
CREATE DATABASE returnflow;
```

### 3. Konfigurasi environment

Buat file `.env`:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/returnflow
PORT=3000
NODE_ENV=development
```

Untuk pengujian, buat `.env.test`:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/returnflow_test
PORT=3001
NODE_ENV=test
```

Sesuaikan username, password, host, dan nama database dengan konfigurasi PostgreSQL lokal.

### 4. Jalankan migration

Saat ini migration tersedia sebagai file SQL terpisah. Jalankan urutannya dengan `psql`:

```bash
psql "$DATABASE_URL" -f database/migrations/items_table.sql
psql "$DATABASE_URL" -f database/migrations/return_documents_table.sql
psql "$DATABASE_URL" -f database/migrations/return_items_table.sql
```

> Urutan migration penting: `items` dan `return_documents` harus tersedia sebelum `return_items` membuat foreign key.

### 5. Jalankan server

```bash
npm run dev
```

Server default berjalan di `http://localhost:3000`.

## Script

```bash
npm run dev       # Jalankan server dengan hot reload
npm run typecheck # Pemeriksaan TypeScript
npm test          # Jalankan Vitest
```

## Arsitektur

Request melewati route, middleware validasi, controller, service, repository, lalu PostgreSQL:

```text
HTTP Request
    → Route
    → Zod Validation Middleware
    → Controller
    → Service
    → Repository
    → PostgreSQL
    → HTTP Response
```

### Responsibility

- **Route:** menentukan method dan path endpoint
- **Validation middleware:** memvalidasi params/body dengan Zod
- **Controller:** mengatur HTTP status dan response
- **Service:** mengelola aturan bisnis dan pemetaan error
- **Repository:** menjalankan query PostgreSQL
- **Error middleware:** mengubah error aplikasi menjadi response JSON konsisten

## Desain Database

### Tabel yang sudah tersedia

#### `items`

Master data barang.

| Kolom        | Tipe           | Deskripsi                        |
| ------------ | -------------- | -------------------------------- |
| `id`         | UUID           | Primary key                      |
| `sku`        | TEXT           | Kode unik barang                 |
| `name`       | TEXT           | Nama barang                      |
| `brand`      | TEXT           | Brand barang                     |
| `model`      | TEXT           | Model barang                     |
| `variant`    | TEXT, nullable | Variasi barang                   |
| `unit_qty`   | INTEGER        | Jumlah satuan, minimal 1         |
| `stock`      | INTEGER        | Jumlah stok, tidak boleh negatif |
| `created_at` | TIMESTAMPTZ    | Waktu dibuat                     |
| `updated_at` | TIMESTAMPTZ    | Waktu diperbarui                 |

#### `return_documents`

Header dokumen pengembalian.

| Kolom             | Tipe           | Deskripsi                                |
| ----------------- | -------------- | ---------------------------------------- |
| `id`              | UUID           | Primary key                              |
| `document_number` | TEXT           | Nomor dokumen unik                       |
| `notes`           | TEXT, nullable | Catatan dokumen                          |
| `returned_from`   | TEXT           | Sumber/asal barang dikembalikan          |
| `received_date`   | DATE           | Tanggal penerimaan                       |
| `status`          | ENUM           | `PENDING`, `MATCHED`, atau `DISCREPANCY` |
| `created_at`      | TIMESTAMPTZ    | Waktu dibuat                             |
| `updated_at`      | TIMESTAMPTZ    | Waktu diperbarui                         |

#### `return_items`

Detail barang dalam dokumen pengembalian.

| Kolom                | Tipe              | Deskripsi                         |
| -------------------- | ----------------- | --------------------------------- |
| `id`                 | UUID              | Primary key                       |
| `item_id`            | UUID              | Foreign key ke `items`            |
| `return_document_id` | UUID              | Foreign key ke `return_documents` |
| `expected_qty`       | INTEGER           | Jumlah yang diharapkan, minimal 1 |
| `good_qty`           | INTEGER, nullable | Jumlah barang baik                |
| `damaged_qty`        | INTEGER, nullable | Jumlah barang rusak               |
| `created_at`         | TIMESTAMPTZ       | Waktu dibuat                      |
| `updated_at`         | TIMESTAMPTZ       | Waktu diperbarui                  |

Relasi:

```text
items 1 ───────< return_items >─────── 1 return_documents
```

Satu dokumen dapat berisi banyak item. Satu item dapat muncul pada beberapa dokumen dalam entri yang berbeda.

## API Endpoint

### Items

| Method   | Endpoint     | Deskripsi                       |
| -------- | ------------ | ------------------------------- |
| `GET`    | `/items`     | Mendapatkan semua item          |
| `GET`    | `/items/:id` | Mendapatkan item berdasarkan ID |
| `POST`   | `/items`     | Membuat item baru               |
| `PATCH`  | `/items/:id` | Memperbarui item                |
| `DELETE` | `/items/:id` | Menghapus item                  |

Contoh request membuat item:

```json
POST /items

{
  "sku": "GP-01",
  "name": "Gear Paket",
  "brand": "Fujishin",
  "model": "Vixion",
  "variant": "14T/42T",
  "unit_qty": 1,
  "stock": 0
}
```

Contoh response:

```json
{
  "data": {
    "id": "uuid",
    "sku": "GP-01",
    "name": "Gear Paket",
    "brand": "Fujishin",
    "model": "Vixion",
    "variant": "14T/42T",
    "unit_qty": 1,
    "stock": 0
  }
}
```

### Return Documents

| Method   | Endpoint                | Deskripsi                              |
| -------- | ----------------------- | -------------------------------------- |
| `GET`    | `/return-documents`     | Mendapatkan semua dokumen pengembalian |
| `GET`    | `/return-documents/:id` | Mendapatkan dokumen berdasarkan ID     |
| `POST`   | `/return-documents`     | Membuat dokumen pengembalian           |
| `PATCH`  | `/return-documents/:id` | Memperbarui dokumen                    |
| `DELETE` | `/return-documents/:id` | Menghapus dokumen                      |

Contoh request membuat dokumen:

```json
POST /return-documents

{
  "document_number": "RTN-2026-001",
  "notes": "Pengembalian dari cabang A",
  "returned_from": "Cabang A",
  "received_date": "2026-12-15",
  "status": "PENDING"
}
```

## Format Error

Error aplikasi dikirim dalam format JSON:

```json
{
  "message": "Invalid request body data",
  "details": {
    "fieldErrors": {
      "name": ["Too small: expected string to have >=1 characters"]
    },
    "formErrors": []
  }
}
```

Status HTTP yang digunakan antara lain:

- `400` — Request atau ID tidak valid
- `404` — Resource tidak ditemukan
- `409` — Nilai unik duplikat
- `500` — Kesalahan internal server

## Pengujian

Test integration menggunakan database test dan Supertest:

```bash
npm test
```

Area pengujian saat ini:

- Fetch semua item
- Fetch item berdasarkan ID
- Create item
- Update item
- Delete item
- Validasi UUID
- Validasi body Zod
- Response 404
- Duplicate SKU
- Partial update

Untuk setiap pengujian database, gunakan database terpisah agar data development tidak terhapus.

## Catatan Pengembangan

Fitur MVP yang disarankan untuk diprioritaskan:

1. Endpoint CRUD untuk item
2. Endpoint CRUD untuk dokumen return
3. Endpoint untuk mengelola item di dalam dokumen return
4. Validasi bahwa `good_qty + damaged_qty` sesuai jumlah yang diterima
5. Transaksi database saat dokumen dan detailnya dibuat bersamaan
6. Update stok secara konsisten
7. Pagination, search, dan sorting
8. Authentication
9. Perubahan status yang mengikuti aturan bisnis
10. Audit log dan riwayat stok

## Rencana Pengembangan

- [ ] Implementasi lengkap CRUD `return_items`
- [ ] Buat satu transaksi untuk dokumen beserta detailnya
- [ ] Validasi jumlah barang
- [ ] Sinkronisasi stok saat penerimaan diselesaikan
- [ ] Tambahkan pagination dan filtering
- [ ] Tambahkan migration runner
- [ ] Tambahkan test untuk return document
- [ ] Tambahkan authentication
- [ ] Tambahkan peran dan authorization
- [ ] Tambahkan status history
- [ ] Tambahkan dokumentasi OpenAPI/Swagger

## Kontribusi

Project ini dibuat untuk pembelajaran backend. Sebelum menambah fitur baru:

1. Tentukan aturan bisnis terlebih dahulu.
2. Tambahkan atau ubah migration jika skema berubah.
3. Tambahkan Zod schema untuk request baru.
4. Pisahkan responsibility controller, service, dan repository.
5. Tambahkan test integration.
6. Pastikan `npm run typecheck` dan `npm test` berhasil.
