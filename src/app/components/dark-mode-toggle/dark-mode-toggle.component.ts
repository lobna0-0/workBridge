import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-dark-mode-toggle',
  standalone: false,
  template: `
    <button class="dark-toggle" (click)="toggle()" [attr.title]="isDark ? 'Switch to light mode' : 'Switch to dark mode'">
      <span class="toggle-track" [class.dark]="isDark">
        <span class="toggle-thumb">
          <svg *ngIf="!isDark" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <svg *ngIf="isDark" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </span>
      </span>
    </button>
  `,
  styles: [`
    .dark-toggle {
      background: none; border: none; cursor: pointer; padding: 2px;
      display: flex; align-items: center;
    }
    .toggle-track {
      width: 44px; height: 24px; border-radius: 12px;
      background: #e5e7eb; display: flex; align-items: center;
      padding: 2px; transition: background 0.25s; position: relative;
    }
    .toggle-track.dark { background: #33c581; }
    .toggle-thumb {
      width: 20px; height: 20px; border-radius: 50%;
      background: white; display: flex; align-items: center; justify-content: center;
      transition: transform 0.25s; box-shadow: 0 1px 4px rgba(0,0,0,0.15);
      color: #374151;
    }
    .toggle-track.dark .toggle-thumb {
      transform: translateX(20px); color: #33c581;
    }
  `]
})
export class DarkModeToggleComponent implements OnInit {
  isDark = false;

  ngOnInit(): void {
    const saved = localStorage.getItem('wb-theme');
    this.isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    this.apply();
  }

  toggle(): void {
    this.isDark = !this.isDark;
    localStorage.setItem('wb-theme', this.isDark ? 'dark' : 'light');
    this.apply();
  }

  private apply(): void {
    document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
  }
}