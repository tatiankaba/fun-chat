import { MessageResponse, Msg } from "../types/types";
import WSClient from '../socket/websocket';
import { ServerEventType } from '../types/types';
import Message from "./message";



class UsersMessages {
    msgCollection: Map<String, Message[]>;

    constructor() {
        this.msgCollection = new Map();
    }

    public async getMessageHistoryWithUser(login: string, id: string): Promise<void> {

        if (!WSClient.isConnected()) return;

        const type = ServerEventType.MSG_FROM_USER;
        const message = { id, type, payload: { user: { login } } };
        console.log('получаем сообщения от юзера', message);
        try {
            const response = await WSClient.sendWithResponse(type, message);
            if (!response.payload) return;
            const messages = response.payload.messages;
              console.log('получили от юзера', messages);
            this.addMsgHistoryToMsgCollection(login, messages);
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error(`Error getting messages [${type}]:`, error);
            }
        }
    }

    public countUnwrittenMsgs(login: String): Number {
        let counter = 0;
        counter = this.msgCollection.get(login)?.reduce((acc, msg) => {
            if (msg.getReadedStatus()) acc++;
            return acc;
        }, 0) ?? 0;
        return counter;
    }

    public async sendMsg(id: string, login: string, text: string) {
        if (!WSClient.isConnected()) return;

        const type = ServerEventType.MSG_SEND;
        const message = { id, type, payload: { message: { to: login, text } } };
        try {
            const response = await WSClient.sendWithResponse(type, message);
            if (!response.payload) return;
            const msg = response.payload.message;
            console.log("получено сообзене от сервера ", msg);
            this.addNewMsgToCollection(login, msg);

        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error(`Error getting messages [${type}]:`, error);
            }
        }
    }

    private addNewMsgToCollection(login: String, msg: Msg ) {
        console.log('отправляю сообщение в коллекцию', msg);
        const prevMsgs = this.msgCollection.get(login) ?? [];
        this.msgCollection.set(login, [...prevMsgs, new Message(msg)]);
    }

    private addMsgHistoryToMsgCollection(login: String, messages: Msg[]): void {
        const msgs: Message[] = messages.map((msg) => new Message(msg));
        this.msgCollection.set(login, msgs);
    }
}

const usersMessages = new UsersMessages();
export default usersMessages;

