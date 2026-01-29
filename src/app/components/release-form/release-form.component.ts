import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DocGeneratorService } from '../../services/doc-generator.service';

@Component({
  selector: 'app-release-form',
  templateUrl: './release-form.component.html'
})
export class ReleaseFormComponent implements OnInit {

  model: any = {};
  loading: boolean = false;
  showToast: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private docService: DocGeneratorService
  ) {}

  ngOnInit() {
    this.model.projectType = this.route.snapshot.paramMap.get('project');
    this.model.date = new Date().toISOString().split('T')[0];
  }

  goBack() {
    this.router.navigate(['']);
  }

  generate(form: any) {

    if (form.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.docService.generate(this.model).subscribe({
      next: () => {
        this.loading = false;
        this.showToast = true;

        setTimeout(() => {
          this.showToast = false;
        }, 3000);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Document generation failed. Check template placeholders.';
        console.error(err);
      }
    });
  }
}
