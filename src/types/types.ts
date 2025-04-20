export enum ServerEventType {
    USER_LOGIN = 'USER_LOGIN',
    USER_LOGOUT = 'USER_LOGOUT',
    NEW_MESSAGE = 'NEW_MESSAGE',
    USER_JOINED = 'USER_JOINED',
    USER_LEFT = 'USER_LEFT',
    USERS_LIST = 'USERS_LIST',
    ERROR = 'ERROR',
}

export type SessionData = {
    id: string;
    login: string;
};

export type Payload = {
    user: {
        login: string;
        isLogined: boolean;
    };
};

export interface Message<Payload> {
    id: string | null;
    type: ServerEventType;
    payload: Payload;
}

export interface ErrorMessage<ErrorPayload> {
    id: string | null;
    type: ServerEventType;
    payload: ErrorPayload;
}

export interface ErrorPayload {
    error: string;
}
