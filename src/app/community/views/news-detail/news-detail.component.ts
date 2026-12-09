import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarClearOutline } from 'ionicons/icons';
import { NewsController } from '../../controllers/news.controller';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

addIcons({ calendarClearOutline });

@Component({
  selector: 'app-news-detail',
  imports: [
    DatePipe,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonSkeletonText,
    IonTitle,
    IonToolbar,
    CommunityStateComponent,
  ],
  templateUrl: './news-detail.component.html',
  styleUrl: '../community-page.scss',
})
export class NewsDetailComponent implements OnInit {
  protected readonly controller = inject(NewsController);
  private readonly route = inject(ActivatedRoute);
  protected imageBroken = false;
  protected id = 0;

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isInteger(this.id) && this.id > 0) {
      void this.controller.loadDetail(this.id);
    }
  }

  protected isSessionError(): boolean {
    return this.controller.detailError()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
