import { router } from './utils/router';
import './normalize.css';
import WSClient from './socket/websocket';

router.navigate('#/login');

try {
    await WSClient.connect();
} catch (error: unknown) {
    if (error instanceof Error) {
        console.error('Socket isnt open: ' + error.message);
    } else {
        console.error('unknown error:', error);
    }
}
