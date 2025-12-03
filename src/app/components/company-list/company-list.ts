import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CompanyService } from '../../services/company.service';
import { Company } from '../../models/company';
import { CompanyMapComponent } from '../company-map/company-map';

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [CommonModule, CompanyMapComponent, ScrollingModule],
  templateUrl: './company-list.html',
  styleUrl: './company-list.css'
})
export class CompanyListComponent {
  companies: Company[] = [];
  selectedCompany: Company | null = null;
  isLoading = false;
  errorMessage: string = '';

  constructor(
    private companyService: CompanyService,
    private cdr: ChangeDetectorRef
  ) { }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.isLoading = true;
      this.errorMessage = '';
      this.companies = [];
      this.selectedCompany = null;
      this.cdr.detectChanges();

      this.companyService.uploadCsv(file).subscribe({
        next: (response) => {
          if (response.success) {
            this.companies = response.data;
            console.log(`✅ Loaded ${response.count} companies from backend`);

            // Force UI update after a short delay to let Angular render
            setTimeout(() => {
              this.isLoading = false;
              this.cdr.detectChanges();
            }, 100);
          } else {
            this.errorMessage = response.error || 'Unknown error';
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        },
        error: (error) => {
          console.error('❌ Error uploading CSV:', error);
          this.errorMessage = error.error?.error || 'Failed to upload CSV';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  selectCompany(company: Company) {
    this.selectedCompany = company;
  }
}
