import WSClient from "../socket/websocket";
import { AuthorizationRequest, AuthorizationResponse, ErrorPayload, MessageType, ServerEventType } from "../types/types";

export async function loginUser(userId: string, login: string, password: string): Promise<ErrorPayload | AuthorizationResponse | undefined > {

    if (!WSClient.isConnected()) return;

    const type = ServerEventType.USER_LOGIN;
       const message: MessageType<AuthorizationRequest> = {
                        id: userId,
                        type,
                        payload: {
                            user: {
                                login,
                                password,
                            },
                        },
                    };
                     const response = await WSClient.sendWithResponse(ServerEventType.USER_LOGIN, message)
if (!response.payload) return;                
return response.payload;
        };
