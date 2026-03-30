import Message from "../components/message";
import { getMessageHistoryWithUser, markMessageAsRead, sendMsg, deleteMessage, editMessage } from '../api/messages-api';



class UsersMessages {
    msgsMap: Map<string, {
        sender: string,
        el: HTMLElement,
        statusMessageLabel: HTMLElement,
        editMessageLabel: HTMLElement,
        textBlock: HTMLElement,
    }>;

    constructor() {
        this.msgsMap = new Map();
    }

    public async addMessagesToCollection(login: string, id: string): Promise<Message[] | []> {
        this.msgsMap.clear();
        const msgs = await getMessageHistoryWithUser(login, id);
        for (const msg of msgs) {
            this.msgsMap.set(msg.getMessageId(), {
                sender: msg.from,
                el: msg.getElement(),
                statusMessageLabel: msg.getDeliveredLabel(),
                editMessageLabel: msg.getEditedLabel(),
                textBlock: msg.getMessageBlock(),
            });
        }
        return msgs;
    }

    public async addMsgToMsgCollection(id: string, login: string, text: string): Promise<HTMLElement | void> {
        const msg = await sendMsg(id, login, text);
        if (!msg) return;
        const messageId = msg.getMessageId();
        this.msgsMap.set(messageId, {
            sender: msg.from,
            el: msg.getElement(),
            statusMessageLabel: msg.getDeliveredLabel(),
            editMessageLabel: msg.getEditedLabel(),
            textBlock: msg.getMessageBlock(),
        });
        return this.msgsMap.get(messageId)?.el;
    }

    public addReceivedMsgToCollection(msg: Message): void {
        const login = msg.from;
        this.msgsMap.set(msg.getMessageId(), {
            sender: login,
            el: msg.getElement(),
            statusMessageLabel: msg.getDeliveredLabel(),
            editMessageLabel: msg.getEditedLabel(),
            textBlock: msg.getMessageBlock(),
        });
    }

    public async setAllMessagesFromInterlocutorAsRead(userId: string, interlocutor: string): Promise<void> {
        for (const [messageId, msg] of this.msgsMap.entries()) {
            if (!(msg.statusMessageLabel.textContent?.toLowerCase() === 'read') && msg.sender.toLowerCase() === interlocutor.toLowerCase()) {
                await markMessageAsRead(messageId, userId);
            }
        };

    }

    public async deleteMessage(messageId: string, byUser: boolean): Promise<boolean> {
        const userId = JSON.parse(sessionStorage.getItem('user') || '{}')?.id;
        if (!userId) return false;
        if (!byUser) {
            this.msgsMap.get(messageId)?.el.remove();
            this.msgsMap.delete(messageId);
            return true;
        }
        try {
            const result =  await deleteMessage(messageId, userId);
            if (result) {
                this.msgsMap.get(messageId)?.el.remove();
                this.msgsMap.delete(messageId);
            }
            return result;
        } catch (error) {
            console.error('Error deleting message:', error);
            return false;
        }
    }

    public getMsgById(messageId: string): {
        sender: string,
        el: HTMLElement,
        statusMessageLabel: HTMLElement,
        editMessageLabel: HTMLElement,
        textBlock: HTMLElement,
    } | undefined {
        return this.msgsMap.get(messageId);
    }

    public getMessagesCount(): number {
        return this.msgsMap.size;
    }

    public async editMessage(messageId: string, newText: string): Promise<boolean> {   
        const userId = JSON.parse(sessionStorage.getItem('user') || '{}')?.id;
        if (!userId) return false;
        await editMessage(messageId, userId, newText);
        const msg = this.msgsMap.get(messageId);
        if (!msg) return false;
        msg.editMessageLabel.textContent = 'edited';
        msg.textBlock.textContent = newText;
        return true;
    }
}

const usersMessages = new UsersMessages();
export default usersMessages;

