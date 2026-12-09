/* eslint-disable no-console */
import 'dotenv/config';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { faker } from '@faker-js/faker';

import { Alerts } from '../data/models/alert.js';
import { Runbooks } from '../data/models/runbook.js';
import { AuditLogs } from '../data/models/audit_logs.js';
import { IncidentTimelines, type ItimelineEntry } from '../data/models/indicent_timelines.js';

import {
    AlertSourcesEnum,
    IncidentEventTypeEnum,
    OrgRoleEnum,
    RunbookStepTypeEnum,
    SystemRoleEnum
} from '../types/common.js';

import {
    PrismaClient,
    ServiceTier,
    OrgRole,
    SystemRole,
    Severity,
    IncidentStatus
} from '../data/models/prisma/generated/prisma-client-auth/index.js';
import { TOrgMember } from '../data/data.types.js';

const prismaClient = new PrismaClient();

const hashValue = (value: string) =>
    crypto.createHash('sha256').update(value).digest('hex');

const CONFIG = {
    EXTRA_USERS: 12,
    ORGS: 3,
    SERVICES_PER_ORG: 4,
    INCIDENTS_PER_SERVICE: 5,
    AUDIT_LOGS: 25
};

const alertSources = Object.values(AlertSourcesEnum);

function generatePolymorphicPayload(source: string) {
    switch(source) {
        case 'DATADOG':
            return {
                monitorId: faker.number.int({ min: 100000, max: 999999 }),
                metric: faker.helpers.arrayElement([
                    'postgres.connections.active',
                    'system.cpu.user',
                    'redis.memory.used'
                ]),
                value: faker.number.float({
                    min: 85,
                    max: 99.9,
                    fractionDigits: 1
                }),
                threshold: 80,
                tags: [
                    'env:prod',
                    `region:${faker.helpers.arrayElement([
                        'ap-south-1',
                        'us-east-1'
                    ])}`
                ]
            };
        case 'SENTRY':
            return {
                exception: faker.helpers.arrayElement([
                    'TypeError',
                    'JsonWebTokenError',
                    'TimeoutError'
                ]),
                message: faker.hacker.phrase(),
                stacktrace: [
                    `handleRequest (server.ts:${faker.number.int({
                        min: 20,
                        max: 200
                    })})`,
                    `executeQuery (db.ts:${faker.number.int({
                        min: 10,
                        max: 90
                    })})`
                ],
                release: `v${faker.system.semver()}`
            };
        default:
            return {
                event: faker.hacker.phrase(),
                value: faker.number.int({ min: 1, max: 100 }),
                environment: 'production'
            };
    }
};

async function main() {
    const startTime = Date.now();

    if(!process.env.MONGODB_URL) {
        throw new Error('MONGODB_URL is missing');
    }
    await mongoose.connect(process.env.MONGODB_URL);
    await prismaClient.$connect();

    console.log('Cleaning existing data...');
    await prismaClient.incident.deleteMany();
    await prismaClient.onCallSchedule.deleteMany();
    await prismaClient.orgMember.deleteMany();
    await prismaClient.refreshToken.deleteMany();
    await prismaClient.service.deleteMany();
    await prismaClient.organisation.deleteMany();
    await prismaClient.user.deleteMany();

    await Promise.all([
        Alerts.deleteMany({}),
        Runbooks.deleteMany({}),
        AuditLogs.deleteMany({}),
        IncidentTimelines.deleteMany({}),
    ]);

    const superAdminId = crypto.randomUUID();
    const aliceId = crypto.randomUUID();

    const users = [
        {
            id: superAdminId,
            name: 'Platform Super Admin',
            email: 'superadmin@platform.dev',
            passwordHash: hashValue('SuperSecret123!'),
            systemRole: SystemRole.SUPER_ADMIN,
            isActive: true
        },
        {
            id: aliceId,
            name: 'Alice Sharma',
            email: 'alice@respo.dev',
            passwordHash: hashValue('Password123!'),
            systemRole: SystemRole.USER,
            isActive: true
        },
        ...Array.from({ length: CONFIG.EXTRA_USERS }, (_, index) => ({
            id: crypto.randomUUID(),
            name: faker.person.fullName(),
            email: `user${index + 1}@example.test`,
            passwordHash: hashValue(`Password12${index}!`),
            systemRole: SystemRole.USER,
            isActive: faker.datatype.boolean({ probability: 0.9 })
        }))
    ];

    
    const regularUsers = users.filter((user) => user.systemRole === SystemRole.USER);
    const refreshTokens = regularUsers
        .slice(0, Math.ceil(regularUsers.length / 2))
        .map((user) => ({
            userId: user.id,
            tokenHash: hashValue(
                `refresh_${user.id}_${faker.string.alphanumeric(12)}`,
            ),
            expiresAt: faker.date.soon({ days: 3 })
        }));

    const organisationData = Array.from(
        { length: CONFIG.ORGS },
        (_, index) => {
            const name = index === 0 ? 'Respo' : faker.company.name();

            const slug = index === 0 ? 'respo'
                : `${faker.helpers.slugify(name).toLowerCase()}-${faker.string.alphanumeric(4).toLowerCase()}`;

            return {
                name,
                slug,
                monthlyAlertQuota: faker.helpers.arrayElement([
                    1000,
                    5000,
                    10000
                ]),
                isSuspended: false
            };
        }
    );
    
    await prismaClient.user.createMany({ data: users });
    await prismaClient.refreshToken.createMany({ data: refreshTokens });
    await prismaClient.organisation.createMany({ data: organisationData });

    const organisations = await prismaClient.organisation.findMany({
        where: {
            slug: {
                in: organisationData.map((org) => org.slug)
            }
        }
    });

    const organisationBySlug = new Map(organisations.map((org) => [org.slug, org]));

    const orgUsersById = new Map<number, typeof regularUsers>();
    const orgMembers: TOrgMember[] = [];
    for(const [index, orgData] of organisationData.entries()) {
        const org = organisationBySlug.get(orgData.slug);

        if(!org) {
            throw new Error(`Organisation not found: ${orgData.slug}`);
        }

        const orgUserPool = index === 0
                ? [ regularUsers[0], ...faker.helpers.arrayElements(regularUsers.slice(1), 5) ]
                : faker.helpers.arrayElements(regularUsers, 5);
        orgUsersById.set(org.id, orgUserPool);

        orgUserPool.forEach((user, userIndex) => {
            orgMembers.push({
                orgId: org.id,
                userId: user.id,
                role: userIndex === 0 ? OrgRole.OWNER : userIndex === 1
                            ? OrgRole.ADMIN : faker.helpers.arrayElement([
                                OrgRole.RESPONDER,
                                OrgRole.RESPONDER,
                                OrgRole.VIEWER
                            ])
            });
        });
    }

    const serviceData = [];
    for(const org of organisations) {
        for(let index = 0; index < CONFIG.SERVICES_PER_ORG; index++) {
            const serviceName = `${faker.hacker.noun()}-${faker.helpers.arrayElement([
                'api',
                'worker',
                'gateway',
                'sync'
            ])}`;
            
            const serviceSlug = `${org.slug}-${serviceName.toLowerCase().replace(/[^a-z0-9-]/g, '')}-${index}`;
            
            serviceData.push({
                orgId: org.id,
                name: serviceName,
                slug: serviceSlug,
                tier: faker.helpers.arrayElement([
                    ServiceTier.CRITICAL,
                    ServiceTier.STANDARD,
                    ServiceTier.INTERNAL
                ]),
                slaResponseMins: faker.helpers.arrayElement([10, 15, 30])
            });
        }
    }

    await prismaClient.orgMember.createMany({ data: orgMembers });
    await prismaClient.service.createMany({ data: serviceData });
    
    const services = await prismaClient.service.findMany({
        where: {
            slug: {
                in: serviceData.map((service) => service.slug)
            }
        }
    });

    const schedules = [];
    const now = Date.now();
    const oneHourAgo = new Date(now - 60 * 60 * 1000);
    const in24Hours = new Date(now + 24 * 60 * 60 * 1000);
    for(const service of services) {
        const org = organisations.find((item) => item.id === service.orgId);

        if(!org) {
            throw new Error(`Organisation missing for service ${service.id}`);
        }

        const orgUserPool = orgUsersById.get(org.id);
        if(!orgUserPool || orgUserPool.length < 2) {
            throw new Error(`Invalid user pool for organisation ${org.id}`);
        }

        const [primaryUser, secondaryUser] = faker.helpers.arrayElements(orgUserPool, 2);

        schedules.push(
            {
                serviceId: service.id,
                userId: primaryUser.id,
                priorityLevel: 1,
                shiftStart: oneHourAgo,
                shiftEnd: in24Hours
            },
            {
                serviceId: service.id,
                userId: secondaryUser.id,
                priorityLevel: 2,
                shiftStart: oneHourAgo,
                shiftEnd: in24Hours
            }
        );
    }

    await prismaClient.onCallSchedule.createMany({ data: schedules });

    const runbooks = [];
    const rawAlerts = [];
    const incidentData = [];
    const pendingTimelines = [];

    for(const service of services) {
        const org = organisations.find((item) => item.id === service.orgId);

        if(!org) {
            throw new Error(`Organisation missing for service ${service.id}`);
        }

        const orgUserPool = orgUsersById.get(org.id);
        if(!orgUserPool || orgUserPool.length < 2) {
            throw new Error(`Invalid user pool for organisation ${org.id}`);
        }

        const [primaryUser] = faker.helpers.arrayElements(orgUserPool, 2);

        runbooks.push({
            orgId: org.id,
            serviceId: service.id,
            name: `${service.name} Recovery Playbook`,
            triggerSeverities: ['SEV1', 'SEV2'],
            steps: [
                {
                    order: 1,
                    title: 'Verify Health Endpoint',
                    stepType: RunbookStepTypeEnum.HTTP_CHECK,
                    config: {
                        url: `https://${org.slug}.internal/${service.slug}/health`,
                        expectedStatus: 200
                    }
                },
                {
                    order: 2,
                    title: 'Approve Container Restart',
                    stepType: RunbookStepTypeEnum.MANUAL_APPROVAL,
                    config: {
                        message: `The health check for ${service.slug} failed. Approve restarting the production container?`,
                        requiredRole: 'ADMIN',
                        timeoutMinutes: 15
                    }
                },
                {
                    order: 3,
                    title: 'Restart Unhealthy Container',
                    stepType: RunbookStepTypeEnum.SHELL_COMMAND,
                    config: {
                        host: `${service.slug}-prod-01`,
                        command: `kubectl rollout restart deploy/${service.slug}`
                    }
                }
            ]
        });

        for(let index = 0; index < CONFIG.INCIDENTS_PER_SERVICE; index++) {
            const mongoAlertId = new mongoose.Types.ObjectId();
            const source = faker.helpers.arrayElement(alertSources);
            const fingerprint = `${service.slug}:${faker.helpers.arrayElement([
                'db-timeout',
                'oom-kill',
                '5xx-spike',
                'jwt-error'
            ])}`;

            const status = faker.helpers.arrayElement([
                IncidentStatus.TRIGGERED,
                IncidentStatus.ACKNOWLEDGED,
                IncidentStatus.MITIGATED,
                IncidentStatus.RESOLVED,
                IncidentStatus.ESCALATED
            ]);

            const triggeredAt = faker.date.recent({ days: 7 });

            const acknowledgedAt = status !== IncidentStatus.TRIGGERED
                    ? new Date(triggeredAt.getTime() + faker.number.int({ min: 2, max: 20 }) * 60 * 1000)
                    : null;

            const resolvedAt = status === IncidentStatus.RESOLVED && acknowledgedAt
                    ? new Date(acknowledgedAt.getTime() + faker.number.int({ min: 10, max: 90 }) * 60 * 1000)
                    : null;

            rawAlerts.push({
                _id: mongoAlertId,
                orgId: org.id,
                serviceSlug: service.slug,
                source,
                fingerprint,
                rawPayload: generatePolymorphicPayload(source),
                ingestedAt: triggeredAt
            });

            incidentData.push({
                orgId: org.id,
                serviceId: service.id,
                assigneeId: primaryUser.id,
                mongoAlertId: mongoAlertId.toString(),
                fingerprint,
                title: `${source} alert on ${service.name}: ${faker.hacker.phrase()}`,
                severity: faker.helpers.arrayElement([
                    Severity.SEV1,
                    Severity.SEV2,
                    Severity.SEV3,
                    Severity.SEV4
                ]),
                status,
                triggeredAt,
                acknowledgedAt,
                resolvedAt
            });

            const entries: ItimelineEntry[] = [
                {
                    type: IncidentEventTypeEnum.TRIGGERED,
                    actorUserId: null,
                    message: `Incident triggered via ${source}. Assigned to ${primaryUser.name}.`,
                    metadata: {
                        rawAlertId: mongoAlertId.toString()
                    },
                    createdAt: triggeredAt,
                    updatedAt: triggeredAt
                }
            ];

            if(acknowledgedAt) {
                entries.push({
                    type: IncidentEventTypeEnum.ACKNOWLEDGED,
                    actorUserId: primaryUser.id,
                    message: `Acknowledged by ${primaryUser.name}.`,
                    metadata: null,
                    createdAt: acknowledgedAt,
                    updatedAt: acknowledgedAt
                });
            }

            if(status === IncidentStatus.ESCALATED) {
                entries.push({
                    type: IncidentEventTypeEnum.ESCALATED,
                    actorUserId: primaryUser.id,
                    message: 'Incident escalated.',
                    metadata: null,
                    createdAt: acknowledgedAt!,
                    updatedAt: acknowledgedAt!
                });
            }

            if(status === IncidentStatus.MITIGATED) {
                const mitigatedAt = new Date(acknowledgedAt!.getTime() + faker.number.int({ min: 5, max: 30 }) * 60 * 1000);

                entries.push({
                    type: IncidentEventTypeEnum.MITIGATED,
                    actorUserId: primaryUser.id,
                    message: 'Incident mitigated.',
                    metadata: null,
                    createdAt: mitigatedAt,
                    updatedAt: mitigatedAt
                });
            }

            if(resolvedAt) {
                entries.push({
                    type: IncidentEventTypeEnum.RESOLVED,
                    actorUserId: primaryUser.id,
                    message: 'Incident marked as resolved.',
                    metadata: null,
                    createdAt: resolvedAt,
                    updatedAt: resolvedAt
                });
            }

            pendingTimelines.push({
                mongoAlertId: mongoAlertId.toString(),
                orgId: org.id,
                entries
            });
        }
    }

    await prismaClient.incident.createMany({ data: incidentData });

    const createdIncidents = await prismaClient.incident.findMany({
        where: {
            mongoAlertId: {
                in: incidentData.map((incident) => incident.mongoAlertId)
            }
        },
        select: {
            id: true,
            mongoAlertId: true
        }
    });

    const incidentIdByAlertId = new Map(
        createdIncidents.map((incident) => [
            incident.mongoAlertId,
            incident.id
        ])
    );

    const timelines = pendingTimelines.map((timeline) => {
        const incidentId = incidentIdByAlertId.get(timeline.mongoAlertId);

        if(incidentId === undefined) {
            throw new Error(`Incident not found for alert ${timeline.mongoAlertId}`);
        }

        return {
            incidentId,
            orgId: timeline.orgId,
            entries: timeline.entries
        };
    });


    const auditLogs = [];
    const respoOrg = organisations.find((org) => org.slug === 'respo');
    if(!respoOrg) {
        throw new Error('Respo organisation not found');
    }

    const RespoService = services.find((service) => service.orgId === respoOrg.id);
    if(!RespoService) {
        throw new Error('Respo service not found');
    }

    for(let index = 0; index < CONFIG.AUDIT_LOGS; index++) {
        const isSuperAdmin = index % 2 === 0;

        const targetOrg = isSuperAdmin
            ? faker.helpers.arrayElement(organisations)
            : respoOrg;

        auditLogs.push({
            orgId: targetOrg.id,
            actorUserId: isSuperAdmin ? superAdminId : aliceId,
            actorSystemRole: isSuperAdmin
                ? SystemRoleEnum.SUPER_ADMIN
                : SystemRoleEnum.USER,
            actorOrgRole: isSuperAdmin ? null : OrgRoleEnum.OWNER,
            action: isSuperAdmin
                ? 'ORG_QUOTA_UPDATED'
                : 'SERVICE_SLA_UPDATED',
            targetResource: isSuperAdmin
                ? {
                      type: 'ORGANIZATION',
                      id: String(targetOrg.id),
                  }
                : {
                      type: 'SERVICE',
                      id: String(RespoService.id),
                  },
            diff: isSuperAdmin
                ? {
                      before: { monthlyAlertQuota: 1000 },
                      after: {
                          monthlyAlertQuota: targetOrg.monthlyAlertQuota,
                      },
                  }
                : {
                      before: { slaResponseMins: 30 },
                      after: { slaResponseMins: 15 },
                  },
            requestContext: {
                id: crypto.randomUUID(),
                userAgent: 'VSCode-REST-Client',
            },
            createdAt: faker.date.recent({ days: 14 })
        });
    }

    await Promise.all([
        Alerts.insertMany(rawAlerts),
        Runbooks.insertMany(runbooks),
        IncidentTimelines.insertMany(timelines),
        AuditLogs.insertMany(auditLogs)
    ]);

    console.log(`Bulk seed finished in ${Date.now() - startTime}ms:`);
    console.log(`- PostgreSQL: ${users.length} users, ${organisations.length} organisations, ${services.length} services, ${incidentData.length} incidents`);
    console.log(`- MongoDB: ${rawAlerts.length} alerts, ${timelines.length} timelines, ${runbooks.length} runbooks, ${auditLogs.length} audit logs`);
}

main()
    .catch((error) => {
        console.error('Fake Data Failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prismaClient.$disconnect();
        await mongoose.disconnect();
    });