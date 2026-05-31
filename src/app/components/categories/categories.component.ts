import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export interface Category {
  iconPath: string; // raw SVG path(s) rendered via [innerHTML]
  name: string;
  description: string;
  freelancerCount: number;
  tag: 'tech' | 'design' | 'writing' | 'marketing' | 'business';
  accentColor: string;
  textColor: string;
}

export interface FilterChip {
  label: string;
  value: string;
}

@Component({
  selector: 'app-categories',
  standalone: false,
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css'],
})
export class CategoriesComponent {
  searchQuery = '';
  activeFilter = 'all';

  filters: FilterChip[] = [
    { label: 'All', value: 'all' },
    { label: 'Technology', value: 'tech' },
    { label: 'Design', value: 'design' },
    { label: 'Writing', value: 'writing' },
    { label: 'Marketing', value: 'marketing' },
    { label: 'Business', value: 'business' },
  ];

  allCategories: Category[] = [
    {
      iconPath: `<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>`,
      name: 'Web Development',
      description: 'React, Angular, Node.js & more',
      freelancerCount: 2340,
      tag: 'tech',
      accentColor: '#EEEDFE',
      textColor: '#534AB7',
    },
    {
      iconPath: `<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>`,
      name: 'Mobile Apps',
      description: 'iOS, Android, Flutter',
      freelancerCount: 980,
      tag: 'tech',
      accentColor: '#E6F1FB',
      textColor: '#185FA5',
    },
    {
      iconPath: `<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="m6.08 9.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"/><path d="m6.08 14.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"/>`,
      name: 'UI/UX Design',
      description: 'Figma, Prototyping, Research',
      freelancerCount: 1120,
      tag: 'design',
      accentColor: '#FAEEDA',
      textColor: '#854F0B',
    },
    {
      iconPath: `<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>`,
      name: 'Graphic Design',
      description: 'Branding, Illustrations, Print',
      freelancerCount: 870,
      tag: 'design',
      accentColor: '#FBEAF0',
      textColor: '#993556',
    },
    {
      iconPath: `<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>`,
      name: 'Content Writing',
      description: 'Blogs, Articles, Copywriting',
      freelancerCount: 1450,
      tag: 'writing',
      accentColor: '#EAF3DE',
      textColor: '#3B6D11',
    },
    {
      iconPath: `<path d="m3 11 19-9-9 19-2-8-8-2z"/>`,
      name: 'Digital Marketing',
      description: 'SEO, SEM, Social Media',
      freelancerCount: 760,
      tag: 'marketing',
      accentColor: '#FAECE7',
      textColor: '#993C1D',
    },
    {
      iconPath: `<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>`,
      name: 'Cybersecurity',
      description: 'Pen Testing, Audits, SIEM',
      freelancerCount: 320,
      tag: 'tech',
      accentColor: '#EEEDFE',
      textColor: '#534AB7',
    },
    {
      iconPath: `<line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/>`,
      name: 'Data Science',
      description: 'ML, Analytics, Visualization',
      freelancerCount: 540,
      tag: 'tech',
      accentColor: '#E6F1FB',
      textColor: '#185FA5',
    },
    {
      iconPath: `<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18M17 7.5h4M17 16.5h4"/>`,
      name: 'Video Editing',
      description: 'Motion, VFX, Color Grading',
      freelancerCount: 430,
      tag: 'design',
      accentColor: '#FAEEDA',
      textColor: '#854F0B',
    },
    {
      iconPath: `<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>`,
      name: 'Finance & Accounting',
      description: 'Bookkeeping, Tax, Forecasts',
      freelancerCount: 390,
      tag: 'business',
      accentColor: '#EAF3DE',
      textColor: '#3B6D11',
    },
    {
      iconPath: `<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>`,
      name: 'Translation',
      description: '70+ languages, Localization',
      freelancerCount: 680,
      tag: 'writing',
      accentColor: '#E1F5EE',
      textColor: '#0F6E56',
    },
    {
      iconPath: `<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>`,
      name: 'Consulting',
      description: 'Strategy, Management, Growth',
      freelancerCount: 290,
      tag: 'business',
      accentColor: '#FCEBEB',
      textColor: '#A32D2D',
    },
  ];
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }
  get filteredCategories(): Category[] {
    const q = this.searchQuery.toLowerCase().trim();
    return this.allCategories.filter((c) => {
      const matchesFilter =
        this.activeFilter === 'all' || c.tag === this.activeFilter;
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }

  get totalFreelancers(): number {
    return this.allCategories.reduce((sum, c) => sum + c.freelancerCount, 0);
  }

  get totalJobs(): number {
    return 3800;
  }

  get totalCategories(): number {
    return this.allCategories.length;
  }

  constructor(
    private router: Router,
    private sanitizer: DomSanitizer
  ) {}

  getSafeIconSvg(iconPath: string, color: string): SafeHtml {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${iconPath}</svg>`;
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }

  setFilter(value: string): void {
    this.activeFilter = value;
  }

  navigateToFreelancers(category: Category): void {
    this.router.navigate(['/find-freelancers'], {
      queryParams: { category: category.name },
    });
  }

  formatCount(count: number): string {
    return count >= 1000
      ? `${(count / 1000).toFixed(1)}k`
      : count.toString();
  }
}