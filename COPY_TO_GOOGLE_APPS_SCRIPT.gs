// ============================================
// COPY SEMUA KODE DI BAWAH INI KE GOOGLE APPS SCRIPT EDITOR
// ============================================
// 1. Buka: https://script.google.com/u/0/home/projects/14inTMBtKp7veJP9jWMfi-CxliK-KzI_-pXZSQxJJcMi4sfWn5SwgVcW1/edit
// 2. HAPUS semua kode yang ada
// 3. COPY SEMUA kode di bawah ini (dari function doGet sampai akhir)
// 4. PASTE ke Google Apps Script editor
// 5. Klik SAVE
// 6. Deploy → Manage deployments → Edit → New version → Deploy
// ============================================

// GET - Mengambil data dari sheet
function doGet(e) {
  try {
    const sheetName = e.parameter.sheet || 'Players';
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: `Sheet "${sheetName}" tidak ditemukan`
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const rows = sheet.getDataRange().getValues();
    if (rows.length === 0) {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        data: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = rows.shift();
    const data = rows.map(r => Object.fromEntries(r.map((v, i) => [headers[i], v])));
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      data: data
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// POST - Handle CREATE, UPDATE, DELETE berdasarkan parameter action
function doPost(e) {
  try {
    const action = e.parameter.action || 'create'; // create, update, delete
    const sheetName = e.parameter.sheet || 'Players';
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: `Sheet "${sheetName}" tidak ditemukan`
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Parse JSON dari request body
    const postData = e.postData ? JSON.parse(e.postData.contents) : {};
    
    // Ambil headers
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    
    if (action === 'create') {
      // CREATE - Membuat data baru
      const newRow = headers.map(header => postData[header] || '');
      sheet.appendRow(newRow);
      
      const lastRow = sheet.getLastRow();
      const newRowData = sheet.getRange(lastRow, 1, 1, headers.length).getValues()[0];
      const newRecord = Object.fromEntries(headers.map((h, i) => [h, newRowData[i]]));
      
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: 'Data berhasil ditambahkan',
        data: newRecord
      })).setMimeType(ContentService.MimeType.JSON);
      
    } else if (action === 'update') {
      // UPDATE - Update data yang sudah ada
      const idColumn = e.parameter.idColumn || 'player_id';
      const idValue = postData[idColumn];
      
      if (!idValue) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: `${idColumn} tidak ditemukan dalam data`
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const idColumnIndex = headers.indexOf(idColumn);
      if (idColumnIndex === -1) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: `Column "${idColumn}" tidak ditemukan`
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      // Cari row dengan ID yang sesuai
      const dataRange = sheet.getDataRange();
      const rows = dataRange.getValues();
      let rowIndex = -1;
      
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][idColumnIndex] === idValue) {
          rowIndex = i + 1;
          break;
        }
      }
      
      if (rowIndex === -1) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: `Data dengan ${idColumn}="${idValue}" tidak ditemukan`
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      // Update row
      headers.forEach((header, colIndex) => {
        if (postData.hasOwnProperty(header) && header !== idColumn) {
          sheet.getRange(rowIndex, colIndex + 1).setValue(postData[header]);
        }
      });
      
      // Ambil data yang sudah diupdate
      const updatedRow = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
      const updatedRecord = Object.fromEntries(headers.map((h, i) => [h, updatedRow[i]]));
      
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: 'Data berhasil diupdate',
        data: updatedRecord
      })).setMimeType(ContentService.MimeType.JSON);
      
    } else if (action === 'delete') {
      // DELETE - Hapus data
      const idColumn = e.parameter.idColumn || 'player_id';
      const idValue = e.parameter.idValue || postData[idColumn];
      
      if (!idValue) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: 'Parameter idValue tidak ditemukan'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      const idColumnIndex = headers.indexOf(idColumn);
      if (idColumnIndex === -1) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: `Column "${idColumn}" tidak ditemukan`
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      // Cari row dengan ID yang sesuai
      const dataRange = sheet.getDataRange();
      const rows = dataRange.getValues();
      let rowIndex = -1;
      
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][idColumnIndex] === idValue) {
          rowIndex = i + 1;
          break;
        }
      }
      
      if (rowIndex === -1) {
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: `Data dengan ${idColumn}="${idValue}" tidak ditemukan`
        })).setMimeType(ContentService.MimeType.JSON);
      }
      
      // Hapus row
      sheet.deleteRow(rowIndex);
      
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: 'Data berhasil dihapus',
        deletedId: idValue
      })).setMimeType(ContentService.MimeType.JSON);
    } else {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: `Action "${action}" tidak dikenal. Gunakan: create, update, atau delete`
      })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

