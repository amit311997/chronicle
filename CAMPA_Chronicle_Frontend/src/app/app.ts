import { Component, OnInit, inject } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { HeadlineBannerComponent } from './shared/headline-banner.component';
import { ToastsComponent } from './shared/toasts.component';
import { ChatWidgetComponent } from './shared/chat-widget.component';
import { LoaderComponent } from './shared/loader.component';
import { DialogComponent } from './shared/dialog.component';
import { LoaderService } from './core/loader.service';
import { PushService } from './core/push.service';
import { AuthService } from './core/auth.service';
import { ThemeService } from './core/theme.service';
import { I18nService } from './core/i18n.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeadlineBannerComponent, ToastsComponent, ChatWidgetComponent, LoaderComponent, DialogComponent],
  template: `
    @if (!printMode) { <app-headline-banner /> }
    <router-outlet />
    @if (!printMode) { <app-toasts /> <app-chat-widget /> <app-loader /> <app-dialog /> }
  `,
})
export class App implements OnInit {
  private push = inject(PushService);
  private auth = inject(AuthService);
  private loader = inject(LoaderService);
  private router = inject(Router);
  // Applied at start-up: saved bright/dark mode and UI language.
  private theme = inject(ThemeService);
  private i18n = inject(I18nService);
  /** Headless PDF print view: no banner, chat, toasts or push. */
  readonly printMode = typeof location !== 'undefined' && location.pathname.startsWith('/print/');

  ngOnInit() {
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationStart) this.loader.setNavigating(true);
      else if (e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError) this.loader.setNavigating(false);
    });
    if (this.printMode) return;
    this.push.init();
    if (this.auth.loggedIn()) {
      this.auth.refreshMe();
      this.push.resync();
    }
  }
}
