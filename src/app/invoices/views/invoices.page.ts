import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ESTADOS, ESTADO_LABEL, EstadoDgii } from '../models/invoice.model';
import { InvoicesController } from '../controllers/invoices.controller';
import { InvoiceIconComponent } from './invoice-icon.component';
import { InvoiceMapComponent } from './invoice-map.component';

/** Vista (V de MVC): historial de facturas con búsqueda, filtro por estado, mapa y paginación. */
@Component({
  selector: 'app-invoices',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, DatePipe, RouterLink, InvoiceIconComponent, InvoiceMapComponent],
  providers: [InvoicesController],
  templateUrl: './invoices.page.html',
  styleUrls: ['./invoices.shared.css', './invoices.page.css'],
})
export class InvoicesPage implements OnInit {
  protected readonly ctrl = inject(InvoicesController);
  protected readonly estados = ESTADOS;
  protected readonly estadoLabel = (e: EstadoDgii) => ESTADO_LABEL[e] ?? e;

  ngOnInit(): void {
    void this.ctrl.load();
  }

  protected onSearch(event: Event): void {
    this.ctrl.search.set((event.target as HTMLInputElement).value);
  }

  protected onEstado(event: Event): void {
    this.ctrl.estado.set((event.target as HTMLSelectElement).value as '' | EstadoDgii);
  }
}
