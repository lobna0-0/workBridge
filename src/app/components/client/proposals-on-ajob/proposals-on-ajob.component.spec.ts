import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProposalsOnAJobComponent } from './proposals-on-ajob.component';

describe('ProposalsOnAJobComponent', () => {
  let component: ProposalsOnAJobComponent;
  let fixture: ComponentFixture<ProposalsOnAJobComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProposalsOnAJobComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProposalsOnAJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
