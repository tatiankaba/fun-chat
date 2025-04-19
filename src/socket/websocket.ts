import type { Message } from '../types/types';
import generateUUID from '../utils/generate.id';
import { ServerEventType } from '../types/types';

export default class Socket {
    #socket: WebSocket;
    constructor(login: string, password: string) {
        const endpoint = 'ws://localhost:4000/';
        this.#socket = new WebSocket(endpoint);
        this.#socket.onopen = (): void => {
            console.log('Соединение установлено');
        };
        this.#socket.onmessage = (event: MessageEvent): void => {
            const data = JSON.parse(event.data);
            if (data.type === ServerEventType.USER_LOGIN && data.payload.user.isLogined === true) {
                console.log('вход выполнен');
            }
        };
        this.#socket.onerror = (event): void => {
            console.log(event);
        };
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
            this.#socket.send(data);
        }
    }

    public isSocketOpen(): boolean {
        return this.#socket.readyState === WebSocket.OPEN;
    }
}
