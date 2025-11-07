import { Injectable, inject } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map, shareReplay } from 'rxjs';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class ResponsiveService {
  private breakpointObserver = inject(BreakpointObserver);

  isMobile$ = this.breakpointObserver.observe([Breakpoints.Handset])
    .pipe(map(result => result.matches));

  deviceType$ = this.breakpointObserver.observe([
    Breakpoints.Handset,
    Breakpoints.Tablet,
    Breakpoints.Web
  ]).pipe(
    map(state => {
      if (state.breakpoints[Breakpoints.Handset]) return 'mobile';
      if (state.breakpoints[Breakpoints.Tablet]) return 'tablet';
      return 'desktop';
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );
}
