import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

@Injectable({
  providedIn: 'root'
})
export class ExcelService {
  constructor() {}

  exportReleveToExcel(data: any[], fileName: string): void {
    // Calculate totals
    const totalMontant = this.sumColumnSafe(data,'Montant');
    const totalSolde = this.sumColumnSafe(data,'Solde');
    const totalReglement = this.sumColumnSafe(data,'Reglement');

    // Add totals row
    const totalsRow = {
        'REF': `TOTAL`,
        'Date': '',
        'Montant': totalMontant,
        'Reglement': totalReglement,
        'Solde': totalSolde
    };
      
    const dataWithTotals = [...data, totalsRow];

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataWithTotals);

    // Calculate Excel row number (1-based)
    const totalExcelRow = dataWithTotals.length + 1; // +1 for header row

    // Style totals row cells
    ['E', 'G'].forEach(col => {
      const cell = `${col}${totalExcelRow}`;
      // Create cell if missing
      if (!worksheet[cell]) {
        worksheet[cell] = { t: 'n', v: 0 };
      }
      // Apply bold style
      worksheet[cell].s = { font: { bold: true } };
    });

    const workbook: XLSX.WorkBook = {
      Sheets: { 'Releve Client': worksheet },
      SheetNames: ['Releve Client']
    };
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  }

  exportToExcel(data: any[], fileName: string): void {
    if (!data?.length) return;
  
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
  
    // Correct filename format (underscore before date only)
    const formattedDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const safeFileName = `${fileName}_${formattedDate}.xlsx` // Corrected extension
      .replace(/[^\w.-]/g, '_') // Allow dots in filename
      .replace(/_+/g, '_');     // Remove consecutive underscores
  
    XLSX.writeFile(workbook, safeFileName);
  }

  sumColumnSafe<T>(array: T[], key: keyof T): number {
    return array.reduce((acc: number, current: T) => {
      const rawValue = current[key];
      let numericValue: number;
  
      if (typeof rawValue === 'string') {
        // Conversion explicite pour les chaînes
        numericValue = parseFloat(rawValue.replace(',', '.')); // Gère les formats internationaux
      } else {
        numericValue = Number(rawValue);
      }
  
      // Vérification finale
      return acc + (isFinite(numericValue) ? numericValue : 0);
    }, 0);
  }
}