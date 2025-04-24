import type { Message, ErrorPayload, AuthorizationResponse, PayloadResponse, Payload } from '../types/types';
import { ServerEventType } from '../types/types';
import type { PayloadRequest } from '../types/types';
import delay from '../utils/delay';
import ModalView from '../views/modal-view';
import ee from '../utils/event-emitter';
import type { AuthorizationRequest } from '../types/types';

class Socket {
    private socket: WebSocket | null = null;
    private url: string;
    private attempt: number;
    private modal: ModalView;

    constructor(url: string) {
        this.url = url;
        this.attempt = 0;
        this.modal = new ModalView();
    }

    public async connect(): Promise<void> {
        this.disconnect();

        if (this.socket && this.isConnected()) return;
        for (this.attempt = 1; this.attempt <= 3; this.attempt++) {
            try {
                this.socket = new WebSocket(this.url);
                this.setMethodsToSocket();
                return;
            } catch {
                console.warn(`Attempt to connect №${this.attempt} failed`);
                await delay(5000);
            }
        }
        throw new Error('Connection failed after 3 attempts');
    }

    private setMethodsToSocket(): void {
        if (!this.socket) return;

        this.socket.onopen = this.handleOpen.bind(this);
        this.socket.onmessage = this.handleMessage.bind(this);
        this.socket.onerror = this.handleError.bind(this);
        this.socket.onclose = this.handleClose.bind(this);
    }

    private async handleOpen(): Promise<void> {
        const data = sessionStorage.getItem('user');
        if (!data) return;
        const { id, login, password } = JSON.parse(data);
        const message: Message<AuthorizationRequest> = {
            id,
            type: ServerEventType.USER_LOGIN,
            payload: {
                user: {
                    login,
                    password,
                },
            },
        };
        await WSClient.sendWithResponse(ServerEventType.USER_LOGIN, message).catch((error: string) => {
            console.log('user cant be connected' + error);
        });
        if (document.body.contains(this.modal.getModalWindow())) {
            console.log('contains');
            this.modal.closeModalWindow();
        }
    }

    private handleError(event: Event): void {
        console.log(event);
    }

    private async handleClose(event: CloseEvent): Promise<void> {
        console.warn('Connection closed', {
            code: event.code,
            reason: event.reason,
            clean: event.wasClean,
        });
        this.socket = null;

        if (event.code === 1006) {
            document.body.append(this.modal.getModalWindow());
            return;
        }

        if (event.code > 1001 && !this.isConnected()) {
            document.body.append(this.modal.getModalWindow());
            for (let attempt = 1; attempt <= 3; attempt++) {
                try {
                    await this.connect();
                } catch (error) {
                    if (error instanceof Error) {
                        console.warn(`Reconnect attempt #${attempt} failed` + error.message);
                    }
                }
            }
            console.error('Failed to reconnect after 3 attempts');
        }
    }

    public isConnected(): boolean {
        return this.socket?.readyState === WebSocket.OPEN;
    }

    public async disconnect(): Promise<void> {
        if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
            this.socket.close();
        }
    }

    public send(payload: Message<PayloadRequest>): void {
        this.socket?.send(JSON.stringify(payload));
    }

    public async sendWithResponse<T extends PayloadResponse>(
        expectedType: ServerEventType,
        payload: Message<PayloadRequest>
    ): Promise<Message<T>> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Timeout waiting for response'));
            }, 5000);

            if (!this.isConnected()) {
                reject(new Error('WebSocket not connected'));
                return;
            }

            const successHandler = (data: Message<T>): void => {
                if (data.type === expectedType) {
                    clearTimeout(timeout);
                    ee.off(expectedType, successHandler);
                    ee.off(ServerEventType.ERROR, errorHandler);
                    if (data.payload !== null && typeof data.payload === 'object') {
                        resolve(data);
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
