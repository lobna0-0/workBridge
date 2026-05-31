import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Portfolio } from '../../interface/portfolio';

@Component({
  selector: 'app-portfolio-card',
  standalone: false,
  template: `
    <div class="port-card">

      <!-- Image -->
      <div class="port-img-wrap">
        <img *ngIf="item.image_url" [src]="item.image_url" [alt]="item.title" class="port-img" />
        <div *ngIf="!item.image_url" class="port-img-placeholder">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
        </div>
        <!-- Overlay links -->
        <div class="port-overlay">
          <a *ngIf="item.live_demo" [href]="item.live_demo" target="_blank" rel="noopener" class="port-link demo">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            Live Demo
          </a>
          <a *ngIf="item.github_url" [href]="item.github_url" target="_blank" rel="noopener" class="port-link github">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
            </svg>
            GitHub
          </a>
          <a *ngIf="item.file_url" [href]="item.file_url" target="_blank" rel="noopener" class="port-link file">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            File
          </a>
        </div>
      </div>

      <!-- Body -->
      <div class="port-body">
        <h4 class="port-title">{{ item.title }}</h4>
        <p class="port-desc" *ngIf="item.description">
          {{ item.description | slice:0:120 }}{{ (item.description || '').length > 120 ? '...' : '' }}
        </p>

        <!-- Technologies -->
        <div class="port-techs" *ngIf="parsedTechs.length">
          <span *ngFor="let tech of parsedTechs" class="tech-tag">{{ tech }}</span>
        </div>

        <!-- Date -->
        <div class="port-footer">
          <span class="port-date" *ngIf="item.created_at">
            {{ formatDate(item.created_at) }}
          </span>
          <!-- Delete button — only shown if canDelete -->
          <button *ngIf="canDelete" class="port-del" (click)="onDelete.emit(item.id!)" title="Delete">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>
          </button>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .port-card {
      background: white; border: 1px solid #e5e7eb; border-radius: 12px;
      overflow: hidden; transition: all 0.2s;
      display: flex; flex-direction: column;
    }
    .port-card:hover { box-shadow: 0 6px 24px rgba(0,0,0,0.08); transform: translateY(-2px); }

    .port-img-wrap { position: relative; height: 160px; overflow: hidden; background: #f9fafb; }
    .port-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
    .port-card:hover .port-img { transform: scale(1.04); }
    .port-img-placeholder {
      width: 100%; height: 100%; display: flex;
      align-items: center; justify-content: center; background: #f3f4f6;
    }

    .port-overlay {
      position: absolute; inset: 0; background: rgba(0,0,0,0.55);
      display: flex; align-items: center; justify-content: center; gap: 8px;
      opacity: 0; transition: opacity 0.2s;
    }
    .port-card:hover .port-overlay { opacity: 1; }

    .port-link {
      display: flex; align-items: center; gap: 5px;
      padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 600;
      text-decoration: none; transition: all 0.15s;
    }
    .port-link.demo   { background: #33c581; color: white; }
    .port-link.github { background: #1f2937; color: white; }
    .port-link.file   { background: #1d4ed8; color: white; }
    .port-link:hover  { opacity: 0.88; transform: scale(1.04); }

    .port-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
    .port-title { font-size: 14px; font-weight: 700; color: #111827; margin: 0; }
    .port-desc  { font-size: 12px; color: #6b7280; line-height: 1.5; margin: 0; }

    .port-techs { display: flex; flex-wrap: wrap; gap: 5px; }
    .tech-tag {
      padding: 3px 9px; background: #f0fdf6; color: #33c581;
      border: 1px solid #d1fae5; border-radius: 20px; font-size: 11px; font-weight: 600;
    }

    .port-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 6px; }
    .port-date { font-size: 11px; color: #9ca3af; }
    .port-del {
      background: none; border: none; color: #9ca3af; cursor: pointer;
      padding: 4px; border-radius: 5px; display: flex; align-items: center; transition: all 0.2s;
    }
    .port-del:hover { color: #ef4444; background: #fef2f2; }
  `]
})
export class PortfolioCardComponent {
  @Input() item!: Portfolio;
  @Input() canDelete = false;
  @Input() skillsList: { id: number, name: string }[] = [];
  @Output() onDelete = new EventEmitter<number>();


  get parsedTechs(): string[] {
  let ids: number[] = [];

  try {
    if (Array.isArray(this.item.technologies)) {
      ids = this.item.technologies;
    } else if (typeof this.item.technologies === 'string') {
      ids = JSON.parse(this.item.technologies);
    }
  } catch {
    ids = [];
  }

  return ids
    .map(id => this.skillsList.find(s => s.id === id)?.name)
    .filter(Boolean) as string[];
}

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
}