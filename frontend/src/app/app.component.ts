import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <a class="brand" routerLink="/">Tag Taxonomy</a>
      <div class="nav-links">
        <a routerLink="/tag-types" routerLinkActive="active">Tag Types</a>
      </div>
    </nav>
    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: [`
    .navbar { background: #1a1a2e; padding: 0 24px; display: flex; align-items: center; height: 56px; }
    .brand { color: #fff; font-size: 18px; font-weight: 700; text-decoration: none; margin-right: 32px; }
    .nav-links a { color: #ccc; text-decoration: none; padding: 16px 12px; font-size: 14px; transition: color 0.2s; }
    .nav-links a:hover, .nav-links a.active { color: #fff; }
    .container { max-width: 1000px; margin: 0 auto; padding: 24px; }
  `]
})
export class AppComponent {}
