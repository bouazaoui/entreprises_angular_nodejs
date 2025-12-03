import { Component, Input, OnChanges, SimpleChanges, AfterViewInit, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { Company } from '../../models/company';

@Component({
  selector: 'app-company-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './company-map.html',
  styleUrl: './company-map.css'
})
export class CompanyMapComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() companies: Company[] = [];
  @ViewChild('map') mapContainer!: ElementRef;

  private map: L.Map | undefined;
  private markers: L.Marker[] = [];

  ngAfterViewInit() {
    this.initMap();
    this.updateMarkers();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['companies'] && this.map) {
      this.updateMarkers();
    }
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap() {
    if (this.mapContainer) {
      this.map = L.map(this.mapContainer.nativeElement).setView([46.603354, 1.888334], 6); // Center of France

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(this.map);

      // Fix for default marker icon issues in Webpack/Angular
      const iconRetinaUrl = 'assets/marker-icon-2x.png';
      const iconUrl = 'assets/marker-icon.png';
      const shadowUrl = 'assets/marker-shadow.png';
      const iconDefault = L.icon({
        iconRetinaUrl,
        iconUrl,
        shadowUrl,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        tooltipAnchor: [16, -28],
        shadowSize: [41, 41]
      });
      L.Marker.prototype.options.icon = iconDefault;
    }
  }

  private updateMarkers() {
    if (!this.map) return;

    // Clear existing markers
    this.markers.forEach(marker => marker.remove());
    this.markers = [];

    const bounds = L.latLngBounds([]);

    this.companies.forEach(company => {
      if (company.latitude && company.longitude) {
        const marker = L.marker([company.latitude, company.longitude])
          .bindPopup(`<b>${company.denomination}</b><br>${company.address}<br>${company.postalCode} ${company.city}`)
          .addTo(this.map!);
        this.markers.push(marker);
        bounds.extend([company.latitude, company.longitude]);
      }
    });

    if (this.markers.length > 0) {
      this.map.fitBounds(bounds, { padding: [50, 50] });
    }
  }
}
