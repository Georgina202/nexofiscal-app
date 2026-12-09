import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chatbubbleEllipsesOutline, personOutline } from 'ionicons/icons';
import { ForumController } from '../../controllers/forum.controller';
import { nonWhitespace } from '../../models/community.validators';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

addIcons({ chatbubbleEllipsesOutline, personOutline });

interface RefresherTarget { complete(): Promise<void> }

@Component({
  selector: 'app-question-detail',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToast,
    IonToolbar,
    CommunityStateComponent,
  ],
  templateUrl: './question-detail.component.html',
  styleUrl: '../community-page.scss',
})
export class QuestionDetailComponent implements OnInit {
  protected readonly controller = inject(ForumController);
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(FormBuilder);
  protected readonly answerForm = this.formBuilder.nonNullable.group({ contenido: ['', [nonWhitespace]] });
  protected id = '';
  protected showSuccess = false;

  ngOnInit(): void {
    this.controller.publishError.set(null);
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    if (this.id) void this.controller.loadDetail(this.id);
  }

  protected async refresh(event: Event): Promise<void> {
    await this.controller.loadDetail(this.id);
    await (event.target as unknown as RefresherTarget).complete();
  }

  protected async submitAnswer(): Promise<void> {
    if (this.answerForm.invalid || this.controller.publishing()) {
      this.answerForm.markAllAsTouched();
      return;
    }

    const success = await this.controller.answer(this.id, {
      contenido: this.answerForm.getRawValue().contenido.trim(),
    });
    if (success) {
      this.answerForm.reset();
      this.showSuccess = true;
    }
  }

  protected isSessionError(): boolean {
    return this.controller.detailError()?.toLocaleLowerCase().includes('sesión') ?? false;
  }

  protected isPublishSessionError(): boolean {
    return this.controller.publishError()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
