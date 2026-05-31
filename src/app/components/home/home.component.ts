import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  searchQuery = '';

  stats = [
    { value: '50K+', label: 'Freelancers' },
    { value: '30K+', label: 'Projects Completed' },
    { value: '15K+', label: 'Happy Clients' },
    { value: '98%', label: 'Satisfaction Rate' }
  ];

  categories = [
    { label: 'Web Development', count: '2,840 jobs' },
    { label: 'UI/UX Design', count: '1,230 jobs' },
    { label: 'Mobile Development', count: '980 jobs' },
    { label: 'Data Science', count: '750 jobs' },
    { label: 'DevOps & Cloud', count: '620 jobs' },
    { label: 'Content Writing', count: '1,100 jobs' },
    { label: 'Digital Marketing', count: '890 jobs' },
    { label: 'Video & Animation', count: '540 jobs' }
  ];

  features = [
    { title: 'Verified Professionals', description: 'Every freelancer on our platform is verified and reviewed by real clients.' },
    { title: 'Secure Payments', description: 'Stripe-powered payments ensure your money is always safe and protected.' },
    { title: 'Real-time Chat', description: 'Communicate instantly with freelancers via our built-in messaging system.' },
    { title: 'Smart Matching', description: 'Our algorithm matches you with the best freelancers for your project needs.' }
  ];

  freelancers = [
    { name: 'Sarah Chen', title: 'Full-Stack Developer', rating: 4.9, reviews: 127, rate: '$85/hr', initials: 'SC', online: true, skills: ['React', 'Node.js', 'AWS'] },
    { name: 'Marcus Rodriguez', title: 'UI/UX Designer', rating: 4.8, reviews: 203, rate: '$75/hr', initials: 'MR', online: true, skills: ['Figma', 'Adobe XD', 'Prototyping'] },
    { name: 'Aisha Patel', title: 'Data Scientist', rating: 4.7, reviews: 89, rate: '$95/hr', initials: 'AP', online: false, skills: ['Python', 'TensorFlow', 'SQL'] },
    { name: 'James Kim', title: 'Mobile Developer', rating: 4.6, reviews: 54, rate: '$65/hr', initials: 'JK', online: true, skills: ['React Native', 'Flutter', 'iOS'] }
  ];

  testimonials = [
    { name: 'Emily Johnson', role: 'CEO, TechStartup', text: 'WorkBridge completely transformed how we hire talent. We found an amazing developer within 24 hours and the project was delivered perfectly on time.', rating: 5, initials: 'EJ' },
    { name: 'Ahmed Hassan', role: 'Freelance Developer', text: 'As a freelancer, WorkBridge has been a game changer. I doubled my income in 3 months and the platform makes it so easy to manage projects and payments.', rating: 5, initials: 'AH' },
    { name: 'Maria Santos', role: 'Marketing Director', text: 'The quality of freelancers on this platform is outstanding. Every project has been delivered beyond expectations. Highly recommended!', rating: 5, initials: 'MS' }
  ];

  featuredJobs = [
    { title: 'React Developer for E-commerce Platform', budget: '$5,000 fixed', duration: '2-3 months', skills: ['React', 'TypeScript', 'Redux'], client: 'TechCorp Solutions', rating: 4.8, reviews: 47, urgent: true },
    { title: 'Mobile App UI/UX Design', budget: '$3,200 fixed', duration: '1-2 months', skills: ['Figma', 'Adobe XD', 'Prototyping'], client: 'FitTrack Inc.', rating: 4.6, reviews: 32, urgent: false },
    { title: 'Full Stack Node.js Developer', budget: '$8,000 fixed', duration: '3-6 months', skills: ['Node.js', 'PostgreSQL', 'Docker'], client: 'StartupX', rating: 4.2, reviews: 15, urgent: false }
  ];

  trustedBy = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Netflix', 'Spotify'];

  categoryIcons: Record<string, string> = {
    'Web Development': 'code',
    'UI/UX Design': 'aperture',
    'Mobile Development': 'smartphone',
    'Data Science': 'bar-chart-2',
    'DevOps & Cloud': 'activity',
    'Content Writing': 'edit-3',
    'Digital Marketing': 'trending-up',
    'Video & Animation': 'video'
  };

  featureSvgs = ['verified', 'lock', 'message-circle', 'search'];

  constructor(private router: Router) {}
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  search() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/find-work'], { queryParams: { q: this.searchQuery } });
    }
  }

  goToFindWork() { this.router.navigate(['/find-work']); }
  goToFindFreelancers() { this.router.navigate(['/find-freelancers']); }
  goToSignUp() { this.router.navigate(['/sign-up']); }
  goToCategory(category: any) { this.router.navigate(['/find-work']); }

  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }
}
