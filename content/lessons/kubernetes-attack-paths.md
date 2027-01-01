---
title: Kubernetes attack paths
status: draft
attack:
  - T1098.006
  - T1610
  - T1552.007
film: kubernetes-attack-paths
sources:
  - name: "Kubernetes: rbac good practices"
    url: https://kubernetes.io/docs/concepts/security/rbac-good-practices/
  - name: "MITRE ATT&CK: Additional Container Cluster Roles"
    url: https://attack.mitre.org/techniques/T1098/006/
  - name: "Kubernetes: audit"
    url: https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/
  - name: "MITRE ATT&CK: Deploy Container"
    url: https://attack.mitre.org/techniques/T1610/
  - name: "MITRE ATT&CK: Container API"
    url: https://attack.mitre.org/techniques/T1552/007/
---

A thumbnail worker asks the cluster for a database Secret. The request carries a valid service account token. Why did an image processor have permission to read database credentials?

## You will be able to

- Explain what a stolen service account token represents
- Trace the risks of Pod creation and Secret access
- Distinguish an API request from admission and execution

## How the cluster decides

A Pod groups containers that run together. A service account gives a workload an identity. Kubernetes can provide a short-lived token to a Pod that needs the API. The API checks the token and decides what the identity may do.

Role-based access control groups allowed actions into roles. A binding connects a role to users or service accounts. Pay attention to the verb, resource and namespace. A cluster-wide binding can extend a useful local permission to unrelated teams.

## What red does

An attacker inside a compromised workload may steal a mounted token. While valid for its intended audience, it can represent the workload to the API. Requests may therefore carry the expected account name even when the program making them has changed.

Secrets hold sensitive values. Permission to get one named Secret differs from permission to list a collection. A list response can include the contents of many Secrets. A readable encoding provides no protection against an authorised reader.

Permission to create Pods carries indirect power. A new workload may use a different service account or receive a Secret as a mounted file. A privileged Pod can also gain broad access to the underlying machine. Admission policy can reject dangerous settings even after the caller passes the permission check.

## What blue sees

Where API auditing is enabled, compare user.username, sourceIPs, verb, objectRef, responseStatus.code and auditID. Check the namespace and service account against the expected workload. Metadata-level records can show a successful request without copying a Secret into logs.

For Pod creation, compare the admitted specification with the approved image, service account, volumes and security settings. Check scheduling and container start records. An accepted Pod can remain pending. A mounted Secret may be delivered without a direct read by the workload identity.

Disable unnecessary token mounting, narrow bindings, separate workloads by trust and enforce restricted admission rules. Review any new grant that lets a worker create other workloads.

## Practice

In a training trace, a service account receives a denial for a Secret read. A Pod creation succeeds but the Pod remains pending. Identify which actions occurred and which data exposure remains unproven. Add a later container start and reassess.

## Check yourself

**Why investigate a list permission for Secrets?**

- [ ] It always requires a second approval
- [ ] It reveals only a count
- [x] Results may include sensitive values

The collection itself can contain the data.

**What can stop a privileged Pod after authorisation?**

- [x] An admission policy
- [ ] The image name
- [ ] An audit log alone

Admission examines the proposed workload.

**What does a successful creation response establish?**

- [x] The API accepted the object
- [ ] The container read a file
- [ ] The process completed

Scheduling and execution have separate evidence.
