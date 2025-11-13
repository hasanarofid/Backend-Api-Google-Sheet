import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// URL Google Apps Script - harus diisi di file .env
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;

// Validasi environment variables
if (!GOOGLE_SCRIPT_URL) {
  console.error('❌ Error: GOOGLE_SCRIPT_URL tidak ditemukan di environment variables!');
  console.error('   Silakan buat file .env dan isi GOOGLE_SCRIPT_URL');
  console.error('   Contoh: cp .env.example .env');
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'AureLab Backend API - CRUD untuk Google Sheet',
    endpoints: {
      'GET /api/sheets/:sheetName': 'Mengambil semua data dari sheet',
      'GET /api/sheets/players': 'Mengambil data players',
      'POST /api/sheets/:sheetName': 'Membuat data baru',
      'PUT /api/sheets/:sheetName': 'Update data yang sudah ada',
      'DELETE /api/sheets/:sheetName': 'Hapus data',
      'GET /health': 'Health check'
    }
  });
});

// Helper function untuk mendeteksi HTML response (error dari Google)
function isHtmlResponse(data) {
  if (typeof data === 'string') {
    return data.trim().startsWith('<!doctype') || 
           data.trim().startsWith('<html') || 
           data.includes('accounts.google.com') ||
           data.includes('Sign in');
  }
  return false;
}

// Endpoint untuk mengambil data dari Google Sheet
app.get('/api/sheets/:sheetName?', async (req, res) => {
  try {
    const sheetName = req.params.sheetName || 'Players';
    
    // Membuat URL dengan parameter sheet
    const url = `${GOOGLE_SCRIPT_URL}?sheet=${encodeURIComponent(sheetName)}`;
    
    // Mengambil data dari Google Apps Script
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/json'
      },
      timeout: 10000, // 10 detik timeout
      maxRedirects: 5,
      validateStatus: function (status) {
        return status >= 200 && status < 400; // Accept redirects
      }
    });

    // Cek apakah response adalah HTML (berarti ada masalah autentikasi)
    if (isHtmlResponse(response.data)) {
      console.error('Google Apps Script mengembalikan HTML (halaman login)');
      return res.status(401).json({
        success: false,
        error: 'Autentikasi gagal - Google Apps Script memerlukan login',
        message: 'Pastikan Google Apps Script sudah di-deploy dengan "Who has access: Anyone"',
        hint: 'Periksa deployment settings di Google Apps Script'
      });
    }

    // Cek apakah response adalah JSON yang valid
    let data = response.data;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Jika bukan JSON, kemungkinan HTML atau error
        if (isHtmlResponse(data)) {
          return res.status(401).json({
            success: false,
            error: 'Autentikasi gagal - Google Apps Script mengembalikan HTML',
            message: 'Pastikan Google Apps Script sudah di-deploy dengan benar'
          });
        }
        throw new Error('Response bukan JSON yang valid');
      }
    }

    // Handle berbagai format response dari Google Apps Script
    // Format 1: {success: true, data: [...]}
    // Format 2: Langsung array [...]
    // Format 3: Langsung object dengan data
    let responseData;
    if (Array.isArray(data)) {
      // Jika langsung array, wrap dengan format standar
      responseData = {
        success: true,
        sheet: sheetName,
        data: data
      };
    } else if (data && data.success !== undefined) {
      // Jika sudah ada format dengan success
      responseData = {
        success: data.success,
        sheet: sheetName,
        data: data.data || data,
        message: data.message
      };
    } else {
      // Format lainnya, wrap sebagai data
      responseData = {
        success: true,
        sheet: sheetName,
        data: data
      };
    }

    // Mengembalikan data
    res.json(responseData);
  } catch (error) {
    console.error('Error fetching data from Google Sheet:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Gagal mengambil data dari Google Sheet',
      message: error.message,
      hint: error.response?.status === 401 ? 'Periksa deployment settings Google Apps Script' : undefined
    });
  }
});

// Endpoint khusus untuk players (alias untuk kemudahan)
app.get('/api/sheets/players', async (req, res) => {
  try {
    const url = `${GOOGLE_SCRIPT_URL}?sheet=Players`;
    
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/json'
      },
      timeout: 10000,
      maxRedirects: 5,
      validateStatus: function (status) {
        return status >= 200 && status < 400;
      }
    });

    // Cek apakah response adalah HTML
    if (isHtmlResponse(response.data)) {
      return res.status(401).json({
        success: false,
        error: 'Autentikasi gagal - Google Apps Script memerlukan login',
        message: 'Pastikan Google Apps Script sudah di-deploy dengan "Who has access: Anyone"',
        hint: 'Periksa deployment settings di Google Apps Script'
      });
    }

    // Parse JSON jika string
    let data = response.data;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch (e) {
        if (isHtmlResponse(data)) {
          return res.status(401).json({
            success: false,
            error: 'Autentikasi gagal - Google Apps Script mengembalikan HTML',
            message: 'Pastikan Google Apps Script sudah di-deploy dengan benar'
          });
        }
        throw new Error('Response bukan JSON yang valid');
      }
    }

    // Handle berbagai format response
    let responseData;
    if (Array.isArray(data)) {
      responseData = {
        success: true,
        sheet: 'Players',
        data: data
      };
    } else if (data && data.success !== undefined) {
      responseData = {
        success: data.success,
        sheet: 'Players',
        data: data.data || data,
        message: data.message
      };
    } else {
      responseData = {
        success: true,
        sheet: 'Players',
        data: data
      };
    }

    res.json(responseData);
  } catch (error) {
    console.error('Error fetching players data:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Gagal mengambil data players',
      message: error.message,
      hint: error.response?.status === 401 ? 'Periksa deployment settings Google Apps Script' : undefined
    });
  }
});

// POST - CREATE: Membuat data baru
app.post('/api/sheets/:sheetName?', async (req, res) => {
  try {
    const sheetName = req.params.sheetName || 'Players';
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Data tidak boleh kosong'
      });
    }
    
    // Mengirim POST request ke Google Apps Script
    const url = `${GOOGLE_SCRIPT_URL}?sheet=${encodeURIComponent(sheetName)}`;
    
    const response = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000,
      maxRedirects: 5,
      validateStatus: function (status) {
        return status >= 200 && status < 400;
      }
    });

    // Cek apakah response adalah HTML
    if (isHtmlResponse(response.data)) {
      return res.status(401).json({
        success: false,
        error: 'Autentikasi gagal - Google Apps Script memerlukan login',
        message: 'Pastikan Google Apps Script sudah di-deploy dengan "Who has access: Anyone"'
      });
    }

    // Parse JSON jika string
    let responseData = response.data;
    if (typeof responseData === 'string') {
      try {
        responseData = JSON.parse(responseData);
      } catch (e) {
        if (isHtmlResponse(responseData)) {
          return res.status(401).json({
            success: false,
            error: 'Autentikasi gagal'
          });
        }
      }
    }
    
    res.status(201).json(responseData);
  } catch (error) {
    console.error('Error creating data:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Gagal membuat data baru',
      message: error.response?.data?.error || error.message
    });
  }
});

// PUT - UPDATE: Update data yang sudah ada
app.put('/api/sheets/:sheetName?', async (req, res) => {
  try {
    const sheetName = req.params.sheetName || 'Players';
    const data = req.body;
    const idColumn = req.query.idColumn || 'player_id';
    
    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Data tidak boleh kosong'
      });
    }
    
    if (!data[idColumn]) {
      return res.status(400).json({
        success: false,
        error: `${idColumn} harus disertakan dalam data`
      });
    }
    
    // Mengirim POST request dengan action=update ke Google Apps Script
    const url = `${GOOGLE_SCRIPT_URL}?sheet=${encodeURIComponent(sheetName)}&action=update&idColumn=${encodeURIComponent(idColumn)}`;
    
    const response = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000,
      maxRedirects: 5,
      validateStatus: function (status) {
        return status >= 200 && status < 400;
      }
    });

    // Cek apakah response adalah HTML
    if (isHtmlResponse(response.data)) {
      return res.status(401).json({
        success: false,
        error: 'Autentikasi gagal - Google Apps Script memerlukan login',
        message: 'Pastikan Google Apps Script sudah di-deploy dengan "Who has access: Anyone"'
      });
    }

    // Parse JSON jika string
    let responseData = response.data;
    if (typeof responseData === 'string') {
      try {
        responseData = JSON.parse(responseData);
      } catch (e) {
        if (isHtmlResponse(responseData)) {
          return res.status(401).json({
            success: false,
            error: 'Autentikasi gagal'
          });
        }
      }
    }
    
    res.json(responseData);
  } catch (error) {
    console.error('Error updating data:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Gagal mengupdate data',
      message: error.response?.data?.error || error.message
    });
  }
});

// DELETE - DELETE: Hapus data
app.delete('/api/sheets/:sheetName?', async (req, res) => {
  try {
    const sheetName = req.params.sheetName || 'Players';
    const idColumn = req.query.idColumn || 'player_id';
    const idValue = req.query.idValue;
    
    if (!idValue) {
      return res.status(400).json({
        success: false,
        error: 'Parameter idValue harus disertakan'
      });
    }
    
    // Mengirim POST request dengan action=delete ke Google Apps Script
    const url = `${GOOGLE_SCRIPT_URL}?sheet=${encodeURIComponent(sheetName)}&action=delete&idColumn=${encodeURIComponent(idColumn)}&idValue=${encodeURIComponent(idValue)}`;
    
    const response = await axios.post(url, {}, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000,
      maxRedirects: 5,
      validateStatus: function (status) {
        return status >= 200 && status < 400;
      }
    });

    // Cek apakah response adalah HTML
    if (isHtmlResponse(response.data)) {
      return res.status(401).json({
        success: false,
        error: 'Autentikasi gagal - Google Apps Script memerlukan login',
        message: 'Pastikan Google Apps Script sudah di-deploy dengan "Who has access: Anyone"'
      });
    }

    // Parse JSON jika string
    let responseData = response.data;
    if (typeof responseData === 'string') {
      try {
        responseData = JSON.parse(responseData);
      } catch (e) {
        if (isHtmlResponse(responseData)) {
          return res.status(401).json({
            success: false,
            error: 'Autentikasi gagal'
          });
        }
      }
    }
    
    res.json(responseData);
  } catch (error) {
    console.error('Error deleting data:', error.message);
    
    res.status(500).json({
      success: false,
      error: 'Gagal menghapus data',
      message: error.response?.data?.error || error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📊 Google Script URL: ${GOOGLE_SCRIPT_URL}`);
});

