import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket!: Socket;
  private joinedUserRoomId: string | null = null;
  private connected = false;
  private hasJoinedRoom = false;

  private ensureConnectedInterval?: any;

  

constructor(private authService: AuthService) {

  const token = localStorage.getItem('token');

  this.socket = io('https://workbridge-back-end-production.up.railway.app', {
    withCredentials: true,
    transports: ['websocket'],
    auth: { token },
    autoConnect: true
  });

  this.socket.on('connect', () => {
    console.log('[socket] connected', this.socket.id);

    const user = this.authService.getCurrentUser();

    if (user?.id) {
      this.joinUser(String(user.id));
    }
  });

  this.socket.on('notification', (data) => {
    console.log('[socket] notification received', data);
  });

  this.socket.on('disconnect', (reason) => {
    console.log('[socket] disconnected', reason);
  });
}
  // ======================
  // ROOMS
  // ======================
  joinUser(userId: string) {
    if (!userId) return;
    if (this.hasJoinedRoom && this.joinedUserRoomId === userId) return;

    // public method used by other parts of the app
    if (!this.socket.connected) {
      if (this.joinedUserRoomId === userId) return;

      this.socket.once('connect', () => {
        if (this.hasJoinedRoom && this.joinedUserRoomId === userId) return;

        this.socket.emit('join_user', userId);
        this.joinedUserRoomId = userId;
        this.hasJoinedRoom = true;
      });
      return;
    }

    this.socket.emit('join_user', userId);
    this.joinedUserRoomId = userId;
    this.hasJoinedRoom = true;
  }

  joinProject(projectId: string) {
    if (!projectId) return;
    if (!this.socket.connected) {
      this.socket.once('connect', () => {
        this.socket.emit('join_project', projectId);
      });
      return;
    }

    this.socket.emit('join_project', projectId);
  }


  // ======================
  // MESSAGES (RECEIVE ONLY)
  // ======================
  // Backend does not implement a 'send_message' socket handler.
  // Chat sending is HTTP-based; realtime reception uses 'receive_message'.
  onMessage(): Observable<any> {
    return new Observable(observer => {
      const handler = (data: any) => observer.next(data);
      this.socket.on('receive_message', handler);

      return () => {
        this.socket.off('receive_message', handler);
      };
    });
  }

  // ======================
  //  TYPING
  // ======================
  emitTyping(data: any) {
    this.socket.emit('typing', data);
  }

  onTyping(): Observable<any> {
    return new Observable(observer => {
      const handler = (data: any) => observer.next(data);
      this.socket.on('user_typing', handler);

      return () => {
        this.socket.off('user_typing', handler);
      };
    });
  }

  // ======================
  //  SEEN
  // ======================
sendSeen(data: any) {
    // Ensure required payload keys exist for backend handler
    this.socket.emit('message_seen', {
      message_id: data?.message_id,
      project_id: data?.project_id,
      user_id: data?.user_id
    });
  }

  onSeen(): Observable<any> {
    return new Observable(observer => {
      const handler = (data: any) => observer.next(data);
      this.socket.on('message_seen', handler);

      return () => {
        this.socket.off('message_seen', handler);
      };
    });
  }

  // ======================
  // NOTIFICATIONS
  // ======================
onNotification(): Observable<any> {

  return new Observable(observer => {

    const handler = (data: any) => {
      observer.next(data);
    };

    this.socket.off('notification');

    this.socket.on('notification', handler);

    return () => {
      this.socket.off('notification', handler);
    };
  });
}

  disconnect() {
    if (this.ensureConnectedInterval) {
      clearInterval(this.ensureConnectedInterval);
      this.ensureConnectedInterval = undefined;
    }

    this.socket.disconnect();
    this.joinedUserRoomId = null;
    this.connected = false;
  }

}
