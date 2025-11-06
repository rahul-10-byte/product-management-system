import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from './env';

export interface User { id: number; email: string; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class UsersService {
  private base = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  list() { return this.http.get<{ data: User[] }>(`${this.base}/users`); }
  get(id: number) { return this.http.get<User>(`${this.base}/users/${id}`); }
  create(email: string, password: string) { return this.http.post(`${this.base}/auth/register`, { email, password }); }
  update(id: number, email: string) { 
    return this.http.patch(`${this.base}/users/${id}`, { email }); 
  }
  remove(id: number) { return this.http.delete(`${this.base}/users/${id}`); }
}



