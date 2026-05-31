import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

// Public
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { SignUpComponent } from './components/sign-up/sign-up.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { FindWorkComponent } from './components/find-work/find-work.component';
import { FindFreelancersComponent } from './components/find-freelancers/find-freelancers.component';
import { HowItWorksComponent } from './components/how-it-works/how-it-works.component';

// Client
import { DashboardClientComponent } from './components/client/dashboard-client/dashboard-client.component';
import { ProfileClientComponent } from './components/client/profile-client/profile-client.component';
import { PostedJobsComponent } from './components/client/posted-jobs/posted-jobs.component';
import { ProposalsOnAJobComponent } from './components/client/proposals-on-ajob/proposals-on-ajob.component';
import { ProjectComponent } from './components/client/project/project.component';
import { PaymentListComponent } from './components/client/payment/payment-list/payment-list.component';
import { PaymentCardComponent } from './components/payment-card/payment-card.component';

// Freelancer
import { DashboardFreelancerComponent } from './components/freelancer/dashboard-freelancer/dashboard-freelancer.component';
import { ProfileFreelancerComponent } from './components/freelancer/profile-freelancer/profile-freelancer.component';
import { JobDetailsComponent } from './components/freelancer/job-details/job-details.component';
import { ProposalsComponent } from './components/freelancer/proposals/proposals.component';
import { EarningsComponent } from './components/freelancer/earnings/earnings.component';
import { ApplyComponent } from './components/apply/apply.component';

// Admin
import { DashboardAdminComponent } from './components/admin/dashboard-admin/dashboard-admin.component';
import { ProfileAdminComponent } from './components/admin/profile-admin/profile-admin.component';
import { AllUsersComponent } from './components/admin/all-users/all-users.component';
import { AllProjectsComponent } from './components/admin/all-projects/all-projects.component';
import { AllProposalsComponent } from './components/admin/all-proposals/all-proposals.component';
import { AllPaymentsComponent } from './components/admin/all-payments/all-payments.component';
import { AllReportsComponent } from './components/admin/all-reports/all-reports.component';
import { AllNotificationsComponent } from './components/admin/all-notifications/all-notifications.component';

// Shared
import { ChatComponent } from './components/chat/chat.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { ViewFreelancerProfileComponent } from './components/client/view-freelancer-profile/view-freelancer-profile.component';
import { ProjectsComponent } from './components/freelancer/projects/projects.component';
import { SubmitWorkComponent } from './components/submit-work/submit-work.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { PortfolioCardComponent } from './components/portfolio-card/portfolio-card.component';
import { PortfolioSectionComponent } from './components/portfolio-section/portfolio-section.component';
import { PaymentDetailsComponent } from './components/client/payment/payment-details/payment-details.component';
import { ForgetPasswordComponent } from './components/forget-password/forget-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';

const routes: Routes = [


  //  PUBLIC — no auth needed
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgetPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'sign-up', component: SignUpComponent },
  { path: 'how', component: HowItWorksComponent },
  { path: 'categories', component: CategoriesComponent },
  { path: 'find-work', component: FindWorkComponent },           //  public preview only
  { path: 'find-freelancers', component: FindFreelancersComponent }, //  public preview only
  { path: 'job-details/:id', component: JobDetailsComponent },
  {path:'pagination', component: PaginationComponent},
  {path:'portfolio-card', component: PortfolioCardComponent},
  {path:'portfolio-section', component: PortfolioSectionComponent},

  //  CLIENT
  {
    path: 'client',
    canActivate: [authGuard, roleGuard],
    data: { role: 'client' },
    children: [
      { path: '', redirectTo: 'client-dashboard', pathMatch: 'full' },
      { path: 'client-dashboard', component: DashboardClientComponent },
      { path: 'client-profile', component: ProfileClientComponent },

      // Freelancers
      { path: 'find-freelancers', component: FindFreelancersComponent },
      { path: 'view-freelancer-profile/:id', component: ViewFreelancerProfileComponent },

      // Jobs
      { path: 'posted-jobs', component: PostedJobsComponent },
      { path: 'proposals-on-job/:id', component: ProposalsOnAJobComponent },

      // Projects
      { path: 'project', component: ProjectComponent },
      { path: 'project/:id', component: ProjectComponent },

// Payments
      { path: 'payment-list', component: PaymentListComponent },
      { path: 'payment/:id', component: PaymentDetailsComponent },
      {path: 'payment-card', component: PaymentCardComponent},

      // Chat
      { path: 'chat/:id', component: ChatComponent },
    ]
  },

  // FREELANCER
  {
    path: 'freelancer',
    canActivate: [authGuard, roleGuard],
    data: { role: 'freelancer' },
    children: [
      { path: '', redirectTo: 'freelancer-dashboard', pathMatch: 'full' },
      { path: 'freelancer-dashboard', component: DashboardFreelancerComponent },
      { path: 'freelancer-profile', component: ProfileFreelancerComponent },

      // Jobs
      { path: 'find-work', component: FindWorkComponent },
      { path: 'job-details/:id', component: JobDetailsComponent },
      { path: 'apply/:id', component: ApplyComponent },

      // Proposals
      { path: 'proposals', component: ProposalsComponent },

      // Projects
      { path: 'projects', component: ProjectsComponent },
      { path: 'projects/:id', component: ProjectsComponent },

      // Earnings
      { path: 'earnings', component: EarningsComponent },

// Chat
      { path: 'chat/:id', component: ChatComponent },
      // submit work
      {path: 'submit-work/:id', component: SubmitWorkComponent}
    ]
  },

  // ADMIN
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { role: 'admin' },
    children: [
      { path: '', redirectTo: 'admin-dashboard', pathMatch: 'full' },
      { path: 'admin-dashboard', component: DashboardAdminComponent },
      { path: 'admin-profile', component: ProfileAdminComponent },
      { path: 'all-users', component: AllUsersComponent },
      { path: 'all-projects', component: AllProjectsComponent },
      { path: 'all-proposals', component: AllProposalsComponent },
      { path: 'all-payments', component: AllPaymentsComponent },
      { path: 'all-reports', component: AllReportsComponent },
      { path: 'all-notifications', component: AllNotificationsComponent },
    ]
  },

  // FALLBACK
  { path: '**', redirectTo: '/home' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }