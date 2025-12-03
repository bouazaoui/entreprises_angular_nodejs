import { Injectable } from '@angular/core';
import { Company } from '../models/company';
import * as Papa from 'papaparse';

@Injectable({
  providedIn: 'root'
})
export class CsvService {

  constructor() { }

  public parseCsv(file: File): Promise<Company[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const companies: Company[] = results.data.map((row: any) => this.mapToCompany(row));
          resolve(companies);
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  private mapToCompany(row: any): Company {
    // Heuristic to find fields based on common Sirene CSV headers or generic names
    // Adjust these keys based on the actual CSV structure
    return {
      siren: row['siren'] || row['SIREN'] || '',
      siret: row['siret'] || row['SIRET'] || '',
      denomination: row['denominationUniteLegale'] || row['nomUniteLegale'] || row['denomination'] || row['Nom'] || 'N/A',
      address: row['geo_adresse'] || row['adresse'] || (row['numeroVoieEtablissement'] ? `${row['numeroVoieEtablissement']} ${row['typeVoieEtablissement']} ${row['libelleVoieEtablissement']}` : ''),
      postalCode: row['codePostalEtablissement'] || row['code_postal'] || '',
      city: row['libelleCommuneEtablissement'] || row['ville'] || '',
      // Try to parse lat/long if available (often geo_point or latitude/longitude columns)
      latitude: this.parseNumber(row['latitude'] || row['lat'] || (row['geo_point'] ? row['geo_point'].split(',')[0] : null)),
      longitude: this.parseNumber(row['longitude'] || row['lon'] || row['lng'] || (row['geo_point'] ? row['geo_point'].split(',')[1] : null)),
      fullData: row
    };
  }

  private parseNumber(value: any): number | undefined {
    if (!value) return undefined;
    const num = parseFloat(value);
    return isNaN(num) ? undefined : num;
  }
}
