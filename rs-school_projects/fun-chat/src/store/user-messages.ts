import Message from "../components/message";
import {getMessageHistoryWithUser, sendMsg } from '../api/messages-api';



class UsersMessages {
    msgCollection: Map<string, Message[]>;

    constructor() {
        this.msgCollection = new Map();
    }

    //завести отдельно counter для непрочитанных сообщений, чтобы не перебирать каждый раз всю коллекцию при открытии чата - срабатывает каждый раз при получении от вебсокета нового сообщения, если чат с отправителем этого сообщения не открыт, то увеличиваем счетчик на 1, если открыт - сбрасываем счетчик в 0 и помечаем все сообщения от этого отправителя как прочитанные, то есть проверка должно быть на то, кто текущий interlocutor, причем при удалении, если сообщение не прочитано тоже срабатывает счетчик 
//use interlocutor's login
    public async addMessagesToCollection(login: string, id: string): Promise<Message[] | []> {
        const msgs = await getMessageHistoryWithUser(login, id);
        this.msgCollection.set(login, msgs);
        return this.msgCollection.get(login) ?? [];
    }

    public countUnwrittenMsgs(interlocutorLogin: string): number {
        let counter = 0;
        counter = this.msgCollection.get(interlocutorLogin)?.reduce((acc, msg) => {
            if (!msg.getReadedStatus() && msg.from === interlocutorLogin) acc++;
            return acc;
        }, 0) ?? 0;
        return counter;
    }

    public async addMsgToMsgCollection(id: string, login: string, text: string): Promise<HTMLElement | void> {
        const msg = await sendMsg(id, login, text);
        const prevMsgs = this.msgCollection.get(login) ?? [];
        if(!msg) return;
        this.msgCollection.set(login, [...prevMsgs, new Message(msg)]);
        return new Message(msg).getElement();
    }

    public addReceivedMsgToCollection(msg: Message): void {
        const login = msg.from;
        const prevMsgs = this.msgCollection.get(login) ?? [];
        this.msgCollection.set(login, [...prevMsgs, msg]);
}
}

const usersMessages = new UsersMessages();
export default usersMessages;

