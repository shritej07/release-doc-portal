import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit {

  history: any[] = [];

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    const saved = localStorage.getItem('docHistory');
    this.history = saved ? JSON.parse(saved) : [];
  }

  goToProject(project: string) {
    this.router.navigate(['/form', project]);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
