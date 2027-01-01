---
title: Container escape
status: draft
attack:
  - T1611
film: container-escape
sources:
  - name: "NIST SP 800-190: Application container security guide"
    url: https://doi.org/10.6028/NIST.SP.800-190
  - name: "MITRE ATT&CK: Escape to Host"
    url: https://attack.mitre.org/techniques/T1611/
  - name: "Docker: security"
    url: https://docs.docker.com/engine/security/
---

A file on a server changes while a container processes a picture. The writer appears inside the container. Did a process break out, or did the server give it access to that file?

## You will be able to

- Explain which boundaries a container shares with its host
- Distinguish dangerous configuration from a kernel flaw
- Trace a host change to a workload and its runtime settings

## What is separate?

Containers on a typical Linux host use the same kernel. Namespaces give processes different views of resources such as files and network interfaces. Capabilities divide some powerful operations into smaller permissions. Other controls limit which system operations a process may request.

The runtime starts containers and sets these boundaries. An image describes what ships with the program. The same image can have very different access on two hosts because the runtime settings differ.

## What red does

**Privileged mode** grants broad capabilities and device access and relaxes several normal restrictions. A compromised workload may then affect parts of the machine that ordinary application code should never control.

A **runtime socket** is a communication endpoint for managing containers. An attacker with access to a powerful management service can cause that service to perform actions under its own authority. The rights of the service and its authorisation checks determine the impact.

A **host mount** makes part of the host's storage visible inside the container. With write permission an attacker can affect files used outside the workload. A read-only mount can still disclose private data. Both paths may name the same underlying file.

A **kernel flaw** can break an isolation guarantee even when the intended settings are narrow. This has a different cause from sharing a directory deliberately. A suspicious crash alone cannot establish an escape.

## What blue sees

Record the container ID, image digest, host, start time and runtime configuration. Compare privileged status, added capabilities, device grants and mount source, destination and write mode against the approved deployment.

Join host file events to the writer's process ID and workload group at that time. Check runtime audit records for unexpected management requests, new workloads and changed mounts. An action performed by the runtime may name the daemon as the writer. Look for its caller.

Keep management sockets separate from application workloads. Limit mounts to dedicated paths, remove unnecessary privileges and keep kernels and runtimes updated.

## Practice

On a training diagram, label one folder inside the container and its corresponding host directory. Compare an allowed output write with a change outside every recorded mount. Identify the extra process and runtime evidence needed before reporting an escape.

## Check yourself

**Why can the same image carry different risks?**

- [x] Deployment settings grant different host access
- [ ] A digest grants administrator rights
- [ ] Every container has its own kernel

The runtime supplies much of the isolation.

**What can a read-only mount expose?**

- [ ] Only file dates
- [ ] Permission to replace the host kernel
- [x] Sensitive file contents

Preventing writes still allows reads.

**A host file changed through an approved writable mount. What follows?**

- [x] The shared path can explain the change
- [ ] A kernel flaw is certain
- [ ] A new host process must exist

Investigate the scope of the grant before inferring an escape.
