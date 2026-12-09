import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonIcon,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarClearOutline, chevronForwardOutline, imageOutline } from 'ionicons/icons';
import { NewsController } from '../../controllers/news.controller';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

addIcons({ calendarClearOutline, chevronForwardOutline, imageOutline });

@Component({
  selector: 'app-news-list',
  imports: [
    DatePipe,
    RouterLink,
    IonButton,
    IonCard,
    IonIcon,
    IonSkeletonText,
    CommunityStateComponent,
  ],
  templateUrl: './news-list.component.html',
  styleUrl: '../community-page.scss',
})
export class NewsListComponent implements OnInit {
  protected readonly controller = inject(NewsController);
  protected readonly brokenImages = new Set<number>();

  ngOnInit(): void {
    if (this.controller.news().length === 0) void this.controller.load();
  }

  protected markImageBroken(id: number): void {
    this.brokenImages.add(id);
  }

  protected isSessionError(): boolean {
    return this.controller.error()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
