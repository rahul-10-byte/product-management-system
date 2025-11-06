import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from './env';

export interface Category { id: number; uniqueId: string; name: string; }

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private base = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  list() { return this.http.get<{ data: Category[] }>(`${this.base}/categories`); }
  create(name: string) { return this.http.post<Category>(`${this.base}/categories`, { name }); }
  update(id: number, name: string) { return this.http.patch<Category>(`${this.base}/categories/${id}`, { name }); }
  remove(id: number) { return this.http.delete<void>(`${this.base}/categories/${id}`); }
}



