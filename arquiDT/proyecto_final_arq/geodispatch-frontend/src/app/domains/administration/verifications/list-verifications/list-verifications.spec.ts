import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListVerifications } from './list-verifications';

describe('ListVerifications', () => {
  let component: ListVerifications;
  let fixture: ComponentFixture<ListVerifications>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListVerifications],
    }).compileComponents();

    fixture = TestBed.createComponent(ListVerifications);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
