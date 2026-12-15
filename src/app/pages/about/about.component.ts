import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ABOUT_STACK, ABOUT_TIMELINE } from '../../core/data/about-profile';
import { SITE } from '../../core/config/site';
import { TranslationService } from '../../core/services/translation.service';
import { IconComponent } from '../../shared/icons/icon.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, NgOptimizedImage, IconComponent],
  templateUrl: './about.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './about.component.css',
})
export class AboutComponent {
  readonly ts = inject(TranslationService);
  readonly site = SITE;

  /** From the CV; keep in sync with it rather than inventing roles. */
  readonly timeline = ABOUT_TIMELINE;
  readonly stack = ABOUT_STACK;
}
