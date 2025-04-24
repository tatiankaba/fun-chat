export type EventsMap = {
    [event: string]: unknown[];
};

export type Callback<T> = (data: Message<keyof Payload>) => void;

export enum ServerEventType {
    USER_LOGIN = 'USER_LOGIN',
    USER_LOGOUT = 'USER_LOGOUT',
    USER_EXTERNAL_LOGOUT = 'USER_EXTERNAL_LOGOUT',
    USER_ACTIVE = 'USER_ACTIVE',
    USER_INACTIVE = 'USER_INACTIVE',
    MSG_SEND = 'MSG_SEND',
    ERROR = 'ERROR',
    MSG_FROM_USER = 'MSG_FROM_USER',
    MSG_READ = 'MSG_READ',
    MSG_DELETE = 'MSG_DELETE',
    MSG_EDIT = 'MSG_EDIT',
    USER_EXTERNAL_LOGIN = 'USER_EXTERNAL_LOGIN',
}

export type SessionData = {
    id: string;
    login: string;
};

export type AuthorizationRequest = {
    user: {
        login: string;
        password: string;
    };
};

export type AuthorizationResponse = {
    user: {
        login: string;
        isLogined: boolean;
    };
};

export type UserType = {
    login: string;
    isLogined: boolean;
};

export type UsersResponse = {
    users: UserType[];
};

export type MessageRequest = {
    message: {
        to: string;
        text: string;
    };
};

export type MessageResponse = {
    message: {
        id: string;
        from: string;
        to: string;
        text: string;
        datetime: number;
        status: {
            isDelivered: boolean;
            isReaded: boolean;
            isEdited: boolean;
        };
    };
};

export type MessagesRequest = {
    user: {
        login: string;
    };
};

export type MessagesResponse = {
    messages: [];
};

export type MessageReadRequest = {
    message: {
        id: string;
    };
};

export type MessageReadResponse = {
    message: {
        id: string;
        status: {
            isReaded: boolean;
        };
    };
};

export type MessageDeleteRequest = {
    message: {
        id: string;
    };
};

export type MessageDeleteResponse = {
    message: {
        id: string;
        status: {
            isDeleted: boolean;
        };
    };
};

export type MessageEditRequest = {
    message: {
        id: string;
        text: string;
    };
};

export type MessageEditResponse = {
    message: {
        id: string;
        text: string;
        status: {
            isEdited: boolean;
        };
    };
};

export type ErrorPayload = {
    error: string;
};

export type PayloadRequest =
    | AuthorizationRequest
    | MessageRequest
    | MessagesRequest
    | MessageReadRequest
    | MessageDeleteRequest
    | MessageEditRequest;

export type PayloadResponse =
    | ErrorPayload
    | MessageEditResponse
    | MessageDeleteResponse
    | MessageReadResponse
    | MessageResponse
    | UsersResponse;

export type Payload = PayloadRequest | PayloadResponse;

export type Message<Payload> = {
    id: string | null;
    type: ServerEventType;
    payload: Payload | null;
};
