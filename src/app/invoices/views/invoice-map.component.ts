import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, output, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Factura } from '../models/invoice.model';
import { COLOR_ESTADO } from '../services/invoice.util';

/** Mapa (Leaflet + OpenStreetMap) con un marcador por factura. Se reutiliza en la lista y en el detalle. */
@Component({
  selector: 'app-invoice-map',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #mapEl class="map" role="region" aria-label="Mapa de facturas"></div>`,
  styles: [`
    :host { display: block; }
    /* z-index: 0 evita que los paneles de Leaflet queden por encima de la barra superior */
    .map { position: relative; z-index: 0; height: var(--map-height, 220px); border-radius: 12px; overflow: hidden; }
  `],
})
export class InvoiceMapComponent implements AfterViewInit, OnDestroy {
  readonly invoices = input<Factura[]>([]);
  readonly selectedId = input<string | null>(null);
  readonly invoiceSelected = output<string>();

  private readonly mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');
  private map?: L.Map;
  private readonly layer = L.layerGroup();
  private readonly markers = new Map<string, L.CircleMarker>();
  private bounds?: L.LatLngBounds;
  private resizeObserver?: ResizeObserver;

  constructor() {
    // Redibuja los marcadores cuando cambia la lista de facturas.
    effect(() => this.draw(this.invoices()));
    // Al seleccionar una factura (en la lista o en el mapa), resalta su marcador y centra el mapa.
    effect(() => this.highlight(this.selectedId()));
  }

  ngAfterViewInit(): void {
    this.map = L.map(this.mapEl().nativeElement).setView([18.7357, -70.1627], 7);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);
    this.layer.addTo(this.map);
    this.draw(this.invoices());

    // Si el contenedor cambia de tamaño, Leaflet recalcula y vuelve a encuadrar los marcadores.
    this.resizeObserver = new ResizeObserver(() => {
      this.map?.invalidateSize();
      if (!this.selectedId()) this.fit();
    });
    this.resizeObserver.observe(this.mapEl().nativeElement);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.map?.remove();
  }

  private draw(list: Factura[]): void {
    if (!this.map) return;
    this.layer.clearLayers();
    this.markers.clear();

    for (const f of list) {
      const loc = f.ubicacion;
      if (!loc) continue;
      const marker = L.circleMarker([loc.latitud, loc.longitud], {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillColor: COLOR_ESTADO[f.estado_dgii] ?? '#64748B',
        fillOpacity: 0.95,
      });
      // textContent evita inyectar HTML con datos que vienen de la API.
      const popup = document.createElement('div');
      popup.textContent = `${f.ncf} · ${f.receptor?.razon_social || 'Consumidor final'}`;
      marker.bindPopup(popup);
      marker.on('click', () => this.invoiceSelected.emit(f.id));
      marker.addTo(this.layer);
      this.markers.set(f.id, marker);
    }

    this.bounds = this.markers.size
      ? L.latLngBounds(list.filter((f) => f.ubicacion).map((f) => [f.ubicacion!.latitud, f.ubicacion!.longitud] as [number, number]))
      : undefined;
    this.fit();
  }

  private fit(): void {
    if (this.map && this.bounds) this.map.fitBounds(this.bounds, { padding: [30, 30], maxZoom: 15 });
  }

  private highlight(id: string | null): void {
    if (!this.map) return;
    this.markers.forEach((marker, key) => marker.setRadius(key === id ? 13 : 9));
    const marker = id ? this.markers.get(id) : undefined;
    if (marker) {
      this.map.setView(marker.getLatLng(), Math.max(this.map.getZoom(), 13));
      marker.openPopup();
    }
  }
}
