import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductsService } from '../services/products.service';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatProgressBarModule, MatCardModule, MatSnackBarModule, MatIconModule],
  template: `
    <h2>Bulk Upload Products</h2>
    
    <mat-card style="margin-bottom:16px;">
      <mat-card-content>
        <h3 style="margin-top:0;">Instructions</h3>
        <ul style="margin:8px 0; padding-left:20px;">
          <li>Upload a CSV or XLSX file with product data</li>
          <li>Required columns: <strong>name</strong>, <strong>price</strong>, <strong>category</strong> (or categoryName)</li>
          <li>Optional column: <strong>image</strong> (image URL)</li>
          <li>Categories will be created automatically if they don't exist</li>
        </ul>
        <div style="margin-top:12px;">
          <button mat-button color="primary" (click)="downloadTemplate()">
            <mat-icon style="font-size:18px; width:18px; height:18px; margin-right:4px;">download</mat-icon>
            Download CSV Template
          </button>
        </div>
      </mat-card-content>
    </mat-card>

    <mat-card>
      <mat-card-content>
        <div style="margin-bottom:16px;">
          <input type="file" #fileInput accept=".csv,.xlsx" (change)="onFile($event)" style="display:none;" />
          <button mat-raised-button color="primary" (click)="fileInput.click()" style="margin-right:12px;">
            <mat-icon style="font-size:18px; width:18px; height:18px; margin-right:4px;">upload</mat-icon>
            Select File
          </button>
          <button mat-raised-button color="primary" (click)="upload()" [disabled]="!file || uploading">
            <mat-icon style="font-size:18px; width:18px; height:18px; margin-right:4px;">cloud_upload</mat-icon>
            {{ uploading ? 'Uploading...' : 'Upload' }}
          </button>
          <span *ngIf="file" style="margin-left:12px; color:#666;">Selected: {{ file.name }}</span>
        </div>

        <div *ngIf="error" style="background-color:#fee2e2; color:#991b1b; padding:12px; border-radius:4px; margin-bottom:16px; border-left:4px solid #dc2626;">
          <strong>Error:</strong> {{ error }}
        </div>

        <div *ngIf="jobId" style="margin-top:16px;">
          <h4>Upload Status</h4>
          <p><strong>Job ID:</strong> {{ jobId }}</p>
          <p><strong>Status:</strong> 
            <span [style.color]="status === 'completed' ? '#059669' : status === 'failed' ? '#dc2626' : '#0369a1'">
              {{ status }}
            </span>
          </p>
          <p *ngIf="status === 'completed' && result" style="color:#059669; font-weight:500;">
            <strong>Success!</strong> {{ result.inserted || 'Products' }} products processed
          </p>
          <p *ngIf="status === 'failed'" style="color:#dc2626;">
            <strong>Failed:</strong> {{ error }}
          </p>
          <mat-progress-bar *ngIf="status!=='failed' && status!=='completed'" mode="determinate" [value]="progress" style="margin-top:8px;"></mat-progress-bar>
          <p style="margin-top:8px;"><strong>Progress:</strong> {{ progress }}%</p>
        </div>
      </mat-card-content>
    </mat-card>
  `
})
export class BulkUploadComponent {
  file?: File; jobId = ''; status = ''; progress = 0; uploading = false; error = ''; result: any = null;
  interval?: any;
  constructor(private api: ProductsService, private sb: MatSnackBar) {}
  
  onFile(e: any) { 
    this.file = e.target.files?.[0];
    this.error = '';
    this.jobId = '';
    this.status = '';
    this.progress = 0;
    this.result = null;
  }
  
  upload() {
    if (!this.file) return;
    this.uploading = true;
    this.error = '';
    this.result = null;
    this.api.bulkUpload(this.file).subscribe({
      next: (res) => {
        this.uploading = false;
        this.jobId = res.jobId;
        this.status = 'queued';
        this.progress = 0;
        this.sb.open('Upload started. Processing in background...', 'OK', { duration: 2000 });
        this.interval = setInterval(() => this.poll(), 1000);
      },
      error: (err) => {
        this.uploading = false;
        const errorMsg = err?.error?.error || 'Failed to start upload';
        this.error = errorMsg;
        this.sb.open(errorMsg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
      }
    });
  }
  
  poll() {
    if (!this.jobId) return;
    this.api.bulkJob(this.jobId).subscribe({
      next: (r: any) => {
        this.status = r.status;
        this.progress = r.progress || 0;
        if (r.status === 'completed') {
          clearInterval(this.interval);
          this.result = r.result || { inserted: 'Products uploaded' };
          const count = this.result.inserted || 'Products';
          this.sb.open(`Bulk upload completed! ${count} processed.`, 'OK', { duration: 3000 });
        }
        if (r.status === 'failed') {
          clearInterval(this.interval);
          this.error = r.error || 'Upload failed';
          this.sb.open(this.error, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
        }
      },
      error: (err) => {
        clearInterval(this.interval);
        this.error = 'Failed to check job status';
        this.sb.open(this.error, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
      }
    });
  }
  
  downloadTemplate() {
    const csv = 'name,price,category,image\n"iPhone 15",999.99,"Electronics","https://example.com/iphone.jpg"\n"Laptop",1299.99,"Electronics","https://example.com/laptop.jpg"\n"T-Shirt",29.99,"Clothing","https://example.com/tshirt.jpg"';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    this.sb.open('Template downloaded', 'OK', { duration: 2000 });
  }
}



