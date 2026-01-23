import { Msg } from "../types/types";


export default class Message {
    id: string;
    from: string;
    to: string;
    text: string;
    datetime: number;
    status: {
         isDelivered: boolean,
         isReaded: boolean,
         isEdited: boolean};

        constructor(msg: Msg) {
            this.id = msg.id;
            this.from = msg.from;
            this.to = msg.to;
            this.text = msg.text;
            this.datetime = msg.datetime;
            this.status = msg.status;
        }

    public getReadedStatus(): Boolean {
        return this.status.isReaded;
    }


}