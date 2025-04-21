import type { Message, ErrorPayload, AuthorizationResponse, PayloadResponse } from '../types/types';
import { ServerEventType } from '../types/types';
import type { PayloadRequest } from '../types/types';
import delay from '../utils/delay';
import { ee } from '../index';
import { error } from '../../node_modules/ajv/dist/vocabularies/applicator/dependencies';

export default class Socket {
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
                console.warn(`Попытка подключения №${this.attempt} не удалась`);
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
        console.log('Соединение закрыто');
        console.log('Код закрытия:', event.code);
        console.log('Причина:', event.reason);
        console.log('Чистое закрытие?:', event.wasClean);
        this.socket = null;
    }

    public isConnected(): boolean {
        return this.socket?.readyState === WebSocket.OPEN;
    }

    public disconnect(): void {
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
        const data = JSON.parse(event.data);

        if (data.type === ServerEventType.USER_LOGIN && data.payload.user) {
            ee.emit(ServerEventType.USER_LOGIN, data);
        }
        if (data.type === ServerEventType.ERROR && data.payload.error) {
            ee.emit(ServerEventType.ERROR, data);
        }
    }
}
