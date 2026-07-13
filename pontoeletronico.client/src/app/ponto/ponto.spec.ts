import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PontoComponent } from './ponto';

describe('PontoComponent', () => {
  let component: PontoComponent;
  let fixture: ComponentFixture<PontoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PontoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PontoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
