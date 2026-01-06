import render from './render-ui';
import isAuthorized from './is-authorized';

class Router {
    constructor() {
        window.addEventListener('popstate', this.handleRouteChange.bind(this));
        window.addEventListener('DOMContentLoaded', this.handleRouteChange.bind(this));
    }

    public navigate(path: string): void {
        history.pushState({}, '', path);
        this.handleRouteChange();
    }

    public handleRouteChange(): void {
        let path = window.location.hash.slice(1);
        if (path === '/login' && isAuthorized()) {
            history.pushState({}, '', '#/chat');
            path = window.location.hash.slice(1);
        }
        if (path === '/chat' && !isAuthorized()) {
            history.pushState({}, '', '#/login');
            path = window.location.hash.slice(1);
        }
        render(path);
    }
}

export const router = new Router();
