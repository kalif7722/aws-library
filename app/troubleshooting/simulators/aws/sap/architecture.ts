import {
  createInitialAwsLabState,
  evaluateAwsDatabaseConnectivity,
  getAwsDnsRecords,
  getAwsLoadBalancers,
  evaluateAwsTargetGroupHealth,
  getAwsInstances,
  type AwsLabState,
} from "../engine";

const targetGroupId = "tg-payments-api";
const databaseId = "orders-prod";
const secondaryInstanceId = "i-0c382c49dea937014";

export function createSapArchitecture(): AwsLabState {
  const account = createInitialAwsLabState();
  const primary = {
    ...account.instance,
    name: "payments-api-a",
    availabilityZone: "eu-west-1a",
    tags: { ...account.instance.tags, Name: "payments-api-a" },
  };
  const secondary = {
    ...primary,
    id: secondaryInstanceId,
    name: "payments-api-b",
    privateIp: "10.20.3.24",
    subnetId: "subnet-0aa1234567890abcd",
    availabilityZone: "eu-west-1b",
    tags: { ...primary.tags, Name: "payments-api-b" },
  };
  return {
    ...account,
    instance: primary,
    instances: [primary, secondary],
    loadBalancers: account.loadBalancers?.map(alb => ({ ...alb, name: "payments-public-alb" })),
    targetGroups: account.targetGroups?.map(group => group.id === targetGroupId
      ? { ...group, targetInstanceIds: [primary.id, secondary.id] }
      : group),
    networkAcl: [...account.networkAcl, {
      direction: "inbound", ruleNumber: 120, protocol: "TCP", ports: "5432",
      source: "10.20.0.0/16", action: "allow",
    }],
  };
}

export function inspectSapArchitecture(account: AwsLabState) {
  const group = account.targetGroups?.find(item => item.id === targetGroupId);
  const targets = getAwsInstances(account).filter(instance => group?.targetInstanceIds.includes(instance.id));
  const checks = targets.map(target => {
    const scoped = {
      ...account,
      targetGroups: account.targetGroups?.map(item => item.id === targetGroupId
        ? { ...item, targetInstanceIds: [target.id] }
        : item),
    };
    return {
      target,
      healthy: evaluateAwsTargetGroupHealth(scoped, targetGroupId).healthy,
      database: evaluateAwsDatabaseConnectivity(account, target.id, databaseId).healthy,
    };
  });
  const record = getAwsDnsRecords(account).find(item => item.id === "record-api");
  const dns = !!record?.enabled && record.targetResourceType === "load-balancer" &&
    getAwsLoadBalancers(account).some(alb => alb.id === record.targetResourceId &&
      alb.state === "active" && alb.listeners.some(listener => listener.targetGroupId === targetGroupId));
  const serving = checks.filter(check => check.healthy && check.database);
  return {
    group,
    checks,
    dns,
    available: dns && serving.length > 0,
    redundant: dns && new Set(serving.map(({ target }) => target.availabilityZone)).size >= 2,
  };
}
