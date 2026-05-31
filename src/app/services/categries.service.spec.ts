import { TestBed } from '@angular/core/testing';

import { CategoriesService } from './categries.service';

// Jasmine globals for TS (Angular unit tests use Jasmine by default)
declare const describe: any;
declare const beforeEach: any;
declare const it: any;
declare const expect: any;

describe('CategoriesService', () => {
  let service: CategoriesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CategoriesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
