import { Component, inject, OnInit, signal } from '@angular/core';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { VideoController } from '../../controllers/video.controller';
import type { CommunityVideo } from '../../models/video.model';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

@Component({
  selector: 'app-video-player',
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonSkeletonText,
    IonTitle,
    IonToolbar,
    CommunityStateComponent,
  ],
  templateUrl: './video-player.component.html',
  styleUrl: '../community-page.scss',
})
export class VideoPlayerComponent implements OnInit {
  private readonly controller = inject(VideoController);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly video = signal<CommunityVideo | null>(null);
  protected readonly playerUrl = signal<SafeResourceUrl | null>(null);

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.video.set(null);
    this.playerUrl.set(null);

    const id = this.route.snapshot.paramMap.get('id') ?? '';
    const video = await this.controller.find(id);
    if (!video) {
      this.error.set(this.controller.error() ?? 'El video solicitado no está disponible.');
      this.loading.set(false);
      return;
    }

    // El contrato oficial declara videos de YouTube. Solo se acepta el formato
    // estricto de un identificador de YouTube antes de confiar en la URL fija.
    if (!/^[A-Za-z0-9_-]{11}$/.test(video.codigo_youtube)) {
      this.error.set('El proveedor entregó un identificador de video no válido.');
      this.loading.set(false);
      return;
    }

    this.video.set(video);
    this.playerUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${video.codigo_youtube}?playsinline=1`,
    ));
    this.loading.set(false);
  }

  protected isSessionError(): boolean {
    return this.error()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
