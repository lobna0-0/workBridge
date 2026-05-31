import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type AlertType = 'success' | 'error' | 'warning' | 'info';
export type AlertMode = 'alert' | 'confirm' | 'prompt';

export interface AlertDialogState {
  visible: boolean;
  mode: AlertMode;
  title: string;
  message: string;
  type: AlertType;
  confirmText: string;
  cancelText: string;
  // prompt fields
  placeholder?: string;
  value?: string;
}

const defaultDialogState: AlertDialogState = {
  visible: false,
  mode: 'alert',
  title: 'Alert',
  message: '',
  type: 'info',
  confirmText: 'OK',
  cancelText: 'Cancel',
  placeholder: '',
  value: ''
};

@Injectable({ providedIn: 'root' })
export class AlertService {
  private dialogSubject = new BehaviorSubject<AlertDialogState>({ ...defaultDialogState });
  dialog$: Observable<AlertDialogState> = this.dialogSubject.asObservable();

  private pendingAlertResolve?: () => void;
  private pendingConfirmResolve?: (confirmed: boolean) => void;

  promptPlaceholder = '';
promptValue = '';

  showAlert(message: string, title = 'Alert', type: AlertType = 'info'): Promise<void> {
    return new Promise<void>((resolve) => {
      this.pendingAlertResolve = () => {
        resolve();
        this.clearPending();
      };

      this.dialogSubject.next({
        visible: true,
        mode: 'alert',
        title,
        message,
        type,
        confirmText: 'OK',
        cancelText: 'Cancel'
      });
    });
  }

  showConfirm(
    message: string,
    title = 'Confirm',
    type: AlertType = 'warning',
    confirmText = 'Yes',
    cancelText = 'Cancel'
  ): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      this.pendingConfirmResolve = (confirmed: boolean) => {
        resolve(confirmed);
        this.clearPending();
      };

      this.dialogSubject.next({
        visible: true,
        mode: 'confirm',
        title,
        message,
        type,
        confirmText,
        cancelText
      });
    });
  }
// showPrompt(
//   message: string,
//   title = 'Enter Value',
//   placeholder = '',
//   defaultValue = '',
//   type: 'success' | 'error' | 'warning' | 'info' = 'info',
//   confirmText = 'Save',
//   cancelText = 'Cancel'
// ): Promise<string | null> {

//   this.visible = true;

//   this.mode = 'prompt';

//   this.title = title;
//   this.message = message;

//   this.type = type;

//   this.confirmText = confirmText;
//   this.cancelText = cancelText;

//   this.promptPlaceholder = placeholder;
//   this.promptValue = defaultValue;

//   return new Promise((resolve) => {

//     this.confirmCallback = (value: string) => {
//       this.visible = false;
//       resolve(value);
//     };

//     this.cancelCallback = () => {
//       this.visible = false;
//       resolve(null);
//     };

//   });
// }

private pendingPromptResolve?: (value: string | null) => void;

showPrompt(
  message: string,
  title = 'Enter Value',
  placeholder = '',
  defaultValue = '',
  type: AlertType = 'info',
  confirmText = 'Save',
  cancelText = 'Cancel'
): Promise<string | null> {

  return new Promise<string | null>((resolve) => {

    this.pendingPromptResolve = (value: string | null) => {

      resolve(value);

      this.clearPending();
    };

    this.dialogSubject.next({
      visible: true,
      mode: 'prompt',
      title,
      message,
      type,
      confirmText,
      cancelText,
      placeholder,
      value: defaultValue
    });

  });
}
confirm(value?: string): void {

  const mode = this.dialogSubject.value.mode;

  if (mode === 'confirm') {

    this.pendingConfirmResolve?.(true);

  } else if (mode === 'prompt') {

    this.pendingPromptResolve?.(value || null);
  }

  this.reset();
}
cancel(): void {

  const mode = this.dialogSubject.value.mode;

  if (mode === 'confirm') {

    this.pendingConfirmResolve?.(false);

  } else if (mode === 'prompt') {

    this.pendingPromptResolve?.(null);
  }

  this.reset();
}
  close(): void {
    if (this.dialogSubject.value.mode === 'confirm') {
      this.pendingConfirmResolve?.(false);
    } else {
      this.pendingAlertResolve?.();
    }
    this.reset();
  }

  private reset(): void {
    this.dialogSubject.next({ ...defaultDialogState });
  }
private clearPending(): void {

  this.pendingAlertResolve = undefined;

  this.pendingConfirmResolve = undefined;

  this.pendingPromptResolve = undefined;
}
}
