import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Company } from '../models/company';

export interface ApiResponse<T> {
    success: boolean;
    count?: number;
    data: T;
    error?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CompanyService {
    private apiUrl = 'http://localhost:3000/api';

    constructor(private http: HttpClient) { }

    uploadCsv(file: File): Observable<ApiResponse<Company[]>> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<ApiResponse<Company[]>>(`${this.apiUrl}/upload-csv`, formData);
    }

    getAllCompanies(): Observable<ApiResponse<Company[]>> {
        return this.http.get<ApiResponse<Company[]>>(`${this.apiUrl}/companies`);
    }

    getCompanyBySiret(siret: string): Observable<ApiResponse<Company>> {
        return this.http.get<ApiResponse<Company>>(`${this.apiUrl}/companies/${siret}`);
    }

    searchCompanies(query: string): Observable<ApiResponse<Company[]>> {
        return this.http.get<ApiResponse<Company[]>>(`${this.apiUrl}/search?q=${query}`);
    }

    clearAllCompanies(): Observable<ApiResponse<any>> {
        return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/companies`);
    }
}
