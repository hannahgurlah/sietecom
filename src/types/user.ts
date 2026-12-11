export const USER_ROLES = ['Admin', 'Manager', 'Viewer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface SystemUser {
  username: string;
  password: string;
  email: string;
  officeDivision: string;
  firstname: string;
  lastname: string;
  middlename: string;
  role: UserRole;
  canUpload: boolean;
}

export type PublicUser = Omit<SystemUser, 'password'>;

export function normalizeUserRole(
  role?: string | null,
  canUpload?: boolean,
  username?: string
): UserRole {
  if (role === 'Admin' || role === 'Manager' || role === 'Viewer') {
    return role;
  }
  if (username?.toLowerCase() === 'habasa') return 'Admin';
  return canUpload ? 'Manager' : 'Viewer';
}

export function toPublicUser(user: SystemUser): PublicUser {
  const { password: _password, ...rest } = user;
  const role = normalizeUserRole(rest.role, rest.canUpload, rest.username);
  return {
    ...rest,
    role,
    canUpload: role === 'Admin' || role === 'Manager',
  };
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

export function canUserManageUsers(user: PublicUser): boolean {
  return user.role === 'Admin';
}

export function canUserAddPaper(user: PublicUser): boolean {
  return user.role === 'Admin' || user.role === 'Manager';
}

export function canUserManagePaper(
  user: PublicUser,
  paper: { schoolDivisionOffice?: string; venue?: string }
): boolean {
  if (user.role === 'Admin') return true;
  if (user.role === 'Manager') {
    const paperSdo = (paper.schoolDivisionOffice || paper.venue || '')
      .trim()
      .toLowerCase();
    const userSdo = (user.officeDivision || '').trim().toLowerCase();
    return Boolean(userSdo && paperSdo === userSdo);
  }
  return false;
}
