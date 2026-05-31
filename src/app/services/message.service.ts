import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { SocketService } from './socket.service';
import { Message } from '../interface/message';

@Injectable({
  providedIn: 'root'
})
export class MessageService {

  private url = 'https://workbridge-back-end-production.up.railway.app/api/messages';

  constructor(
    private http: HttpClient,
    private socket: SocketService
  ) {}

  // ======================
  // ERROR HANDLING
  // ======================
  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      new Error(
        error.error?.message ||
        error.message ||
        'Message service error'
      )
    );
  }

  // ======================
  // HTTP (DATABASE)
  // ======================

  getMessages(projectId: string): Observable<Message[]> {
    return this.http
      .get<Message[]>(`${this.url}/project/${projectId}`)
      .pipe(catchError(this.handleError));
  }

  sendMessage(message: Partial<Message>): Observable<Message> {
    return this.http
      .post<Message>(this.url, message)
      .pipe(catchError(this.handleError));
  }

  // ======================
  // SOCKET (REALTIME)
  // ======================

  // sendRealtimeMessage(message: any) {
  //   this.socket.sendMessage(message);
  // }

  onNewMessage(): Observable<Message> {
    return this.socket.onMessage();
  }

  // ======================
  // TYPING
  // ======================

  sendTyping(projectId: string, userId: string) {
    this.socket.emitTyping({
      project_id: projectId,
      user_id: userId
    });
  }

  onTyping(): Observable<any> {
    return this.socket.onTyping();
  }

  // ======================
  // SEEN / READ
  // ======================

  markAsSeen(messageId: string, projectId: string, userId: string) {
    this.socket.sendSeen({
      message_id: messageId,
      project_id: projectId,
      user_id: userId
    });
  }

  onSeen(): Observable<any> {
    return this.socket.onSeen();
  }

  // ======================
  // ROOMS
  // ======================

  joinProject(projectId: string) {
    this.socket.joinProject(projectId);
  }
}