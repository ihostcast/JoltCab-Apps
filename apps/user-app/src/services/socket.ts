import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, STORAGE_KEYS } from '../constants/config';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  async connect() {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    
    if (!token) {
      console.error('No access token found');
      return;
    }

    this.socket = io(API_CONFIG.SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.setupDefaultListeners();
  }

  private setupDefaultListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  on(event: string, callback: Function) {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }

    // Store listener for cleanup
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);

    this.socket.on(event, (...args: any[]) => callback(...args));
  }

  off(event: string, callback?: Function) {
    if (!this.socket) return;

    if (callback) {
      this.socket.off(event, callback as any);
      
      // Remove from listeners map
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        const index = eventListeners.indexOf(callback);
        if (index > -1) {
          eventListeners.splice(index, 1);
        }
      }
    } else {
      this.socket.off(event);
      this.listeners.delete(event);
    }
  }

  emit(event: string, data?: any) {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }

    this.socket.emit(event, data);
  }

  // Trip events
  requestTrip(tripData: any) {
    this.emit('trip:request', tripData);
  }

  cancelTrip(tripId: string, reason?: string) {
    this.emit('trip:cancel', { tripId, reason });
  }

  // Location events
  updateLocation(location: { latitude: number; longitude: number }) {
    this.emit('location:update', location);
  }

  subscribeToNearbyProviders(location: { latitude: number; longitude: number }, radius: number = 10) {
    this.emit('providers:subscribe', { location, radius });
  }

  unsubscribeFromNearbyProviders() {
    this.emit('providers:unsubscribe');
  }

  // Chat events
  sendMessage(tripId: string, message: string) {
    this.emit('chat:message', { tripId, message });
  }

  startTyping(tripId: string) {
    this.emit('chat:typing:start', { tripId });
  }

  stopTyping(tripId: string) {
    this.emit('chat:typing:stop', { tripId });
  }

  // Trip tracking
  subscribeToTrip(tripId: string) {
    this.emit('trip:subscribe', { tripId });
  }

  unsubscribeFromTrip(tripId: string) {
    this.emit('trip:unsubscribe', { tripId });
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export default new SocketService();