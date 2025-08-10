import type { AgentMessage } from "@shared/schema";

export interface SocketMessage {
  type: string;
  [key: string]: any;
}

export class SocketClient {
  private socket: WebSocket | null = null;
  private listeners: Map<string, ((data: any) => void)[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  
  constructor() {
    console.log('SocketClient: Initializing WebSocket connection');
    this.connect();
  }

  private connect() {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('Connected to WebSocket');
        this.reconnectAttempts = 0;
        // Don't emit connected here - wait for server confirmation
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('WebSocket message received:', data);
          this.emit(data.type, data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.socket.onclose = () => {
        console.log('WebSocket connection closed');
        this.emit('disconnected', {});
        this.attemptReconnect();
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', { error });
      };
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      this.attemptReconnect();
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.log('Max reconnection attempts reached');
      this.emit('connection_failed', {});
    }
  }

  public send(message: SocketMessage) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      console.log('SocketClient: Sending message:', message);
      this.socket.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected. Message not sent:', message);
    }
  }

  public on(eventType: string, callback: (data: any) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(callback);
  }

  public off(eventType: string, callback?: (data: any) => void) {
    const eventListeners = this.listeners.get(eventType);
    if (eventListeners) {
      if (callback) {
        const index = eventListeners.indexOf(callback);
        if (index > -1) {
          eventListeners.splice(index, 1);
        }
      } else {
        console.log(`SocketClient: Clearing all listeners for '${eventType}'`);
        this.listeners.set(eventType, []);
      }
    }
  }

  private emit(eventType: string, data: any) {
    console.log(`SocketClient: Emitting event '${eventType}' with data:`, data);
    const eventListeners = this.listeners.get(eventType);
    if (eventListeners) {
      console.log(`SocketClient: Found ${eventListeners.length} listeners for '${eventType}'`);
      eventListeners.forEach(callback => callback(data));
    } else {
      console.log(`SocketClient: No listeners found for event '${eventType}'`);
    }
  }

  public joinGame(gameId: string, userId?: string) {
    console.log('SocketClient: Joining game:', gameId);
    this.send({
      type: 'join_game',
      gameId,
      userId
    });
  }

  public startAgentDiscussion(gameIdea: string) {
    this.send({
      type: 'start_agent_discussion',
      gameIdea
    });
  }

  public requestAgentResponse(agentName: string, gameIdea: string, history: string[]) {
    this.send({
      type: 'request_agent_response',
      agentName,
      gameIdea,
      history
    });
  }

  public disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

// Singleton instance
export const socketClient = new SocketClient();
