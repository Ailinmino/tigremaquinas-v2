import type { User } from "../entities/user";
import type { UserRole } from "../enums";

export interface CreateUserInput {
    name: string;
    email: string;
    password: string;
    role: UserRole;
}

export interface UpdateUserInput {
    id: number;
    expectedVersion: number;
    name?: string;
    email?: string;
    role?: UserRole;
}

export interface DeactivateUserInput {
    id: number;
    expectedVersion: number;
}

export interface ResetUserPasswordInput {
    id: number;
    expectedVersion: number;
    newPassword: string;
}

export interface UserFilters {
    search?: string;
    role?: UserRole;
    isActive?: boolean;
}

export type UserDto = Pick<
    User,
    | "id"
    | "name"
    | "email"
    | "role"
    | "isActive"
    | "version"
> & {
    lastLoginAt: string | null;
    createdAt: string;
    updatedAt: string;
};
