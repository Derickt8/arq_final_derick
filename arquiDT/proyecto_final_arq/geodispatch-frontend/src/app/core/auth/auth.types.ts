export interface SignInCredentials {
    identification: string;
    alias: string;
    password: string;
}

export interface SessionUser {
    id: string;
    sub: string;
    username: string;
    name: string;
    firstName: string;
    lastName: string;
    email?: string;
    birthday?: string;
    identification: string;
    phoneNumber?: string;
    idUserManager?: string | null;
    avatar?: string;
    status?: string;
    company?: Record<string, unknown>;
}
export interface SessionAddress {
    id?: string;
    idUser?: string;
    user?: string;
    fullName?: string;
    streetAddress?: string;
    secondaryAddress?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    phone?: string;
    isDefault?: boolean;
    status?: string;
}

export interface SessionApplication {
    id: string;
    alias: string;
    name: string;
    settings?: Record<string, unknown>;
}

export interface SessionRole {
    id: string;
    name: string;
    description?: string;
}

export interface SessionMenuModule {
    id: string;
    name: string;
    alias: string;
}

export interface SessionMenuItem {
    id: string;
    idModule: string;
    module: SessionMenuModule;
    label: string;
    alias: string;
    action: string[];
    idParentMenu: string | null;
    children: SessionMenuItem[];
}

export interface SessionData {
    user: SessionUser;
    application: SessionApplication;
    role: SessionRole;
    menu: SessionMenuItem[];
    address: SessionAddress;
}

export interface SignInResponse {
    accessToken: string;
    user: SessionUser;
    application: SessionApplication;
    role: SessionRole;
    menu: SessionMenuItem[];
    address: SessionAddress;
}

export interface JwtPayload {
    exp?: number;
}