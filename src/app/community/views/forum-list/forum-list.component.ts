import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonIcon,
  IonSearchbar,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  chatbubbleEllipsesOutline,
  chevronForwardOutline,
  personOutline,
} from 'ionicons/icons';
import { ForumController } from '../../controllers/forum.controller';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

addIcons({ addOutline, chatbubbleEllipsesOutline, chevronForwardOutline, personOutline });
interface SearchEvent extends Event { detail: { value?: string | null } }

@Component({
  selector: 'app-forum-list',
  imports: [
    DatePipe,
    RouterLink,
    IonButton,
    IonCard,
    IonIcon,
    IonSearchbar,
    IonSkeletonText,
    CommunityStateComponent,
  ],
  templateUrl: './forum-list.component.html',
  styleUrl: '../community-page.scss',
})
export class ForumListComponent implements OnInit, OnDestroy {
  protected readonly controller = inject(ForumController);
  private searchTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    if (this.controller.questions().length === 0) void this.controller.load();
  }

  ngOnDestroy(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
  }

  protected search(event: Event): void {
    const value = (event as SearchEvent).detail.value ?? '';
    this.controller.search.set(value);
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => void this.controller.load(true), 350);
  }

  protected isSessionError(): boolean {
    return this.controller.error()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
