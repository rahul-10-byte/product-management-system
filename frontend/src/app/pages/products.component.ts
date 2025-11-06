import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductsService, Product } from '../services/products.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { CategoriesService, Category } from '../services/categories.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, MatTableModule, MatPaginatorModule, MatDialogModule, MatIconModule, MatSnackBarModule, MatCardModule],
  template: `
    <h2>Products</h2>
    
    <!-- Search and Filter Section -->
    <mat-card style="margin-bottom:16px;">
      <mat-card-content>
        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
          <mat-form-field appearance="outline" style="flex:1; min-width:200px;">
            <mat-label>Search products</mat-label>
            <input matInput [(ngModel)]="search" name="search" placeholder="Search by product name" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="flex:1; min-width:200px;">
            <mat-label>Filter by category</mat-label>
            <input matInput [(ngModel)]="category" name="category" placeholder="Filter by category name" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="width:150px;">
            <mat-label>Sort by Price</mat-label>
            <select matNativeControl [(ngModel)]="order" name="order">
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
            </select>
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="load()">Apply Filters</button>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Products Table -->
    <table mat-table [dataSource]="products" class="mat-elevation-z1" style="width:100%">
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef>Name</th>
        <td mat-cell *matCellDef="let p">{{ p.name }}</td>
      </ng-container>
      <ng-container matColumnDef="image">
        <th mat-header-cell *matHeaderCellDef>Image</th>
        <td mat-cell *matCellDef="let p">
          <img *ngIf="p.image && !hasImageError(p)" [src]="p.image" [alt]="p.name" 
               style="width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #e0e0e0; cursor:pointer;" 
               (error)="setImageError(p)" (click)="openImage(p.image)" />
          <div *ngIf="!p.image || hasImageError(p)" style="width:60px; height:60px; display:flex; align-items:center; justify-content:center; background:#f5f5f5; border-radius:4px; border:1px solid #e0e0e0; color:#999; font-size:11px; text-align:center;">
            No image
          </div>
        </td>
      </ng-container>
      <ng-container matColumnDef="price">
        <th mat-header-cell *matHeaderCellDef>Price</th>
        <td mat-cell *matCellDef="let p">{{ '$' + p.price }}</td>
      </ng-container>
      <ng-container matColumnDef="category">
        <th mat-header-cell *matHeaderCellDef>Category</th>
        <td mat-cell *matCellDef="let p">{{ p.Category?.name || '-' }}</td>
      </ng-container>
      <ng-container matColumnDef="created">
        <th mat-header-cell *matHeaderCellDef>Created</th>
        <td mat-cell *matCellDef="let p">{{ p.createdAt | date:'short' }}</td>
      </ng-container>
      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef>Actions</th>
        <td mat-cell *matCellDef="let p" style="white-space:nowrap;">
          <button mat-button color="primary" (click)="openEditDialog(p)" style="min-width:auto; padding:4px 8px; font-size:12px;">Edit</button>
          <button mat-button color="warn" (click)="confirmDelete(p)" style="min-width:auto; padding:4px 8px; font-size:12px;">Delete</button>
        </td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="['name','image','price','category','created','actions']"></tr>
      <tr mat-row *matRowDef="let row; columns: ['name','image','price','category','created','actions'];"></tr>
    </table>
    
    <!-- Pagination -->
    <div style="margin-top:16px; display:flex; justify-content:center; align-items:center; gap:12px;">
      <button mat-button [disabled]="page<=1" (click)="page=page-1; load()">Previous</button>
      <span style="font-weight:500;">Page {{page}} of {{meta.totalPages || 1}} (Total: {{meta.total || 0}} products)</span>
      <button mat-button [disabled]="page>=meta.totalPages" (click)="page=page+1; load()">Next</button>
    </div>

    <!-- Floating Add Product Button -->
    <button mat-raised-button color="primary" (click)="openAddDialog()" 
            style="position:fixed; bottom:24px; right:24px; z-index:1000; padding:12px 20px; font-size:14px; font-weight:500; box-shadow:0 4px 8px rgba(0,0,0,0.2); display:flex; align-items:center; gap:6px;">
      <mat-icon style="font-size:20px; width:20px; height:20px; line-height:20px; font-family:'Material Icons';">add</mat-icon>
      Add Product
    </button>
  `
})
export class ProductsComponent {
  products: Product[] = [];
  categories: Category[] = [];
  meta: any = {};
  page = 1; limit = 10; order: 'asc'|'desc' = 'asc'; search = ''; category = '';
  imageErrors = new Set<number>();
  
  constructor(private api: ProductsService, private cats: CategoriesService, private dialog: MatDialog, private sb: MatSnackBar) {
    this.cats.list().subscribe(r => this.categories = r.data);
    this.load();
  }
  
  hasImageError(product: Product): boolean {
    return this.imageErrors.has(product.id);
  }
  
  setImageError(product: Product) {
    this.imageErrors.add(product.id);
  }
  
  openImage(imageUrl: string) {
    window.open(imageUrl, '_blank');
  }
  load() {
    this.imageErrors.clear(); // Clear image errors when loading new data
    this.api.list({ page: this.page, limit: this.limit, order: this.order, search: this.search, category: this.category })
      .subscribe(r => { this.products = r.data; this.meta = r.meta; });
  }
  openAddDialog() {
    const dialogRef = this.dialog.open(ProductAddDialog, { 
      width: '500px', 
      data: { 
        name: '',
        image: '',
        price: 0,
        categoryId: null,
        categories: this.categories
      } 
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result && result.name && result.categoryId) {
        this.api.create({ 
          name: result.name, 
          image: result.image || '', 
          price: Number(result.price || 0), 
          categoryId: Number(result.categoryId) 
        }).subscribe(() => {
          this.load();
          this.sb.open('Product created successfully', 'OK', { duration: 2000 });
        });
      }
    });
  }
  openEditDialog(product: Product) {
    const dialogRef = this.dialog.open(ProductEditDialog, { 
      width: '500px', 
      data: { 
        name: product.name, 
        image: product.image || '', 
        price: product.price, 
        categoryId: product.categoryId,
        categories: this.categories
      } 
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.update(product.id, { 
          name: result.name, 
          image: result.image, 
          price: Number(result.price), 
          categoryId: Number(result.categoryId) 
        }).subscribe(() => {
          this.load();
          this.sb.open('Product updated', 'OK', { duration: 2000 });
        });
      }
    });
  }
  confirmDelete(p: Product) {
    if (confirm(`Are you sure you want to delete "${p.name}"?`)) {
      this.api.remove(p.id).subscribe(() => {
        this.load();
        this.sb.open('Product deleted', 'OK', { duration: 2000 });
      });
    }
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Edit Product</h2>
    <mat-dialog-content style="padding-top:8px; padding-bottom:8px;">
      <mat-form-field appearance="outline" style="width:100%; margin-top:8px;">
        <mat-label>Product Name</mat-label>
        <input matInput [(ngModel)]="data.name" name="name" required />
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Image URL</mat-label>
        <input matInput [(ngModel)]="data.image" name="image" />
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Price</mat-label>
        <input matInput type="number" [(ngModel)]="data.price" name="price" required />
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Category</mat-label>
        <select matNativeControl [(ngModel)]="data.categoryId" name="categoryId" required>
          <option *ngFor="let c of data.categories" [ngValue]="c.id">{{ c.name }}</option>
        </select>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="data" [disabled]="!data.name?.trim() || !data.categoryId">Update</button>
    </mat-dialog-actions>
  `
})
export class ProductEditDialog {
  constructor(
    public dialogRef: MatDialogRef<ProductEditDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { name: string; image: string; price: number; categoryId: number; categories: Category[] }
  ) {}
  onCancel() { this.dialogRef.close(); }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Add New Product</h2>
    <mat-dialog-content style="padding-top:8px; padding-bottom:8px;">
      <mat-form-field appearance="outline" style="width:100%; margin-top:8px;">
        <mat-label>Product Name *</mat-label>
        <input matInput [(ngModel)]="data.name" name="name" required />
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Image URL</mat-label>
        <input matInput [(ngModel)]="data.image" name="image" placeholder="https://example.com/image.jpg" />
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Price *</mat-label>
        <input matInput type="number" [(ngModel)]="data.price" name="price" required min="0" step="0.01" />
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Category *</mat-label>
        <select matNativeControl [(ngModel)]="data.categoryId" name="categoryId" required>
          <option [ngValue]="null">Select Category</option>
          <option *ngFor="let c of data.categories" [ngValue]="c.id">{{ c.name }}</option>
        </select>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="data" [disabled]="!data.name?.trim() || !data.categoryId">Add Product</button>
    </mat-dialog-actions>
  `
})
export class ProductAddDialog {
  constructor(
    public dialogRef: MatDialogRef<ProductAddDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { name: string; image: string; price: number; categoryId: number | null; categories: Category[] }
  ) {}
  onCancel() { this.dialogRef.close(); }
}



