import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { InvoiceDetailController } from '../controllers/invoice-detail.controller';
import { CATEGORIA_LABEL, CategoriaAdjunto, ESTADO_LABEL, EstadoDgii } from '../models/invoice.model';
import { absoluteUrl } from '../services/invoice.util';
import { InvoiceIconComponent } from './invoice-icon.component';
import { InvoiceMapComponent } from './invoice-map.component';
import { SignaturePadComponent } from './signature-pad.component';

/** Vista (V de MVC): detalle con ítems y estado, PDF, compartir, ubicación y evidencias. */
@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, DatePipe, RouterLink, InvoiceIconComponent, InvoiceMapComponent, SignaturePadComponent],
  providers: [InvoiceDetailController],
  templateUrl: './invoice-detail.page.html',
  styleUrls: ['./invoices.shared.css', './invoice-detail.page.css'],
})
export class InvoiceDetailPage implements OnInit {
  protected readonly ctrl = inject(InvoiceDetailController);
  private readonly route = inject(ActivatedRoute);

  protected readonly abs = absoluteUrl;
  protected readonly estadoLabel = (e: EstadoDgii) => ESTADO_LABEL[e] ?? e;
  protected readonly categoriaLabel = (c: CategoriaAdjunto) => CATEGORIA_LABEL[c] ?? c;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) void this.ctrl.load(id);
  }

  protected onFile(event: Event, categoria: string, descripcion: string): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // permite volver a elegir la misma foto
    if (file) void this.ctrl.addImage(file, categoria as CategoriaAdjunto, descripcion.trim());
  }
}
