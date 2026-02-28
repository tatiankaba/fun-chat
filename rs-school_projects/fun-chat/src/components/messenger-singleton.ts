import Messenger from "./messenger";

let instance: Messenger | null = null;

export function getMessenger(): Messenger {
  if (!instance) {
    instance = new Messenger();
  }
  return instance;
}