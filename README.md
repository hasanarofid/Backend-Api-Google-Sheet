# AureLab Backend API

Backend API untuk mengakses data dari Google Sheet melalui Google Apps Script.

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. **WAJIB** - Buat file `.env` untuk konfigurasi:
```bash
# Salin file contoh
cp .env.example .env

# Edit file .env dan isi dengan nilai yang sesuai
# GOOGLE_SCRIPT_URL adalah URL yang didapat setelah deploy Google Apps Script
```

File `.env` harus berisi:
```env
PORT=3000
GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

**Penting:** 
- File `.env` tidak akan di-commit ke repository (sudah ada di `.gitignore`)
- `GOOGLE_SCRIPT_URL` adalah **WAJIB** - server tidak akan berjalan tanpa ini
- Dapatkan URL dari dialog "Deployment baru" setelah deploy Google Apps Script

## Menjalankan Server

### Development mode (dengan auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

Server akan berjalan di `http://localhost:3000` (atau port yang ditentukan di `.env`).

## Setup Google Apps Script

### Langkah-langkah Deployment:

1. **Buka file `google-apps-script.gs`** di project ini dan copy semua kode

2. **Buka Google Apps Script Editor:**
   - https://script.google.com/u/0/home/projects/14inTMBtKp7veJP9jWMfi-CxliK-KzI_-pXZSQxJJcMi4sfWn5SwgVcW1/edit
   - Atau buat project baru di https://script.google.com

3. **Paste kode** ke editor (ganti kode yang ada)

4. **Deploy sebagai Web App:**
   - Klik tombol **"Terapkan" (Deploy)** → **"Deployment baru"**
   - Pilih type: **"Web app"**
   - **Execute as:** Pilih **"Me"** (akun Anda)
   - **Who has access:** **PENTING!** Pilih **"Anyone"** (bukan "Only myself")
   - Klik **"Terapkan"** atau **"Deploy"**

5. **Copy URL Deployment:**
   - Setelah deploy, akan muncul dialog dengan **"URL"** atau **"Aplikasi web"**
   - Copy URL tersebut (format: `https://script.google.com/macros/s/.../exec`)
   - **JANGAN** copy URL editor (yang berakhiran `/edit`)

6. **Masukkan URL ke `.env`:**
   ```env
   GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```

### ⚠️ Troubleshooting

**Jika mendapatkan error "Autentikasi gagal" atau response HTML:**
- Pastikan **"Who has access"** di-set ke **"Anyone"** (bukan "Only myself")
- Pastikan URL yang digunakan adalah URL **deployment** (berakhiran `/exec`), bukan URL editor
- Setelah mengubah deployment settings, Anda perlu membuat **deployment baru** atau **update deployment**
- Pastikan Google Sheet sudah di-share dengan akun yang menjalankan script (jika menggunakan "Execute as: Me")

## Endpoints CRUD

### 1. Root Endpoint
```
GET /
```
Menampilkan informasi API dan daftar endpoints.

### 2. READ - Get Data dari Sheet
```
GET /api/sheets/:sheetName
GET /api/sheets/players
```
Mengambil semua data dari sheet tertentu.

**Parameter:**
- `sheetName` (optional): Nama sheet. Default: `Players`

**Contoh:**
```bash
# Mengambil semua data players
curl http://localhost:3000/api/sheets/Players

# Mengambil data dari sheet "Guilds"
curl http://localhost:3000/api/sheets/Guilds

# Menggunakan alias
curl http://localhost:3000/api/sheets/players
```

**Response:**
```json
{
  "success": true,
  "sheet": "Players",
  "data": [
    {
      "player_id": "P001",
      "player_name": "Hasan",
      "level": 12,
      "guild_id": "G001",
      "rank": "Leader",
      "avatar_url": "https://...",
      "stats_json": "{\"hp\":120,\"attack\":45}"
    }
  ]
}
```

### 3. CREATE - Membuat Data Baru
```
POST /api/sheets/:sheetName
```
Menambahkan data baru ke sheet.

**Body (JSON):**
```json
{
  "player_id": "P003",
  "player_name": "Budi",
  "level": 5,
  "guild_id": "G001",
  "rank": "Member",
  "avatar_url": "https://example.com/avatar.jpg",
  "stats_json": "{\"hp\":50,\"attack\":20}"
}
```

**Contoh:**
```bash
curl -X POST http://localhost:3000/api/sheets/Players \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "P003",
    "player_name": "Budi",
    "level": 5,
    "guild_id": "G001",
    "rank": "Member",
    "avatar_url": "https://example.com/avatar.jpg",
    "stats_json": "{\"hp\":50,\"attack\":20}"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Data berhasil ditambahkan",
  "data": {
    "player_id": "P003",
    "player_name": "Budi",
    ...
  }
}
```

### 4. UPDATE - Update Data yang Sudah Ada
```
PUT /api/sheets/:sheetName
```
Mengupdate data yang sudah ada berdasarkan ID.

**Query Parameters:**
- `idColumn` (optional): Nama kolom yang digunakan sebagai ID. Default: `player_id`

**Body (JSON):**
```json
{
  "player_id": "P001",
  "player_name": "Hasan Updated",
  "level": 15
}
```

**Contoh:**
```bash
curl -X PUT "http://localhost:3000/api/sheets/Players?idColumn=player_id" \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "P001",
    "player_name": "Hasan Updated",
    "level": 15
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Data berhasil diupdate",
  "data": {
    "player_id": "P001",
    "player_name": "Hasan Updated",
    "level": 15,
    ...
  }
}
```

### 5. DELETE - Hapus Data
```
DELETE /api/sheets/:sheetName
```
Menghapus data berdasarkan ID.

**Query Parameters:**
- `idColumn` (optional): Nama kolom yang digunakan sebagai ID. Default: `player_id`
- `idValue` (required): Nilai ID yang akan dihapus

**Contoh:**
```bash
curl -X DELETE "http://localhost:3000/api/sheets/Players?idColumn=player_id&idValue=P003"
```

**Response:**
```json
{
  "success": true,
  "message": "Data berhasil dihapus",
  "deletedId": "P003"
}
```

### 6. Health Check
```
GET /health
```
Menampilkan status server.

**Contoh:**
```bash
curl http://localhost:3000/health
```

## Response Format

### Success Response:
```json
{
  "success": true,
  "sheet": "Players",
  "data": [...]
}
```

### Error Response:
```json
{
  "success": false,
  "error": "Gagal mengambil data dari Google Sheet",
  "message": "Error details..."
}
```

## Struktur Data

Berdasarkan Google Sheet, data memiliki struktur:
- `player_id`: ID unik player
- `player_name`: Nama player
- `level`: Level player
- `guild_id`: ID guild
- `rank`: Rank player
- `avatar_url`: URL avatar
- `stats_json`: Stats dalam format JSON

## Dependencies

- **express**: Web framework untuk Node.js
- **axios**: HTTP client untuk request ke Google Apps Script
- **cors**: Middleware untuk CORS
- **dotenv**: Untuk mengelola environment variables

## Contoh Penggunaan Lengkap

### 1. Membaca semua data
```bash
curl http://localhost:3000/api/sheets/Players
```

### 2. Membuat data baru
```bash
curl -X POST http://localhost:3000/api/sheets/Players \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "P004",
    "player_name": "Siti",
    "level": 8,
    "guild_id": "G002",
    "rank": "Member",
    "avatar_url": "https://example.com/siti.jpg",
    "stats_json": "{\"hp\":80,\"attack\":30}"
  }'
```

### 3. Update data
```bash
curl -X PUT http://localhost:3000/api/sheets/Players \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "P004",
    "level": 10,
    "rank": "Officer"
  }'
```

### 4. Hapus data
```bash
curl -X DELETE "http://localhost:3000/api/sheets/Players?idValue=P004"
```

## Catatan Penting

- **Google Apps Script**: Pastikan kode di `google-apps-script.gs` sudah di-copy ke Google Apps Script editor dan di-deploy sebagai Web App
- **Environment Variables**: Semua URL dan token disimpan di file `.env` (tidak di-commit ke repository)
- **ID Column**: Default menggunakan `player_id` sebagai identifier. Bisa diubah dengan parameter `idColumn`
- **Sheet Name**: Default menggunakan sheet "Players". Bisa diubah dengan parameter `sheetName`
- **Error Handling**: Semua endpoint memiliki error handling yang mengembalikan response JSON dengan format yang konsisten

