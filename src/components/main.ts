import './main.css';
import UserList from './user-list';

const cssStyles = {
    MAIN: 'main',
};

export default class Main {
    #element: HTMLElement;
    #userList: UserList;

    constructor() {
        this.#userList = new UserList();
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.MAIN);
        this.#element.append(this.#userList.getElement());
    }

    public getElement(): HTMLElement {
        return this.#element;
    }
}
