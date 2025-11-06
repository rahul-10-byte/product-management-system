import { Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-home',
  template: `
    <div style="padding:24px;">
      <h2>Welcome to Product Management System</h2>
      <p>Use the tabs above to navigate and manage:</p>
      <ul>
        <li><strong>Categories</strong> - Create and manage product categories</li>
        <li><strong>Products</strong> - Manage products with categories, prices, and images</li>
        <li><strong>Users</strong> - Manage user accounts</li>
        <li><strong>Bulk Upload</strong> - Upload products in bulk via CSV/XLSX files</li>
        <li><strong>Reports</strong> - Generate and download product reports</li>
      </ul>
    </div>
  `
})
export class HomeComponent {}



