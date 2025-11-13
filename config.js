import dotenv from 'dotenv';

dotenv.config();

// Konfigurasi untuk Google Apps Script URL - diambil dari environment variables
export const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;

// Validasi environment variables
if (!GOOGLE_SCRIPT_URL) {
  throw new Error('GOOGLE_SCRIPT_URL tidak ditemukan di environment variables. Pastikan file .env sudah dibuat dan diisi dengan benar.');
}

// Konfigurasi default
export const DEFAULT_SHEET = process.env.DEFAULT_SHEET || 'Players';

// Timeout untuk request (dalam milliseconds)
export const REQUEST_TIMEOUT = parseInt(process.env.REQUEST_TIMEOUT) || 10000;

// Port server
export const PORT = process.env.PORT || 3000;

