import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from './env';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  register(email: string, password: string) {
    return this.http.post(`${this.base}/auth/register`, { email, password });
  }

  login(email: string, password: string) {
    return this.http.post<{ token: string }>(`${this.base}/auth/login`, { email, password });
  }

  setToken(token: string) { localStorage.setItem('token', token); }
  getToken() { return localStorage.getItem('token'); }
  clearToken() { localStorage.removeItem('token'); localStorage.removeItem('userEmail'); }
  
  setUserEmail(email: string) { localStorage.setItem('userEmail', email); }
  getUserEmail() { return localStorage.getItem('userEmail') || ''; }
  
  isAuthenticated() { return !!this.getToken(); }
}



