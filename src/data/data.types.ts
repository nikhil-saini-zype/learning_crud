import { OrgRole } from './models/prisma/generated/prisma-client-auth/index.js';

export type TOrgMember = {
    userId: string;
    orgId: number;
    role: OrgRole;
}