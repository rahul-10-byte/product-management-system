import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CategoriesService, Category } from '../services/categories.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatTableModule, MatDialogModule, MatIconModule, MatSnackBarModule],
  template: `
    <h2>Categories</h2>
    <form (ngSubmit)="add()" style="margin-bottom:20px; display:flex; gap:12px; align-items:flex-start; flex-wrap:wrap;">
      <mat-form-field appearance="outline" style="flex:1; min-width:250px;">
        <mat-label>New category</mat-label>
        <input matInput [(ngModel)]="name" name="name" required />
      </mat-form-field>
      <button mat-raised-button color="primary" type="submit" style="margin-top:8px;">Add</button>
    </form>
    <table mat-table [dataSource]="categories" class="mat-elevation-z1" style="width:100%">
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef>Name</th>
        <td mat-cell *matCellDef="let c">{{ c.name }}</td>
      </ng-container>
      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef>Actions</th>
        <td mat-cell *matCellDef="let c" style="white-space:nowrap;">
          <button mat-button color="primary" (click)="openEditDialog(c)" style="min-width:auto; padding:4px 8px; font-size:12px;">Edit</button>
          <button mat-button color="warn" (click)="confirmDelete(c)" style="min-width:auto; padding:4px 8px; font-size:12px;">Delete</button>
        </td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="['name','actions']"></tr>
      <tr mat-row *matRowDef="let row; columns: ['name','actions'];"></tr>
    </table>
  `
})
export class CategoriesComponent {
  categories: Category[] = [];
  name = '';
  constructor(private api: CategoriesService, private dialog: MatDialog, private sb: MatSnackBar) { this.load(); }
  load() { this.api.list().subscribe(r => this.categories = r.data); }
  add() { if (!this.name) return; this.api.create(this.name).subscribe(() => { this.name = ''; this.load(); this.sb.open('Category added', 'OK', { duration: 2000 }); }); }
  openEditDialog(category: Category) {
    const dialogRef = this.dialog.open(CategoryEditDialog, { width: '400px', data: { name: category.name } });
    dialogRef.afterClosed().subscribe(result => {
      if (result && result.trim()) {
        this.api.update(category.id, result.trim()).subscribe(() => {
          this.load();
          this.sb.open('Category updated', 'OK', { duration: 2000 });
        });
      }
    });
  }
  confirmDelete(c: Category) {
    if (confirm(`Are you sure you want to delete "${c.name}"?`)) {
      this.api.remove(c.id).subscribe({
        next: () => {
          this.load();
          this.sb.open('Category deleted', 'OK', { duration: 2000 });
        },
        error: (err) => {
          const errorMsg = err?.error?.error || 'Cannot delete category';
          this.sb.open(errorMsg, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        }
      });
    }
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Edit Category</h2>
    <mat-dialog-content style="padding-top:8px; padding-bottom:8px;">
      <mat-form-field appearance="outline" style="width:100%; margin-top:8px;">
        <mat-label>Category Name</mat-label>
        <input matInput [(ngModel)]="data.name" name="name" required />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="data.name" [disabled]="!data.name?.trim()">Update</button>
    </mat-dialog-actions>
  `
})
export class CategoryEditDialog {
  constructor(
    public dialogRef: MatDialogRef<CategoryEditDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { name: string }
  ) {}
  onCancel() { this.dialogRef.close(); }
}



