import { Msg } from "../types/types";
import WSClient from '../socket/websocket';
import { ServerEventType } from '../types/types';
import Message from "../components/message";

export async function getMessageHistoryWithUser(login: string, userId: string): Promise<Message[] | []> {

    if (!WSClient.isConnected()) return [];

    const type = ServerEventType.MSG_FROM_USER;
    const message = { id: userId, type, payload: { user: { login } } };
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

export async function sendMsg(userId: string, login: string, text: string): Promise<Message | void> {
    if (!WSClient.isConnected()) return;

    const type = ServerEventType.MSG_SEND;
    const message = { id: userId, type, payload: { message: { to: login, text } } };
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

export async function countUnreadMessages(userId: string, interlocutorLogin: string): Promise<number> {
    if (!WSClient.isConnected()) return 0;
    console.log(`Requesting unread messages count for interlocutor: ${interlocutorLogin}, user ID: ${userId}`);
    const type = ServerEventType.MSG_COUNT_NOT_READED_FROM_USER;
    const message = { id: userId, type, payload: { user: { login: interlocutorLogin } } };
    console.log('Sending request for unread messages count:', message);
    try {
        const response = await WSClient.sendWithResponse(type, message);
        console.log('Response for unread messages count:', response);
        if (!response.payload) return 0;
        return response.payload.count || 0;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(`Error getting unread messages count [${type}]:`, error);
        }
    }
    return 0;
}

export async function markMessageAsRead(messageId: string, userId: string): Promise<boolean> {
    if (!WSClient.isConnected()) return false;

    const type = ServerEventType.MSG_READ;
    const message = { id: userId, type, payload: { message: { id: messageId } } };
    try {
        const response = await WSClient.sendWithResponse(type, message);
        if (!response.payload) return false;
        return response.payload.message.status.isReaded;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(`Error marking messages as read [${type}]:`, error);
        }
    }
    return false;
};

export async function deleteMessage(messageId: string, userId: string): Promise<boolean> {
    if (!WSClient.isConnected()) return false;

    const type = ServerEventType.MSG_DELETE;
    const message = { id: userId, type, payload: { message: { id: messageId } } };
    try {
        const response = await WSClient.sendWithResponse(type, message);
        if (!response.payload) return false;
        return response.payload.message.status.isDeleted;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(`Error deleting message [${type}]:`, error);
        }
    }
    return false;
};

export async function editMessage(messageId: string, userId: string, newText: string): Promise<boolean> {
    if (!WSClient.isConnected()) return false;

    const type = ServerEventType.MSG_EDIT;
    const message = { id: userId, type, payload: { message: { id: messageId, text: newText } } };
    try {
        const response = await WSClient.sendWithResponse(type, message);
        if (!response.payload) return false;
        return response.payload.message.status.isEdited;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(`Error editing message [${type}]:`, error);
        }
    }
    return false;
};

