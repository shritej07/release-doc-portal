import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit {

  history: any[] = [];
  filteredHistory: any[] = [];

  selectedProjectFilter: string = 'all';
  searchText: string = '';
  startDate: string = '';
  endDate: string = '';

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    const saved = localStorage.getItem('docHistory');
    this.history = saved ? JSON.parse(saved) : [];
    this.applyFilters();
  }

  applyFilters() {

    let data = [...this.history];

    // Project Filter
    if (this.selectedProjectFilter !== 'all') {
      data = data.filter(item => item.project === this.selectedProjectFilter);
    }

    // Search Filter (Release or SNOW)
    if (this.searchText.trim() !== '') {
      const search = this.searchText.toLowerCase();
      data = data.filter(item =>
        item.release.toLowerCase().includes(search) ||
        item.snow.toLowerCase().includes(search)
      );
    }

    // Date Range Filter
    if (this.startDate) {
      data = data.filter(item => item.date >= this.startDate);
    }

    if (this.endDate) {
      data = data.filter(item => item.date <= this.endDate);
    }

    this.filteredHistory = data;
  }

  deleteEntry(index: number) {

    const confirmDelete = confirm('Are you sure you want to delete this entry?');

    if (!confirmDelete) return;

    const itemToDelete = this.filteredHistory[index];

    // Remove from main history
    this.history = this.history.filter(item =>
      !(item.release === itemToDelete.release &&
        item.snow === itemToDelete.snow &&
        item.date === itemToDelete.date)
    );

    localStorage.setItem('docHistory', JSON.stringify(this.history));

    this.applyFilters();
  }

  exportCSV() {

    if (this.filteredHistory.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Project', 'Release', 'SNOW', 'Date'];

    const rows = this.filteredHistory.map(item => [
      item.project,
      item.release,
      item.snow,
      item.date
    ]);

    const csvContent =
      [headers, ...rows]
        .map(e => e.join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', 'release-history.csv');
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  goToProject(project: string) {
    this.router.navigate(['/form', project]);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
