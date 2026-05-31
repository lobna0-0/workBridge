import {
  Component, ElementRef, OnDestroy, OnInit, ViewChild
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { MessageService } from '../../services/message.service';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';
import { UserService } from '../../services/user.service';
import { Message } from '../../interface/message';
import { NotificationService } from '../../services/notification.service';

@Component({

  selector: 'app-chat',
  standalone: false,
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css'
})
export class ChatComponent implements OnInit, OnDestroy {


  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  messages: Message[] = [];
  newMessage = '';

  projectId!: number;
  currentUser: any;

  // 👇 لازم يكونوا موجودين (حل error 2339)
  otherUserName: string = '';
  otherUserImage: string = '';
  projectTitle: string = '';

  receiverId: number | null = null;

  loading = false;
  isTyping = false;

  typingTimeout: any;

  // typing throttle (avoid spamming socket)
  private lastTypingEmitAt = 0;
  private typingThrottleMs = 500;

  // seen state
  lastSeenByReceiverMessageId: string | null = null;


  private subscriptions: Subscription[] = [];

  public notificationIndicator = false;

  constructor(
    private route: ActivatedRoute,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private authService: AuthService,
    private userService: UserService,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();

    this.projectId = Number(this.route.snapshot.paramMap.get('id'));

    this.messageService.joinProject(String(this.projectId));

    // Subscribe BEFORE loading messages to avoid missing realtime `message_seen`
    // emitted by markIncomingMessagesAsSeen().
    // NEW MESSAGE
    const msgSub = this.messageService.onNewMessage().subscribe((msg: any) => {
      if (!msg?.id) return;

      const exists = this.messages.some(m => String(m.id) === String(msg.id));
      if (!exists) this.messages.push(msg);
    });
    this.subscriptions.push(msgSub);

    // TYPING
    const typingSub = this.messageService.onTyping().subscribe((data: any) => {
      const typingUserId = data?.user_id;

      if (String(typingUserId) !== String(this.currentUser.id)) {
        this.isTyping = true;

        clearTimeout(this.typingTimeout);
        this.typingTimeout = setTimeout(() => {
          this.isTyping = false;
        }, 2000);
      }
    });
    this.subscriptions.push(typingSub);

    // SEEN
    const seenSub = this.messageService.onSeen().subscribe((data: any) => {
      const messageId = data?.message_id ? String(data.message_id) : null;
      if (!messageId) return;

      this.lastSeenByReceiverMessageId = messageId;

      const msg = this.messages.find(m => String(m.id) === messageId);
      if (msg) {
        (msg as any).is_read = true;
      }
    });
    this.subscriptions.push(seenSub);

    // Now safe to load
this.loadProjectDetails();

    // Show an in-chat indicator when a message notification arrives for the open project.
    // This answers: “receiver got new message -> show notification in messages/chat screen”.
    const notifSub = this.notificationService.notifications$.subscribe((list) => {
      // Find the latest message-type notification for this chat project.
      // Because notifications$ is a list, we only toggle when it changes content.
      const latest = list.find(n => n.type === 'message' && Number(n.project_id) === Number(this.projectId));
      if (!latest) return;

      // If it's unread, show indicator.
      this.notificationIndicator = !latest.is_read;
    });
    this.subscriptions.push(notifSub);
  }


  // ---------------- LOAD MESSAGES ----------------
  loadMessages(): void {
    this.loading = true;

    this.messageService.getMessages(String(this.projectId)).subscribe({
      next: (res: any) => {
        this.messages = res?.data || res || [];
        this.loading = false;

        // Mark incoming messages as seen.
        this.markIncomingMessagesAsSeen();

        // Always scroll to the latest message when opening/refreshing the chat.
        // This prevents the user from needing to manually scroll to reach the end.
        this.scrollToBottom('auto');
      },
      error: () => {
        this.loading = false;
      }
    });
  }


  // ---------------- PROJECT ----------------
  loadProjectDetails(): void {

  this.projectService.getProjectById(this.projectId).subscribe({

    next: (project: any) => {

      this.projectTitle = project?.title || '';

      const me = this.currentUser.id;

      const otherId =
        project.client_id === me
          ? project.freelancer_id
          : project.client_id;

      this.receiverId = otherId;

      // IMPORTANT
      this.loadMessages();

      this.userService.getUserById(otherId).subscribe({
        next: (res: any) => {

          const user = res?.data || res?.user || res;

          this.otherUserName = user?.name || 'User';
          this.otherUserImage = user?.image || '';
        }
      });
    }
  });
}

  // ---------------- SEND ----------------
  send(): void {
    const content = this.newMessage.trim();

    if (!content || !this.receiverId) return;

    const message = {
      project_id: this.projectId,
      sender_id: this.currentUser.id,
      receiver_id: this.receiverId,
      content
    };

    this.messageService.sendMessage(message).subscribe({
      next: (res: any) => {
        // this.messages.push(res);
        this.newMessage = '';
      }
    });
  }

  // ---------------- FIX TYPE ERROR (2367) ----------------
  isMyMessage(msg: any): boolean {
    return Number(msg.sender_id) === Number(this.currentUser.id);
  }

  // ---------------- SEEN ----------------
  private markIncomingMessagesAsSeen(): void {
    if (!this.receiverId) return;

    // Mark unread messages I received as seen
    const unreadIncoming = this.messages.filter(m =>
      String(m.receiver_id) === String(this.currentUser.id) &&
      (m as any).is_read !== true
    );

unreadIncoming.forEach(m => {
      // backend/socket.js expects message_id + project_id + user_id
      this.messageService.markAsSeen(
        String(m.id),
        String(this.projectId),
        String(this.currentUser.id)
      );

    // update UI immediately (so seen checkmarks change even if realtime emit is delayed)
      (m as any).is_read = true;
    });
  }


  // ---------------- UI HELPERS ----------------

  stringToColor(str: string = ''): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return `#${((hash >> 0) & 0xFFFFFF).toString(16).padStart(6, '0')}`;
  }

  getUserInitial(name: string = ''): string {
    return name.charAt(0).toUpperCase();
  }

  getAvatarUrl(msg: any): string | null {
    return this.isMyMessage(msg)
      ? this.currentUser?.image
      : this.otherUserImage;
  }

  getDisplayName(msg: any): string {
    return this.isMyMessage(msg)
      ? 'You'
      : this.otherUserName;
  }

  formatTime(date: string): string {
    if (!date) return '';

    // Backend may send timezone-less timestamps (e.g. "2026-05-15T12:34:56")
    // JS treats those as LOCAL time by default, causing “wrong time”.
    // If the string has no timezone, treat it as UTC.
    const hasTimezone =
      /[zZ]$/.test(date) || /[+-]\d{2}:\d{2}$/.test(date);

    const normalized = hasTimezone ? date : `${date}Z`;

    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return '';

    // Render using Africa/Cairo (UTC+3) consistently.
    return d.toLocaleTimeString('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }


  shouldShowAvatar(index: number): boolean {
    return true;
  }

  shouldShowName(index: number): boolean {
    return true;
  }

  shouldShowDateSeparator(index: number): boolean {
    if (index === 0) return true;

    return (
      this.messages[index].created_at !==
      this.messages[index - 1].created_at
    );
  }

  formatDateSeparator(date: string): string {
    return new Date(date).toDateString();
  }

  adjustTextareaHeight(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  onEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  onTyping(): void {
    const now = Date.now();
    if (now - this.lastTypingEmitAt < this.typingThrottleMs) return;
    this.lastTypingEmitAt = now;

    this.messageService.sendTyping(
      String(this.projectId),
      String(this.currentUser.id)
    );
  }

  // Keep scroll-to-bottom available for optional usage.
  // We intentionally DO NOT auto-call it on open to avoid jumping to read.
  scrollToBottom(behavior: ScrollBehavior = 'smooth'): void {
    // Run a couple of times to handle late DOM/layout changes
    // (Angular rendering + images).
    setTimeout(() => {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior });
    }, 0);

    setTimeout(() => {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'auto' });
    }, 50);
  }


  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    clearTimeout(this.typingTimeout);
  }
}
