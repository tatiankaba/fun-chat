export enum ServerEventType {
    USER_LOGIN = 'USER_LOGIN',
    USER_LOGOUT = 'USER_LOGOUT',
    NEW_MESSAGE = 'NEW_MESSAGE',
    USER_JOINED = 'USER_JOINED',
    USER_LEFT = 'USER_LEFT',
    USERS_LIST = 'USERS_LIST',
    ERROR = 'ERROR',
}

export interface Message<Payload> {
    id: string | null;
    type: ServerEventType;
    payload: Payload;
}
