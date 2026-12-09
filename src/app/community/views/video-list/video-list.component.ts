import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonIcon,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { imageOutline, playOutline } from 'ionicons/icons';
import { VideoController } from '../../controllers/video.controller';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

addIcons({ imageOutline, playOutline });

@Component({
  selector: 'app-video-list',
  imports: [
    RouterLink,
    IonCard,
    IonIcon,
    IonSkeletonText,
    CommunityStateComponent,
  ],
  templateUrl: './video-list.component.html',
  styleUrl: '../community-page.scss',
})
export class VideoListComponent implements OnInit {
  protected readonly controller = inject(VideoController);
  protected readonly brokenImages = new Set<string>();

  ngOnInit(): void {
    if (this.controller.videos().length === 0) void this.controller.load();
  }

  protected markImageBroken(id: string): void {
    this.brokenImages.add(id);
  }

  protected isSessionError(): boolean {
    return this.controller.error()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
