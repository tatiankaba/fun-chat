import type { Message, ErrorPayload, AuthorizationResponse, PayloadResponse, Payload } from '../types/types';
import { ServerEventType } from '../types/types';
import type { PayloadRequest } from '../types/types';
import delay from '../utils/delay';
import { ee } from '../index';

class Socket {
    private socket: WebSocket | null = null;
    private url: string;
    private attempt: number;

    constructor(url: string) {
        this.url = url;
        this.attempt = 0;
    }

    public async connect(): Promise<void> {
        if (this.socket && this.isConnected()) return;
        for (this.attempt = 1; this.attempt <= 3; this.attempt++) {
            try {
                this.socket = new WebSocket(this.url);
                console.log('connected');
                this.setMethodsToSocket();
                return;
            } catch {
                console.warn(`Attempt to connect №${this.attempt} failed`);
                await delay(1000);
            }
        }
        throw new Error('Connection failed after 3 attempts');
    }

    private setMethodsToSocket(): void {
        if (!this.socket) return;

        this.socket.onopen = this.handleOpen;
        this.socket.onmessage = this.handleMessage;
        this.socket.onerror = this.handleError;
        this.socket.onclose = this.handleClose;
    }

    private handleOpen(): void {
        console.log('opened');
    }

    private handleError(event: Event): void {
        console.log(event);
    }

    private handleClose(event: CloseEvent): void {
        console.log('Connection is closed');
        console.log('Code:', event.code);
        console.log('Reason:', event.reason);
        console.log('The close is clean:', event.wasClean);
        this.socket = null;
    }

    public isConnected(): boolean {
        return this.socket?.readyState === WebSocket.OPEN;
    }

    public async disconnect(): Promise<void> {
        if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
            this.socket.close(1000, 'the user logged out');
        }
    }

    public send(payload: Message<PayloadRequest>): void {
        this.socket?.send(JSON.stringify(payload));
    }

    public async sendWithResponse<T extends PayloadResponse>(
        expectedType: ServerEventType,
        payload: Message<PayloadRequest>
    ): Promise<T> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Timeout waiting for response'));
            }, 15000);

            const successHandler = (data: Message<T>): void => {
                if (data.type === expectedType) {
                    clearTimeout(timeout);
                    ee.off(expectedType, successHandler);
                    ee.off(ServerEventType.ERROR, errorHandler);
                    if (data.payload !== null && typeof data.payload === 'object') {
                        resolve(data.payload);
                    } else {
                        reject(new Error('Empty response payload'));
                    }
                }
            };

            const errorHandler = (data: Message<ErrorPayload>): void => {
                clearTimeout(timeout);
                ee.off(expectedType, successHandler);
                ee.off(ServerEventType.ERROR, errorHandler);
                if (data.payload !== null && typeof data.payload === 'object') {
                    reject(data.payload.error);
                } else {
                    reject(new Error('Unknown error'));
                }
            };

            ee.on(expectedType, successHandler);
            ee.on(ServerEventType.ERROR, errorHandler);
            this.send(payload);
        });
    }

    public async handleMessage(event: MessageEvent<string>): Promise<void> {
        try {
            const data: Message<keyof Payload> = JSON.parse(event.data);
            if ('type' in data) {
                ee.emit(data.type, data);
            } else {
                console.warn('Incorrect format:', data);
            }
        } catch (error) {
            console.error('Mistake in parsing', error);
        }
    }
}

const WSClient = new Socket('ws://localhost:4000/');
export default WSClient;
