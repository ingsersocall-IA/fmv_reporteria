import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReporteView } from './reporte-view';

describe('ReporteView', () => {
  let component: ReporteView;
  let fixture: ComponentFixture<ReporteView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReporteView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReporteView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
