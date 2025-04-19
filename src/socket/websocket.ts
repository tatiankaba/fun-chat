import type { ErrorMessage, Message, ErrorPayload } from '../types/types';
import generateUUID from '../utils/generate-id';
import { ServerEventType } from '../types/types';
import type { Payload } from '../types/types';

export default class Socket {
    #socket: WebSocket;
    constructor() {
        const endpoint = 'ws://localhost:4000/';
        this.#socket = new WebSocket(endpoint);
    }

    public connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.#socket.onopen = (): void => {
                console.log('Соединение установлено');
                resolve();
            };
            this.#socket.onerror = (event): void => {
                console.error('Ошибка соединения:', event);
                reject(event);
            };
        });
    }

    public waitForMessage(): Promise<Message<Payload> | ErrorMessage<ErrorPayload>> {
        return new Promise((resolve, reject) => {
            this.#socket.onmessage = (event: MessageEvent): void => {
                const data = JSON.parse(event.data);

                if (data.type === ServerEventType.USER_LOGIN && data.payload.user) {
                    resolve(data);
                } else if (data.type === ServerEventType.ERROR && data.payload.error) {
                    reject(data);
                }
            };
        });
    }

    public createUser(login: string, password: string): void {
        const id: string = generateUUID();
        const message: Message<object> = {
            id: id,
            type: ServerEventType.USER_LOGIN,
            payload: {
                user: {
                    login: login,
                    password: password,
                },
            },
        };
        if (this.isSocketOpen()) {
            const data = JSON.stringify(message);
            console.log(data);
            this.#socket.send(data);
        }
    }

    public isSocketOpen(): boolean {
        return this.#socket.readyState === WebSocket.OPEN;
    }

    public close(): void {
        this.#socket.onclose = (): void => {
            console.log('close');
        };
    }
}
