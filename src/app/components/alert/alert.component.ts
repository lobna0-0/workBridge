import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-alert',
  standalone: false,
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.css'
})
export class AlertComponent {

  @Input() visible = false;

  @Input() mode: 'alert' | 'confirm' | 'prompt' = 'alert';

  @Input() title = 'Alert';

  @Input() message = '';

  @Input() type: 'success' | 'error' | 'warning' | 'info' = 'info';

  @Input() confirmText = 'OK';

  @Input() cancelText = 'Cancel';

  @Input() placeholder = '';

  @Input() promptValue = '';

  @Output() close = new EventEmitter<void>();

  @Output() confirm = new EventEmitter<any>();

  @Output() cancel = new EventEmitter<void>();


  closeAlert(): void {

    this.close.emit();
  }

  confirmAlert(): void {

    // prompt
    if (this.mode === 'prompt') {

      this.confirm.emit(this.promptValue);

      return;
    }

    // alert or confirm
    this.confirm.emit();
  }

  cancelAlert(): void {

    this.cancel.emit();
  }
}