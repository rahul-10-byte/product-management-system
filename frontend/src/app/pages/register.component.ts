import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSnackBarModule, MatCardModule, RouterLink],
  template: `
    <div style="max-width:400px; margin:0 auto; padding-top:48px;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Register</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form (ngSubmit)="register()">
            <mat-form-field appearance="outline" style="width:100%;">
              <mat-label>Email</mat-label>
              <input matInput name="email" [(ngModel)]="email" type="email" required />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%;">
              <mat-label>Password</mat-label>
              <input matInput name="password" [(ngModel)]="password" type="password" required />
            </mat-form-field>
            <div *ngIf="error" style="background-color:#fee2e2; color:#991b1b; padding:12px; border-radius:4px; margin-bottom:16px; border-left:4px solid #dc2626;">
              <strong>Error:</strong> {{ error }}
            </div>
            <div *ngIf="success" style="background-color:#d1fae5; color:#065f46; padding:12px; border-radius:4px; margin-bottom:16px; border-left:4px solid #10b981;">
              <strong>Success:</strong> {{ success }}
            </div>
            <button mat-raised-button color="primary" type="submit" style="width:100%; margin-bottom:12px;" [disabled]="loading">
              <span *ngIf="!loading">Register</span>
              <span *ngIf="loading">Registering...</span>
            </button>
          </form>
          <div style="text-align:center; margin-top:16px;">
            <a mat-button routerLink="/login">Already have an account? Login</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class RegisterComponent {
  email = '';
  password = '';
  error = '';
  success = '';
  loading = false;
  constructor(private auth: AuthService, private router: Router, private sb: MatSnackBar) {}
  register() {
    this.error = '';
    this.success = '';
    this.loading = true;
    this.auth.register(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Registration successful! Redirecting to login...';
        this.sb.open('Registration successful', 'OK', { duration: 2000 });
        setTimeout(() => this.router.navigateByUrl('/login'), 2000);
      },
      error: (err) => { 
        this.loading = false;
        const errorMsg = err?.error?.error || err?.message || 'Registration failed. Please try again.';
        this.error = errorMsg;
        this.sb.open(errorMsg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
      }
    });
  }
}

