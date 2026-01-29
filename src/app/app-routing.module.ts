import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ReleaseFormComponent } from './components/release-form/release-form.component';

const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'form/:project', component: ReleaseFormComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
