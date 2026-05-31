import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-how-it-works',
  standalone: false,
  templateUrl: './how-it-works.component.html',
  styleUrl: './how-it-works.component.css'
})
export class HowItWorksComponent {
activeTab: 'client' | 'freelancer' = 'client';

  clientSteps = [
    {
      icon: '📝',
      step: '01',
      title: 'Post a Job',
      description: 'Describe your project, set your budget, and post it for free. Reach thousands of skilled freelancers instantly.'
    },
    {
      icon: '📬',
      step: '02',
      title: 'Receive Proposals',
      description: 'Get proposals from talented freelancers within hours. Review their profiles, ratings, and portfolios.'
    },
    {
      icon: '🤝',
      step: '03',
      title: 'Accept the Best',
      description: 'Choose the freelancer that fits your needs. Accept their proposal and the project starts immediately.'
    },
    {
      icon: '✅',
      step: '04',
      title: 'Review & Pay',
      description: 'Once the work is done and you are satisfied, mark the project complete and pay securely via Stripe.'
    }
  ];

  freelancerSteps = [
    {
      icon: '👤',
      step: '01',
      title: 'Create Your Profile',
      description: 'Sign up and build your profile. Showcase your skills, experience, portfolio, and set your rate.'
    },
    {
      icon: '🔍',
      step: '02',
      title: 'Browse Jobs',
      description: 'Explore hundreds of jobs posted daily. Filter by category, budget, and skills to find the perfect match.'
    },
    {
      icon: '📄',
      step: '03',
      title: 'Submit a Proposal',
      description: 'Write a compelling proposal, set your price and delivery time, and send it to the client.'
    },
    {
      icon: '💰',
      step: '04',
      title: 'Get Paid',
      description: 'Complete the work, deliver it to the client, and get paid securely once they mark the project done.'
    }
  ];

  faqs = [
    {
      question: 'Is it free to sign up?',
      answer: 'Yes! Creating an account on WorkBridge is completely free for both clients and freelancers.',
      open: false
    },
    {
      question: 'How does payment work?',
      answer: 'Clients pay securely via Stripe when the project is marked complete. Payments are safe and protected.',
      open: false
    },
    {
      question: 'Can I work as both a client and a freelancer?',
      answer: 'Currently each account has one role. You can create separate accounts for each role.',
      open: false
    },
    {
      question: 'What happens if I am not satisfied with the work?',
      answer: 'You can communicate with the freelancer via chat to request revisions before marking the project complete.',
      open: false
    },
    {
      question: 'How do I get my first client as a freelancer?',
      answer: 'Complete your profile, add portfolio items, and submit well-written proposals. A strong profile attracts more clients.',
      open: false
    }
  ];

  constructor(private router: Router) {}
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }

  setTab(tab: 'client' | 'freelancer') {
    this.activeTab = tab;
  }

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }

  goToSignUp() {
    this.router.navigate(['/sign-up']);
  }
}
