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

## Preview / Screenshots

Screenshot antarmuka demo ReturnFlow:

![Inventory](docs/screenshots/inventory.png)

![Return documents](docs/screenshots/return-documents.png)

![Return items](docs/screenshots/return-items.png)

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
│       ├── 001_create_items_table.sql
│       ├── 002_create_return_documents_table.sql
│       └── 003_create_return_items_table.sql
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── app.js
│       ├── items.js
│       ├── returnDocuments.js
│       └── returnItems.js
├── backend/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── errors/
│   │   └── customErrors.ts
│   ├── middlewares/
│   │   ├── errorHandler.ts
│   │   └── validate.ts
│   ├── modules/
│   │   ├── items/
│   │   │   ├── item.controller.ts
│   │   │   ├── item.repository.ts
│   │   │   ├── item.route.ts
│   │   │   ├── item.schema.ts
│   │   │   ├── item.service.ts
│   │   │   └── item.test.ts
│   │   ├── return-documents/
│   │   │   ├── return-document.controller.ts
│   │   │   ├── return-document.repository.ts
│   │   │   ├── return-document.route.ts
│   │   │   ├── return-document.schema.ts
│   │   │   ├── return-document.service.ts
│   │   │   └── return-document.test.ts
│   │   └── return-items/
│   │       ├── return-item.controller.ts
│   │       ├── return-item.repository.ts
│   │       ├── return-item.route.ts
│   │       ├── return-item.schema.ts
│   │       ├── return-item.service.ts
│   │       └── return-item.test.ts
│   └── types/
│       └── express.d.ts
├── .gitignore
├── .env.example
├── package-lock.json
├── package.json
├── README.md
└── tsconfig.json
```

## Frontend

Folder `/frontend` berisi antarmuka demo modular berbasis Vanilla HTML, CSS, dan JavaScript ES Modules, tanpa framework atau build step. Jalankan dengan extension Live Server atau dari root project menggunakan `npx serve frontend`. Fokus utama project ini tetap backend REST API, skema dan migration PostgreSQL, serta integration test; frontend ini merupakan antarmuka demo yang dibuat dengan bantuan AI berdasarkan kontrak API.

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

Jalankan migration dari root project:

```bash
npm run migrate
```

Runner menerapkan file SQL sesuai urutan dependency dan mencatat file yang sudah berhasil dijalankan di tabel `schema_migrations`, sehingga migration yang sama tidak diterapkan ulang.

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

### Return Items

| Method   | Endpoint                             | Deskripsi                                    |
| -------- | ------------------------------------ | -------------------------------------------- |
| `GET`    | `/return-items`                      | Mendapatkan semua item pengembalian          |
| `GET`    | `/return-items/:id`                  | Mendapatkan item pengembalian berdasarkan ID |
| `GET`    | `/return-items/return-documents/:id` | Mendapatkan item berdasarkan ID dokumen      |
| `POST`   | `/return-items`                      | Menambahkan item ke dokumen pengembalian     |
| `PATCH`  | `/return-items/:id`                  | Memperbarui jumlah item pengembalian         |
| `DELETE` | `/return-items/:id`                  | Menghapus item dari dokumen pengembalian     |

Contoh request untuk menambahkan item. `good_qty` dan `damaged_qty` boleh bernilai `null`:

```json
POST /return-items

{
  "item_id": "550e8400-e29b-41d4-a716-446655440001",
  "return_document_id": "550e8400-e29b-41d4-a716-446655440002",
  "expected_qty": 5,
  "good_qty": 4,
  "damaged_qty": 1
}
```

Contoh request untuk memperbarui jumlah:

```json
PATCH /return-items/550e8400-e29b-41d4-a716-446655440003

{
  "expected_qty": 5,
  "good_qty": 4,
  "damaged_qty": null
}
```

`PATCH /return-items/:id` hanya menerima `expected_qty`, `good_qty`, dan `damaged_qty`; `item_id` serta `return_document_id` tidak dapat diubah lewat endpoint ini.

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

- [x] Integration test CRUD dan validasi untuk `items`
- [x] Integration test CRUD dan validasi untuk `return-documents`
- [x] Integration test CRUD dan validasi untuk `return-items`
- [x] Validasi UUID, response 404, data duplikat, dan partial update

Untuk setiap pengujian database, gunakan database terpisah agar data development tidak terhapus.

## Catatan Pengembangan

Fitur MVP yang disarankan untuk diprioritaskan:

1. [x] Endpoint CRUD untuk item
2. [x] Endpoint CRUD untuk dokumen return
3. [x] Endpoint CRUD untuk item di dalam dokumen return
4. [ ] Validasi bahwa `good_qty + damaged_qty` sesuai jumlah yang diterima
5. [ ] Transaksi database saat dokumen dan detailnya dibuat bersamaan
6. [ ] Update stok secara konsisten
7. [ ] Pagination, search, dan sorting pada API
8. [ ] Authentication
9. [ ] Perubahan status yang mengikuti aturan bisnis
10. [ ] Audit log dan riwayat stok

## Rencana Pengembangan

- [x] Implementasi lengkap CRUD `return_items`
- [ ] Buat satu transaksi untuk dokumen beserta detailnya
- [ ] Validasi jumlah barang
- [ ] Sinkronisasi stok saat penerimaan diselesaikan
- [x] Tambahkan pagination dan filtering
- [x] Tambahkan migration runner
- [x] Tambahkan integration test untuk `items`
- [x] Tambahkan integration test untuk `return-documents`
- [x] Tambahkan integration test untuk `return-items`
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
