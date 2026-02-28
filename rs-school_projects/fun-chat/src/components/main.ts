import './main.css';
import { getUserList } from './user-list-singleton';
import { getMessenger} from './messenger-singleton';

const cssStyles = {
    MAIN: 'main',
};

export default class Main {
    #element: HTMLElement;
     #userList = getUserList(); 
    #messenger = getMessenger();

    constructor() {
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.MAIN);
        this.#element.append(this.#userList.getElement(), this.#messenger.getElement());
    }

    public getElement(): HTMLElement {
        return this.#element;
    }
}
