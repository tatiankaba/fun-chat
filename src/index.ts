import { router } from './utils/router';
import './normalize.css';
import Socket from './socket/websocket';
import EventTarget from './utils/event-emitter';

router.navigate('#/login');

export const ee = new EventTarget();

export const WSClient = new Socket('ws://localhost:4000/');

try {
    await WSClient.connect();
} catch (error: unknown) {
    if (error instanceof Error) {
        console.error('Сокет не открылся: ' + error.message);
    } else {
        console.error('Неизвестная ошибка:', error);
    }
}
