import { MessageResponse, Msg } from "../types/types";
import WSClient from '../socket/websocket';
import { ServerEventType } from '../types/types';
import Message from "../components/message";

export async function getMessageHistoryWithUser(login: string, id: string): Promise<Message[] | []> {

    if (!WSClient.isConnected()) return [];

    const type = ServerEventType.MSG_FROM_USER;
    const message = { id, type, payload: { user: { login } } };
    try {
        const response = await WSClient.sendWithResponse(type, message);
        if (!response.payload) return [];
        const messages = response.payload.messages;
        return messages.map((msg: Msg) => new Message(msg));
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(`Error getting messages [${type}]:`, error);
        }
    }
    return [];
}

export async function sendMsg(id: string, login: string, text: string): Promise<Message | void> {
    if (!WSClient.isConnected()) return;

    const type = ServerEventType.MSG_SEND;
    const message = { id, type, payload: { message: { to: login, text } } };
    try {
        const response = await WSClient.sendWithResponse(type, message);
        if (!response.payload) return;
        const msg = response.payload.message;
        return new Message(msg);
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(`Error getting messages [${type}]:`, error);
        }
    }
}