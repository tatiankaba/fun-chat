import InformationView from '../views/information-view';
import clearWorkSpace from './clear-workspace';
import AuthorizationView from '../views/authorization-view';
import ChatView from '../views/chat-view';

export default function render(page: string): void {
    clearWorkSpace();
    switch (page) {
        case '/about': {
            new InformationView();
            break;
        }
        case '/chat': {
            new ChatView();
            break;
        }
        case '/login': {
            new AuthorizationView();
            break;
        }
        default: {
            console.warn(`Нет обработчика для маршрута: ${page}`);
            break;
        }
    }
}
