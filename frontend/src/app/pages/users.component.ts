import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService, User } from '../services/users.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatTableModule, MatSnackBarModule],
  template: `
    <h2>Users</h2>
    <form (ngSubmit)="create()" style="margin-bottom:20px; display:flex; gap:12px; align-items:flex-start; flex-wrap:wrap;">
      <mat-form-field appearance="outline" style="flex:1; min-width:250px;">
        <mat-label>Email</mat-label>
        <input matInput [(ngModel)]="newEmail" name="email" type="email" required />
      </mat-form-field>
      <mat-form-field appearance="outline" style="flex:1; min-width:250px;">
        <mat-label>Password</mat-label>
        <input matInput [(ngModel)]="newPassword" name="password" type="password" required />
      </mat-form-field>
      <button mat-raised-button color="primary" type="submit" [disabled]="loading" style="margin-top:8px;">Create</button>
    </form>
    <div *ngIf="error" style="background-color:#fee2e2; color:#991b1b; padding:12px; border-radius:4px; margin-bottom:16px; border-left:4px solid #dc2626;">
      <strong>Error:</strong> {{ error }}
    </div>
    <table mat-table [dataSource]="users" class="mat-elevation-z1" style="width:100%">
      <ng-container matColumnDef="email">
        <th mat-header-cell *matHeaderCellDef>Email</th>
        <td mat-cell *matCellDef="let u">{{ u.email }}</td>
      </ng-container>
      <ng-container matColumnDef="created">
        <th mat-header-cell *matHeaderCellDef>Created</th>
        <td mat-cell *matCellDef="let u">{{ u.createdAt | date:'short' }}</td>
      </ng-container>
      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef>Actions</th>
        <td mat-cell *matCellDef="let u" style="white-space:nowrap;">
          <button mat-button color="warn" (click)="confirmDelete(u)" style="min-width:auto; padding:4px 8px; font-size:12px;">Delete</button>
        </td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="['email','created','actions']"></tr>
      <tr mat-row *matRowDef="let row; columns: ['email','created','actions'];"></tr>
    </table>
  `
})
export class UsersComponent {
  users: User[] = [];
  newEmail = '';
  newPassword = '';
  error = '';
  loading = false;
  
  constructor(private api: UsersService, private sb: MatSnackBar) { this.load(); }
  
  load() { 
    this.error = '';
    this.api.list().subscribe({
      next: (r) => this.users = r.data,
      error: (err) => {
        const errorMsg = err?.error?.error || 'Failed to load users';
        this.error = errorMsg;
        this.sb.open(errorMsg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
      }
    });
  }
  
  create() { 
    if (!this.newEmail || !this.newPassword) return;
    this.error = '';
    this.loading = true;
    this.api.create(this.newEmail, this.newPassword).subscribe({
      next: () => { 
        this.newEmail = ''; 
        this.newPassword = ''; 
        this.loading = false;
        this.load(); 
        this.sb.open('User created successfully', 'OK', { duration: 2000 });
      },
      error: (err) => {
        this.loading = false;
        const errorMsg = err?.error?.error || err?.message || 'Failed to create user';
        this.error = errorMsg;
        this.sb.open(errorMsg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
      }
    }); 
  }
  
  confirmDelete(u: User) {
    if (confirm(`Are you sure you want to delete "${u.email}"?`)) {
      this.error = '';
      this.api.remove(u.id).subscribe({
        next: () => {
          this.load();
          this.sb.open('User deleted successfully', 'OK', { duration: 2000 });
        },
        error: (err) => {
          const errorMsg = err?.error?.error || err?.message || 'Failed to delete user';
          this.error = errorMsg;
          this.sb.open(errorMsg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
        }
      });
    }
  }
}



