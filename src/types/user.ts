export interface SystemUser {
  username: string;
  password: string;
  email: string;
  officeDivision: string;
  firstname: string;
  lastname: string;
  middlename: string;
  canUpload: boolean;
}

export type PublicUser = Omit<SystemUser, 'password'>;

export function toPublicUser(user: SystemUser): PublicUser {
  const { password: _password, ...rest } = user;
  return rest;
}

export function formatFullName(user: {
  firstname: string;
  middlename: string;
  lastname: string;
}): string {
  return [user.firstname, user.middlename, user.lastname]
    .filter((part) => part && part.trim().length > 0)
    .join(' ');
}
