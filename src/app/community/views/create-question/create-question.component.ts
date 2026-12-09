import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonSpinner,
  IonTextarea,
  IonTitle,
  ToastController,
  IonToolbar,
} from '@ionic/angular';
import { ForumController } from '../../controllers/forum.controller';
import { nonWhitespace } from '../../models/community.validators';
import { CommunityStateComponent } from '../components/community-state/community-state.component';

@Component({
  selector: 'app-create-question',
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    CommunityStateComponent,
  ],
  templateUrl: './create-question.component.html',
  styleUrl: '../community-page.scss',
})
export class CreateQuestionComponent implements OnInit {
  protected readonly controller = inject(ForumController);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly toastController = inject(ToastController);

  protected readonly form = this.formBuilder.nonNullable.group({
    titulo: ['', [nonWhitespace]],
    contenido: ['', [nonWhitespace]],
  });

  ngOnInit(): void {
    this.controller.publishError.set(null);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid || this.controller.publishing()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const success = await this.controller.create({
      titulo: value.titulo.trim(),
      contenido: value.contenido.trim(),
    });

    if (success) {
      const toast = await this.toastController.create({
        message: 'Pregunta publicada correctamente.',
        duration: 2200,
        position: 'bottom',
      });
      await toast.present();
      await this.router.navigate(['/community/forum']);
    }
  }

  protected isSessionError(): boolean {
    return this.controller.publishError()?.toLocaleLowerCase().includes('sesión') ?? false;
  }
}
