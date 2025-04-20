import render from './render-ui';

class Router {
    constructor() {
        window.addEventListener('popstate', this.handleRouteChange.bind(this));
        window.addEventListener('DOMContentLoaded', this.handleRouteChange.bind(this));
    }

    public navigate(path: string): void {
        //здесь пишем авторизован или нет ша path === /login isAuthorized   history.pushState(null, null, location.href);
        //если нет то переходим на логин и также с main
        history.pushState({}, '', path);
        this.handleRouteChange();
    }

    public handleRouteChange(): void {
        const path = window.location.hash.slice(1);
        render(path);
    }
}

export const router = new Router();
