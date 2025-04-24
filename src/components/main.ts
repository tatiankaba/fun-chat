import './main.css';
import UserList from './user-list';
import Messenger from './messenger';

const cssStyles = {
    MAIN: 'main',
};

export default class Main {
    #element: HTMLElement;
    #userList: UserList;
    #messenger: Messenger;

    constructor() {
        this.#messenger = new Messenger();
        this.#userList = new UserList();
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.MAIN);
        this.#element.append(this.#userList.getElement(), this.#messenger.getElement());
    }

    public getElement(): HTMLElement {
        return this.#element;
    }
}
