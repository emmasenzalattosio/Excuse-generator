import { TestBed } from '@angular/core/testing';
import { Sxcuse } from './sxcuse';

describe('Sxcuse', () => {
  let service: Sxcuse;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Sxcuse);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
