import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from './env';

export interface Product { id: number; uniqueId: string; name: string; image?: string; price: number; categoryId: number; createdAt?: string; Category?: { id: number; name: string; uniqueId: string }; }

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private base = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  create(body: { name: string; image?: string; price: number; categoryId: number; }) {
    return this.http.post(`${this.base}/products`, body);
  }

  list(params: { page?: number; limit?: number; order?: 'asc'|'desc'; search?: string; category?: string; }) {
    const q = new URLSearchParams();
    if (params.page) q.set('page', String(params.page));
    if (params.limit) q.set('limit', String(params.limit));
    if (params.order) q.set('order', params.order);
    if (params.search) q.set('search', params.search);
    if (params.category) q.set('category', params.category);
    return this.http.get<{ data: Product[]; meta: { page: number; limit: number; total: number; totalPages: number; } }>(`${this.base}/products?${q.toString()}`);
  }

  update(id: number, body: Partial<{ name: string; image?: string; price: number; categoryId: number; }>) {
    return this.http.patch(`${this.base}/products/${id}`, body);
  }

  remove(id: number) { return this.http.delete(`${this.base}/products/${id}`); }

  bulkUpload(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ jobId: string }>(`${this.base}/bulk/products`, form);
  }

  bulkJob(jobId: string) { return this.http.get(`${this.base}/bulk/jobs/${jobId}`); }

  createReport(format: 'csv'|'xlsx', opts: { search?: string; category?: string; order?: 'asc'|'desc' }) {
    const q = new URLSearchParams();
    q.set('format', format);
    if (opts.search) q.set('search', opts.search);
    if (opts.category) q.set('category', opts.category);
    if (opts.order) q.set('order', opts.order);
    return this.http.post<{ jobId: string }>(`${this.base}/reports/products?${q.toString()}`, {});
  }

  reportJob(jobId: string) { return this.http.get<{ status: string; downloadUrl?: string; fileName?: string }>(`${this.base}/reports/jobs/${jobId}`); }
}



