import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: false,
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css'
})
export class PaginationComponent implements OnChanges {

  @Input() currentPage: number = 1;
  @Input() totalPages: number = 0;

  @Input() totalItems: number = 0;
  @Input() pageSize: number = 10;

  @Input() loading: boolean = false;

  @Output() pageChange = new EventEmitter<number>();

 ngOnChanges(): void {
  // always recompute totalPages
  this.totalPages = Math.ceil(this.totalItems / Math.max(1, this.pageSize));

  this.totalPages = Math.max(0, this.totalPages);

  // reset page if out of range
  if (this.totalPages === 0) {
    this.currentPage = 1;
  } else if (this.currentPage > this.totalPages) {
    this.currentPage = 1;
    this.pageChange.emit(1);
  }
}

  changePage(page: number) {
    if (this.loading) return;

    if (page < 1 || page > this.totalPages) return;

    if (page === this.currentPage) return;

    this.pageChange.emit(page);
  }

pages(): number[] {
  const total = this.totalPages;

  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = [];

  if (this.currentPage > 2) {
    pages.push(1);
  }

  if (this.currentPage > 3) {
    pages.push(-1);
  }

  for (
    let i = Math.max(1, this.currentPage - 1);
    i <= Math.min(total, this.currentPage + 1);
    i++
  ) {
    pages.push(i);
  }

  if (this.currentPage < total - 2) {
    pages.push(-1);
  }

  if (this.currentPage < total - 1) {
    pages.push(total);
  }

  return pages;
}
}