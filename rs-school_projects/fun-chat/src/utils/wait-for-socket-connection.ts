import WSClient from '../socket/websocket';

export default async function waitForSocketConnection(): Promise<void> {
    while (!WSClient.isConnected()) {
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
}
