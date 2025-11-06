import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductsService } from '../services/products.service';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { environment } from '../services/env';
import { HttpClient } from '@angular/common/http';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatProgressBarModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCardModule, MatSnackBarModule, MatIconModule],
  template: `
    <h2>Product Reports</h2>
    
    <mat-card style="margin-bottom:16px;">
      <mat-card-content>
        <h3 style="margin-top:0;">Generate Product Report</h3>
        <p>Generate and download product reports in CSV or XLSX format. You can filter by search term and category, and sort by price.</p>
        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:flex-start; margin-top:16px;">
          <mat-form-field appearance="outline" style="flex:1; min-width:200px;">
            <mat-label>Search products</mat-label>
            <input matInput [(ngModel)]="search" placeholder="Search by product name" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="flex:1; min-width:200px;">
            <mat-label>Filter by category</mat-label>
            <input matInput [(ngModel)]="category" placeholder="Filter by category name" />
          </mat-form-field>
          <mat-form-field appearance="outline" style="width:150px;">
            <mat-label>Sort by Price</mat-label>
            <mat-select [(ngModel)]="order">
              <mat-option value="asc">Low to High</mat-option>
              <mat-option value="desc">High to Low</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" style="width:120px;">
            <mat-label>Format</mat-label>
            <mat-select [(ngModel)]="format">
              <mat-option value="csv">CSV</mat-option>
              <mat-option value="xlsx">XLSX</mat-option>
            </mat-select>
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="createReport()" [disabled]="generating" style="margin-top:8px;">
            <mat-icon style="font-size:18px; width:18px; height:18px; margin-right:4px;">description</mat-icon>
            {{ generating ? 'Generating...' : 'Generate Report' }}
          </button>
        </div>
      </mat-card-content>
    </mat-card>

    <mat-card *ngIf="jobId || error">
      <mat-card-content>
        <div *ngIf="error" style="background-color:#fee2e2; color:#991b1b; padding:12px; border-radius:4px; margin-bottom:16px; border-left:4px solid #dc2626;">
          <strong>Error:</strong> {{ error }}
        </div>

        <div *ngIf="jobId" style="margin-top:16px;">
          <h4>Report Generation Status</h4>
          <p><strong>Job ID:</strong> {{ jobId }}</p>
          <p><strong>Status:</strong> 
            <span [style.color]="status === 'completed' ? '#059669' : status === 'failed' ? '#dc2626' : '#0369a1'">
              {{ status }}
            </span>
          </p>
          
          <div *ngIf="status === 'completed' && downloadUrl" style="margin-top:16px; padding:16px; background:#f0fdf4; border-radius:4px; border:2px solid #059669;">
            <p style="color:#059669; font-weight:500; margin:0 0 12px 0;">
              <mat-icon style="font-size:20px; width:20px; height:20px; vertical-align:middle; margin-right:4px;">check_circle</mat-icon>
              Report generated successfully!
            </p>
            <button mat-raised-button color="primary" (click)="downloadReport()">
              <mat-icon style="font-size:18px; width:18px; height:18px; margin-right:4px;">download</mat-icon>
              Download {{ fileName || 'report' }}
            </button>
          </div>
          
          <mat-progress-bar *ngIf="status!=='failed' && status!=='completed'" mode="determinate" [value]="progress" style="margin-top:12px;"></mat-progress-bar>
          <p style="margin-top:8px;"><strong>Progress:</strong> {{ progress }}%</p>
        </div>
      </mat-card-content>
    </mat-card>
  `
})
export class ReportsComponent {
  search = ''; category = ''; order: 'asc'|'desc' = 'asc'; format: 'csv'|'xlsx' = 'csv';
  jobId = ''; status = ''; progress = 0; downloadUrl = ''; fileName = ''; generating = false; error = '';
  interval?: any;
  constructor(private api: ProductsService, private http: HttpClient, private sb: MatSnackBar) {}
  
  createReport() {
    this.generating = true;
    this.error = '';
    this.jobId = '';
    this.status = '';
    this.progress = 0;
    this.downloadUrl = '';
    this.fileName = '';
    
    this.api.createReport(this.format, { search: this.search, category: this.category, order: this.order }).subscribe({
      next: (res) => {
        this.generating = false;
        this.jobId = res.jobId;
        this.status = 'queued';
        this.progress = 0;
        this.sb.open('Report generation started. Processing in background...', 'OK', { duration: 2000 });
        this.interval = setInterval(() => this.poll(), 1000);
      },
      error: (err) => {
        this.generating = false;
        const errorMsg = err?.error?.error || 'Failed to start report generation';
        this.error = errorMsg;
        this.sb.open(errorMsg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
      }
    });
  }
  
  poll() {
    if (!this.jobId) return;
    this.api.reportJob(this.jobId).subscribe({
      next: (r: any) => {
        this.status = r.status;
        this.progress = r.progress || 0;
        if (r.downloadUrl) {
          this.downloadUrl = `${environment.apiBaseUrl}${r.downloadUrl}`;
          this.fileName = r.fileName || '';
          clearInterval(this.interval);
          this.sb.open('Report generated successfully! Click to download.', 'OK', { duration: 3000 });
        }
        if (r.status === 'failed') {
          clearInterval(this.interval);
          this.error = r.error || 'Report generation failed';
          this.sb.open(this.error, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
        }
      },
      error: (err) => {
        clearInterval(this.interval);
        this.error = 'Failed to check report status';
        this.sb.open(this.error, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
      }
    });
  }
  
  downloadReport() {
    if (!this.downloadUrl || !this.fileName) return;
    
    // Use HttpClient to download with proper auth headers
    this.http.get(this.downloadUrl, { 
      responseType: 'blob',
      observe: 'response'
    }).subscribe({
      next: (response) => {
        const blob = response.body;
        if (!blob) {
          this.sb.open('Failed to download report: empty response', 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
          return;
        }
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        this.sb.open('Report downloaded successfully', 'OK', { duration: 2000 });
      },
      error: (err) => {
        console.error('Download error:', err);
        let errorMsg = 'Failed to download report';
        
        // If error response is a blob, try to parse it
        if (err.error instanceof Blob) {
          err.error.text().then((text: string) => {
            try {
              const json = JSON.parse(text);
              errorMsg = json.error || errorMsg;
            } catch {
              errorMsg = 'Failed to download report';
            }
            this.sb.open(errorMsg, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
          }).catch(() => {
            this.sb.open(errorMsg, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
          });
        } else {
          errorMsg = err?.error?.error || err?.message || errorMsg;
          this.sb.open(errorMsg, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
        }
      }
    });
  }
}



