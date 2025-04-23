import { router } from './utils/router';
import './normalize.css';
import EventTarget from './utils/event-emitter';
import WSClient from './socket/websocket';

router.navigate('#/login');

export const ee = new EventTarget();

try {
    await WSClient.connect();
} catch (error: unknown) {
    if (error instanceof Error) {
        console.error('Socket isnt open: ' + error.message);
    } else {
        console.error('unknown error:', error);
    }
}
