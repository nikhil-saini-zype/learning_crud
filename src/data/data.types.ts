import { OrgRole, SystemRole } from './models/prisma/generated/prisma-client-auth/index.js';

export type TOrgMember = {
    userId: string;
    orgId: number;
    role: OrgRole;
}

export type TPrismaUser = {
    id?: string;
    name: string;
    email: String;
    systemRole: SystemRole;
    isActive: Boolean;
    createdAt: Date;
    updatedAt: Date;
}

export enum RequestHeadersEnum {
    USER_AGENT= 'user-agent',
    HOST = 'host'
}