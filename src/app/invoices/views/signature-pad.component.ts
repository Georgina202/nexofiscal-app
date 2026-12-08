import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, output, signal, viewChild } from '@angular/core';

/** Lienzo para dibujar la firma del cliente con el dedo. Emite el PNG en base64 (sin prefijo data:). */
@Component({
  selector: 'app-signature-pad',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./invoices.shared.css'],
  template: `
    <canvas #pad class="pad" aria-label="Área para firmar con el dedo"
            (pointerdown)="start($event)" (pointermove)="move($event)"
            (pointerup)="end()" (pointercancel)="end()" (pointerleave)="end()"></canvas>
    <div class="row-actions">
      <button type="button" class="btn btn-outline" (click)="clear()">Limpiar</button>
      <button type="button" class="btn btn-primary" (click)="save()" [disabled]="empty()">Guardar firma</button>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .pad { display: block; width: 100%; height: 180px; touch-action: none; background: #fff;
           border: 1px dashed var(--c-muted); border-radius: var(--radius); margin-bottom: 12px; }
  `],
})
export class SignaturePadComponent implements AfterViewInit {
  readonly saved = output<string>();
  protected readonly empty = signal(true);

  private readonly pad = viewChild.required<ElementRef<HTMLCanvasElement>>('pad');
  private ctx: CanvasRenderingContext2D | null = null;
  private drawing = false;

  ngAfterViewInit(): void {
    const canvas = this.pad().nativeElement;
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) return;
    this.ctx.scale(ratio, ratio);
    this.ctx.lineWidth = 2.5;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.strokeStyle = '#10243A';
  }

  protected start(e: PointerEvent): void {
    if (!this.ctx) return;
    this.pad().nativeElement.setPointerCapture(e.pointerId);
    const p = this.point(e);
    this.ctx.beginPath();
    this.ctx.moveTo(p.x, p.y);
    this.drawing = true;
  }

  protected move(e: PointerEvent): void {
    if (!this.drawing || !this.ctx) return;
    const p = this.point(e);
    this.ctx.lineTo(p.x, p.y);
    this.ctx.stroke();
    this.empty.set(false);
  }

  protected end(): void {
    this.drawing = false;
  }

  protected clear(): void {
    const canvas = this.pad().nativeElement;
    if (!this.ctx) return;
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.ctx.restore();
    this.empty.set(true);
  }

  protected save(): void {
    if (this.empty()) return;
    this.saved.emit(this.pad().nativeElement.toDataURL('image/png').replace(/^data:[^,]+,/, ''));
  }

  private point(e: PointerEvent): { x: number; y: number } {
    const rect = this.pad().nativeElement.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
}
