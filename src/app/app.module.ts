import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { AuthInterceptor } from './interceptors/auth.interceptor';

import { AppComponent } from './app.component';
import { NavBarComponent } from './components/nav-bar/nav-bar.component';
import { FooterComponent } from './components/footer/footer.component';
import { HomeComponent } from './components/home/home.component';
import { FindWorkComponent } from './components/find-work/find-work.component';
import { FindFreelancersComponent } from './components/find-freelancers/find-freelancers.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { LoginComponent } from './components/login/login.component';
import { SignUpComponent } from './components/sign-up/sign-up.component';
import { HowItWorksComponent } from './components/how-it-works/how-it-works.component'; 

// Shared
import { NotificationsComponent } from './components/notifications/notifications.component';
import { ChatComponent } from './components/chat/chat.component';
import { ReportsComponent } from './components/reports/reports.component';
import { ReportModalComponent } from './components/report-model/report-model.component';

// Client
import { DashboardClientComponent } from './components/client/dashboard-client/dashboard-client.component';
import { ProfileClientComponent } from './components/client/profile-client/profile-client.component';
import { ProjectComponent } from './components/client/project/project.component';
import { PostedJobsComponent } from './components/client/posted-jobs/posted-jobs.component';
import { PaymentCardComponent } from './components/payment-card/payment-card.component';
import { PaymentListComponent } from './components/client/payment/payment-list/payment-list.component';
import { PaymentDetailsComponent } from './components/client/payment/payment-details/payment-details.component';
import { ProposalsOnAJobComponent } from './components/client/proposals-on-ajob/proposals-on-ajob.component';
// Freelancer
import { DashboardFreelancerComponent } from './components/freelancer/dashboard-freelancer/dashboard-freelancer.component';
import { ProfileFreelancerComponent } from './components/freelancer/profile-freelancer/profile-freelancer.component';       

import { ProjectsComponent } from './components/freelancer/projects/projects.component';
import { ProposalsComponent } from './components/freelancer/proposals/proposals.component';
import { EarningsComponent } from './components/freelancer/earnings/earnings.component';
import { JobDetailsComponent } from './components/freelancer/job-details/job-details.component';

// Admin
import { DashboardAdminComponent } from './components/admin/dashboard-admin/dashboard-admin.component';
import { ProfileAdminComponent } from './components/admin/profile-admin/profile-admin.component';
import { AllPaymentsComponent } from './components/admin/all-payments/all-payments.component';
import { AllProjectsComponent } from './components/admin/all-projects/all-projects.component';
import { AllProposalsComponent } from './components/admin/all-proposals/all-proposals.component';
import { AllReportsComponent } from './components/admin/all-reports/all-reports.component';
import { AllUsersComponent } from './components/admin/all-users/all-users.component';
import { AllNotificationsComponent } from './components/admin/all-notifications/all-notifications.component';
import { ApplyComponent } from './components/apply/apply.component';
import { PostJobComponent } from './components/client/post-job/post-job.component';
import { ProjectDetailsComponent } from './components/client/project-details/project-details.component';
import { ViewFreelancerProfileComponent } from './components/client/view-freelancer-profile/view-freelancer-profile.component';
import { SubmitWorkComponent } from './components/submit-work/submit-work.component';
import { RatingStarsComponent } from './components/rating-stars/rating-stars.component';
import { ReviewCardComponent } from './components/review-card/review-card.component';
import { ReviewModelComponent } from './components/review-model/review-model.component';
import {  ReviewsSectionComponent } from './components/review-section/review-section.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { PortfolioCardComponent } from './components/portfolio-card/portfolio-card.component';
import { PortfolioSectionComponent } from './components/portfolio-section/portfolio-section.component';
import { ForgetPasswordComponent } from './components/forget-password/forget-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { AlertComponent } from './components/alert/alert.component';
import { DarkModeToggleComponent } from './components/dark-mode-toggle/dark-mode-toggle.component';

@NgModule({
  declarations: [
    AppComponent,
    NavBarComponent,
    FooterComponent,
    HomeComponent,
    HowItWorksComponent,        
    FindWorkComponent,
    FindFreelancersComponent,
    CategoriesComponent,
    LoginComponent,
    SignUpComponent,
    ReportsComponent,
    ReportModalComponent,

    // Shared
    NotificationsComponent,
    ChatComponent,

    // Client
    DashboardClientComponent,
    ProfileClientComponent,
    ProjectComponent,
    PostedJobsComponent,
    PaymentCardComponent,
    PaymentListComponent,
    PaymentDetailsComponent,
    ProposalsOnAJobComponent,
    ViewFreelancerProfileComponent,

    // Freelancer
    DashboardFreelancerComponent,
    ProfileFreelancerComponent,
    ProjectsComponent,
    ProposalsComponent,
    EarningsComponent,
    JobDetailsComponent,

    // Admin
    DashboardAdminComponent,
    ProfileAdminComponent,
    AllPaymentsComponent,
    AllProjectsComponent,
    AllProposalsComponent,
    AllReportsComponent,
    AllUsersComponent,
    AllNotificationsComponent,
    ApplyComponent,
    PostJobComponent,
    ProjectDetailsComponent,
    SubmitWorkComponent,
    RatingStarsComponent,
    ReviewCardComponent,
    ReviewsSectionComponent,
    ReviewModelComponent,
    PaginationComponent,
    PortfolioCardComponent,
    PortfolioSectionComponent,
    ForgetPasswordComponent,
    ResetPasswordComponent,
    AlertComponent,
    DarkModeToggleComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,       
    CommonModule,      
    HttpClientModule,
    AppRoutingModule,
    DecimalPipe,
    DatePipe
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    DatePipe,
    DecimalPipe
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }