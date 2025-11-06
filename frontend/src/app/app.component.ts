import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterOutlet, Router, RouterLinkActive, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from './services/auth.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, MatToolbarModule, MatButtonModule, MatTabsModule, MatSnackBarModule],
  template: `
    <div *ngIf="!isAuthenticated">
      <router-outlet></router-outlet>
    </div>
    <div *ngIf="isAuthenticated">
      <mat-toolbar color="primary">
        <span style="margin-right:24px; font-weight:bold;">Product Management System</span>
        <span class="spacer"></span>
        <span style="margin-right:16px;">Welcome, {{ userEmail }}!</span>
        <button mat-button (click)="logout()">Logout</button>
      </mat-toolbar>
      <nav mat-tab-nav-bar>
        <a mat-tab-link routerLink="/" routerLinkActive="active">Home</a>
        <a mat-tab-link routerLink="/categories" routerLinkActive="active">Categories</a>
        <a mat-tab-link routerLink="/products" routerLinkActive="active">Products</a>
        <a mat-tab-link routerLink="/bulk" routerLinkActive="active">Bulk Upload</a>
        <a mat-tab-link routerLink="/reports" routerLinkActive="active">Reports</a>
        <a mat-tab-link routerLink="/users" routerLinkActive="active">Users</a>
      </nav>
      <div class="container">
        <router-outlet></router-outlet>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit, OnDestroy {
  isAuthenticated = false;
  userEmail = '';
  private routerSub?: Subscription;

  constructor(private auth: AuthService, private router: Router, private sb: MatSnackBar) {}

  ngOnInit() {
    this.checkAuth();
    // Check auth state on every navigation
    this.routerSub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.checkAuth();
      });
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
  }

  checkAuth() {
    this.isAuthenticated = this.auth.isAuthenticated();
    if (this.isAuthenticated) {
      this.userEmail = this.auth.getUserEmail();
    }
  }

  logout() {
    this.auth.clearToken();
    this.isAuthenticated = false;
    this.userEmail = '';
    this.sb.open('Logged out successfully', 'OK', { duration: 1500 });
    this.router.navigateByUrl('/login');
  }
}


