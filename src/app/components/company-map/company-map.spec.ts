import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyMap } from './company-map';

describe('CompanyMap', () => {
  let component: CompanyMap;
  let fixture: ComponentFixture<CompanyMap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyMap]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyMap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
