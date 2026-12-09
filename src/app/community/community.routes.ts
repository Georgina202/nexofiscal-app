import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        title: 'Comunidad',
        data: { section: 'news' },
        loadComponent: () => import('./views/community-home/community-home.component')
          .then(m => m.CommunityHomeComponent),
      },
      {
        path: 'news',
        title: 'Noticias',
        data: { section: 'news' },
        loadComponent: () => import('./views/community-home/community-home.component')
          .then(m => m.CommunityHomeComponent),
      },
      {
        path: 'news/:id',
        title: 'Detalle de noticia',
        loadComponent: () => import('./views/news-detail/news-detail.component')
          .then(m => m.NewsDetailComponent),
      },
      {
        path: 'videos',
        title: 'Videos',
        data: { section: 'videos' },
        loadComponent: () => import('./views/community-home/community-home.component')
          .then(m => m.CommunityHomeComponent),
      },
      {
        path: 'videos/:id',
        title: 'Reproducir video',
        loadComponent: () => import('./views/video-player/video-player.component')
          .then(m => m.VideoPlayerComponent),
      },
      {
        path: 'forum',
        title: 'Foro',
        data: { section: 'forum' },
        loadComponent: () => import('./views/community-home/community-home.component')
          .then(m => m.CommunityHomeComponent),
      },
      {
        path: 'forum/new',
        title: 'Nueva pregunta',
        loadComponent: () => import('./views/create-question/create-question.component')
          .then(m => m.CreateQuestionComponent),
      },
      {
        path: 'forum/:id',
        title: 'Pregunta del foro',
        loadComponent: () => import('./views/question-detail/question-detail.component')
          .then(m => m.QuestionDetailComponent),
      },
    ],
  },
];
