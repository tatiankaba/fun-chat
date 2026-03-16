export type EventsMap = {
    // ===== AUTH =====
    [ServerEventType.USER_LOGIN]: MessageType<AuthorizationResponse>;
    [ServerEventType.USER_LOGOUT]: MessageType<null>;
    [ServerEventType.USER_EXTERNAL_LOGIN]: MessageType<AuthorizationResponse>;
    [ServerEventType.USER_EXTERNAL_LOGOUT]: MessageType<AuthorizationResponse>;

    //   ===== USER STATUS =====
    [ServerEventType.USER_ACTIVE]: MessageType<UsersResponse>;
    [ServerEventType.USER_INACTIVE]: MessageType<UsersResponse>;

    // ===== MESSAGES =====
    [ServerEventType.MSG_SEND]: MessageType<MessageResponse>;
    [ServerEventType.MSG_FROM_USER]: MessageType<MessageHistoryResponse>;
    [ServerEventType.MSG_COUNT_NOT_READED_FROM_USER]: MessageType<{ count: number }>;
    [ServerEventType.MSG_READ]: MessageType<MessageReadResponse>;
    [ServerEventType.MSG_DELETE]: MessageType<MessageDeleteResponse>;
    [ServerEventType.MSG_EDIT]: MessageType<MessageEditResponse>;
    [ServerEventType.MSG_DELIVER]: MessageType<MessageDeliverResponse>;



    // ===== ERRORS =====
    [ServerEventType.ERROR]: MessageType<ErrorPayload>;

    // ===== LOCAL UI EVENTS =====
    [LocalEventTypes.USER_CHOOSE_INTERLOCUTOR]: MessageType<{ login: string }>;
};

export type Callback<T> = (data: T) => void;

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
    MSG_COUNT_NOT_READED_FROM_USER = "MSG_COUNT_NOT_READED_FROM_USER",
    MSG_DELIVER = "MSG_DELIVER",
}

export enum LocalEventTypes {
    USER_CHOOSE_INTERLOCUTOR = 'user_choose_interlocutor',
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

export type Msg = {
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

export type MessageResponse = {
    message: Msg;
};

export type MessagesRequest = {
    user: {
        login: string;
    };
};

export type MessageHistoryResponse = {
    messages: Msg[];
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

export type MessageDeliverResponse = {
    message: {
        id: string;
        status: {
            isDelivered: boolean;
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
    | MessageHistoryResponse
    | MessageEditResponse
    | MessageDeleteResponse
    | MessageReadResponse
    | MessageResponse
    |MessageDeliverResponse
    | UsersResponse
    | UserType
    | { count: number };

export type Payload = PayloadRequest | PayloadResponse;

export type MessageType<Payload> = {
    id: string | null;
    type: ServerEventType | LocalEventTypes;
    payload: Payload | null;
};
