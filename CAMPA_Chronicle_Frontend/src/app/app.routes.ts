import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards';

const p = () => import('./pages/repository.component');
const nl = () => import('./pages/newsletters.component');
const news = () => import('./pages/news.component');
const notif = () => import('./pages/notifications.component');
const usersGuard = roleGuard('NATIONAL_ADMIN', 'STATE_REVIEWER');
const editorGuard = roleGuard('EDITORIAL', 'CEO', 'NATIONAL_ADMIN');

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home.component').then((m) => m.HomeComponent), title: 'National CAMPA · CAMPA Chronicle' },
  { path: 'login', loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent), title: 'Sign in · CAMPA Chronicle' },
  { path: 'news', loadComponent: () => news().then((m) => m.NewsListComponent), title: 'CAMPA Chronicle' },
  { path: 'news/:slug', loadComponent: () => news().then((m) => m.NewsReaderComponent) },
  { path: 'print/newsletter/:id', loadComponent: () => import('./pages/newsletter-print.component').then((m) => m.NewsletterPrintComponent), title: 'CAMPA Chronicle · Print' },
  {
    path: '',
    loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard.component').then((m) => m.DashboardComponent), title: 'Dashboard · CAMPA Chronicle' },
      { path: 'users', canActivate: [usersGuard], loadComponent: () => import('./pages/users.component').then((m) => m.UsersComponent), title: 'Users' },
      { path: 'repository', loadComponent: () => p().then((m) => m.RepositoryComponent), title: 'Harit GyaanKosh' },
      { path: 'repository/new', loadComponent: () => p().then((m) => m.ContentEditComponent), title: 'New submission' },
      { path: 'repository/:id', loadComponent: () => p().then((m) => m.ContentViewComponent), title: 'Repository item' },
      { path: 'repository/:id/edit', loadComponent: () => p().then((m) => m.ContentEditComponent), title: 'Edit submission' },
      { path: 'newsletters', canActivate: [editorGuard], loadComponent: () => nl().then((m) => m.NewslettersComponent), title: 'Newsletter studio' },
      { path: 'newsletters/compose', canActivate: [editorGuard], loadComponent: () => import('./pages/newsletter-compose.component').then((m) => m.NewsletterComposeComponent), title: 'Compose from Harit GyaanKosh' },
      { path: 'newsletters/:id', canActivate: [editorGuard], loadComponent: () => nl().then((m) => m.NewsletterEditorComponent), title: 'Newsletter editor' },
      { path: 'notifications', loadComponent: () => notif().then((m) => m.NotificationsComponent), title: 'Notifications' },
      { path: 'profile', loadComponent: () => notif().then((m) => m.ProfileComponent), title: 'Profile' },
      { path: 'portal-content', canActivate: [roleGuard('NATIONAL_ADMIN', 'IT_MEDIA_CELL', 'CEO', 'EDITORIAL')], loadComponent: () => import('./pages/portal-content.component').then((m) => m.PortalContentComponent), title: 'Homepage content' },
      { path: 'agencies', canActivate: [roleGuard('NATIONAL_ADMIN', 'CEO', 'EDITORIAL', 'IT_MEDIA_CELL')], loadComponent: () => import('./pages/agencies.component').then((m) => m.AgenciesComponent), title: 'Implementing Agencies & Schemes' },
      { path: 'audit', loadComponent: () => import('./pages/audit.component').then((m) => m.AuditComponent), title: 'Audit Trail' },
      { path: 'manual', loadComponent: () => import('./pages/manual.component').then((m) => m.ManualComponent), title: 'Newsletter Manual · CAMPA Chronicle' },
    ],
  },
  { path: '**', redirectTo: '' },
];