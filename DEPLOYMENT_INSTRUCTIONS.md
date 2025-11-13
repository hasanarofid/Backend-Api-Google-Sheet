# 🚀 Instruksi Update Deployment Google Apps Script

## ⚠️ Masalah Saat Ini
Error: "Fungsi skrip tidak ditemukan: doPost"

Ini berarti kode yang di-deploy hanya memiliki `doGet`, belum ada `doPost` untuk CREATE/UPDATE/DELETE.

## ✅ Solusi: Update Kode di Google Apps Script

### Langkah 1: Buka Google Apps Script Editor
Buka: https://script.google.com/u/0/home/projects/14inTMBtKp7veJP9jWMfi-CxliK-KzI_-pXZSQxJJcMi4sfWn5SwgVcW1/edit

### Langkah 2: Copy Kode Lengkap
1. Buka file `google-apps-script.gs` di project ini
2. **Select All** (Ctrl+A / Cmd+A) dan **Copy** semua kode
3. Di Google Apps Script editor, **hapus semua kode yang ada** dan **paste** kode baru
4. Klik **Save** (Ctrl+S / Cmd+S)

### Langkah 3: Update Deployment
1. Klik **"Terapkan" (Deploy)** → **"Kelola deployment" (Manage deployments)**
2. Klik ikon **pensil/edit** pada deployment yang ada
3. Di bagian **"Versi"**, pilih **"New version"** (atau versi terbaru)
4. Klik **"Deploy"** atau **"Terapkan"**
5. **PENTING:** Pastikan **"Who has access"** = **"Anyone"**

### Langkah 4: Verifikasi
Setelah update, test dengan:
```bash
curl -X POST http://localhost:3000/api/sheets/Players \
  -H "Content-Type: application/json" \
  -d '{"player_id":"P005","player_name":"Test","level":1}'
```

## 📋 Checklist
- [ ] Kode lengkap sudah di-copy ke Google Apps Script editor
- [ ] Deployment sudah di-update dengan versi baru
- [ ] "Who has access" = "Anyone"
- [ ] Test CREATE berhasil
- [ ] Test UPDATE berhasil  
- [ ] Test DELETE berhasil

## 🔍 Verifikasi Kode yang Di-deploy
Pastikan kode di Google Apps Script editor memiliki:
- ✅ `function doGet(e)` - untuk READ
- ✅ `function doPost(e)` - untuk CREATE/UPDATE/DELETE

Jika salah satu tidak ada, berarti kode belum lengkap di-copy.

