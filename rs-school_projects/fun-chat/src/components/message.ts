import { Msg } from "../types/types";
import "./message.css";
import LoginForm from "./login-form";

const cssStyles = {
    MESSAGE: 'message',
    MESSAGE_FROM_USER: 'message-from-user',
    MESSAGE_TO_USER: 'message-to-user',
};


export default class Message {
    id: string;
    from: string;
    to: string;
    text: string;
    datetime: number;
    status: {
         isDelivered: boolean,
         isReaded: boolean,
         isEdited: boolean};
    #element: HTMLElement;

        constructor(msg: Msg) {
            this.#element = document.createElement('div');
            this.id = msg.id;
            this.from = msg.from;
            this.to = msg.to;
            this.text = msg.text;
            this.datetime = msg.datetime;
            this.status = msg.status;
        }

    public getReadedStatus(): Boolean {
        return this.status.isReaded;
    }

    public getElement(): HTMLElement { 
        this.#element.classList.add(cssStyles.MESSAGE);
        const currentUserLogin = JSON.parse(sessionStorage.getItem('user') || '{}')?.login;
        this.#element.classList.add(this.setClassForMessageElement(currentUserLogin ?? ''));
        this.#element.textContent = this.text;
        return this.#element;   
    }

    public setClassForMessageElement(currentUserLogin: string) {
        if (this.from.toLowerCase() === currentUserLogin.toLowerCase()) {
            return cssStyles.MESSAGE_FROM_USER;
        } else {
            return cssStyles.MESSAGE_TO_USER;
        }
    };
}
