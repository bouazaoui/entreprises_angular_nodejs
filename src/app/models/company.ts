export interface Company {
    siren: string;
    siret: string;
    denomination: string; // denominationUniteLegale or similar
    address: string;
    postalCode: string;
    city: string;
    latitude?: number;
    longitude?: number;
    fullData?: any; // To store the raw row data
}
