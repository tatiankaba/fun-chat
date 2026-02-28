import UserList from './user-list';

let instance: UserList | null = null;

export function getUserList(): UserList {
  if (!instance) {
    instance = new UserList();
  }
  return instance;
}