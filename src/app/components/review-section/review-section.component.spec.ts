import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewsSectionComponent } from './review-section.component';

// Jasmine globals for TS (Angular unit tests use Jasmine by default)
declare const describe: any;
declare const beforeEach: any;
declare const it: any;
declare const expect: any;

describe('ReviewsSectionComponent', () => {
  let component: ReviewsSectionComponent;
  let fixture: ComponentFixture<ReviewsSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReviewsSectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewsSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
