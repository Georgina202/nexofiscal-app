import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonIcon,
  IonTitle,
  IonContent,
  IonHeader,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, chatbubblesOutline, newspaperOutline, playCircleOutline } from 'ionicons/icons';
import { ForumController } from '../../controllers/forum.controller';
import { NewsController } from '../../controllers/news.controller';
import { VideoController } from '../../controllers/video.controller';
import { ForumListComponent } from '../forum-list/forum-list.component';
import { NewsListComponent } from '../news-list/news-list.component';
import { VideoListComponent } from '../video-list/video-list.component';

type CommunitySection = 'news' | 'videos' | 'forum';
interface SegmentEvent extends Event { detail: { value?: string | number } }
interface RefresherTarget { complete(): Promise<void> }

@Component({
  selector: 'app-community-home',
  imports: [
    RouterLink,
    IonButton,
    IonButtons,
    IonIcon,
    IonTitle,
    IonContent,
    IonHeader,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonSegment,
    IonSegmentButton,
    IonToolbar,
    NewsListComponent,
    VideoListComponent,
    ForumListComponent,
  ],
  templateUrl: './community-home.component.html',
  styleUrl: '../community-page.scss',
})
export class CommunityHomeComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly newsController = inject(NewsController);
  private readonly videoController = inject(VideoController);
  private readonly forumController = inject(ForumController);
  protected readonly section = signal<CommunitySection>(this.initialSection());

  constructor() {
    addIcons({ addOutline, arrowBackOutline, chatbubblesOutline, newspaperOutline, playCircleOutline });
  }

  protected select(event: Event): void {
    const value = (event as SegmentEvent).detail.value;
    if (value === 'news' || value === 'videos' || value === 'forum') {
      this.section.set(value);
    }
  }

  protected async refresh(event: Event): Promise<void> {
    if (this.section() === 'videos') await this.videoController.load(true);
    else if (this.section() === 'forum') await this.forumController.load(true);
    else await this.newsController.load(true);
    await (event.target as unknown as RefresherTarget).complete();
  }

  private initialSection(): CommunitySection {
    const section = this.route.snapshot.data['section'];
    return section === 'videos' || section === 'forum' ? section : 'news';
  }
}
