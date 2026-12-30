---
title: Containers and Kubernetes
status: draft
attack:
  - T1610
  - T1609
  - T1613
animation: k8s
sources:
  - name: "Kubernetes: pod security standards"
    url: https://kubernetes.io/docs/concepts/security/pod-security-standards/
  - name: "OWASP: Kubernetes Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Kubernetes_Security_Cheat_Sheet.html
  - name: "NIST SP 800-190: Application container security guide"
    url: https://doi.org/10.6028/NIST.SP.800-190
---

Containers put a program and everything it needs into one parcel. Kubernetes runs thousands of these parcels. Both are quick to start and easy to leave wide open.

## You will be able to

- Explain image, container, pod and cluster
- List the settings that make a container dangerous
- Name the most important protections of a cluster

## From image to cluster

An **image** is the packed program. A **container** is a running copy of it: a normal process that sees only its own files and network. In Kubernetes, one or more containers form a **pod**. Many machines (**nodes**) form a **cluster**, and the **API server** is its brain. Whoever may tell the API server what to do owns the cluster.

## Building a good image

- Start from a small, known image. What isn't inside can't be attacked and needs no patch.
- Don't run as root.
- No secrets inside. Every layer can be read, even if a later one deletes the file.
- Scan it when you build it *and* again each day, because new weaknesses appear in old images.
- Refer to it by its digest, not by `latest`.

## Dangerous settings of a pod

| Setting | Gives |
| --- | --- |
| `privileged: true` | Nearly full control of the node |
| `hostPath` | Files of the node |
| `hostNetwork`, `hostPID` | The network or the processes of the node |
| Running as root | A much easier way out |

Kubernetes has three ready **Pod Security Standards**. Use *restricted* for everything, *baseline* where it isn't possible, and *privileged* only for the tools of the platform.

## Four things in the cluster

1. **Rights** (RBAC) for people and service accounts. Few may read secrets, and nobody is cluster administrator every day.
2. **Network policies.** Without them, every pod can talk to every other one.
3. **The token.** Each pod gets one to talk to the API. Turn it off where it isn't needed.
4. **The API server** isn't open to the internet.

## What red does

Gets into one container through a weakness in the application. Then looks for the token, asks the API what it may do, and tries to start a privileged pod. From there it owns the node.

## What blue sees

The audit log of Kubernetes shows who started, changed or *entered* a container (`exec`). In production, nobody should have to. A shell in a container that normally runs one program is worth an alert.

## Practice

Install a small local cluster, for example with kind or minikube. Start a pod, enter it, and look at the folder `/var/run/secrets/kubernetes.io/serviceaccount`. What could a stranger do with this file? Then turn it off for this pod.

## Check yourself

**A pod runs with privileged: true. What does this mean for the node?**

- [x] Whoever controls the pod nearly controls the node
- [ ] The pod is better protected
- [ ] Nothing, containers are separated

The setting takes away most of the walls. A few tools of the platform need it, applications never do.

**An image contained a password in layer 2, and layer 5 deletes the file. Is it gone?**

- [ ] Yes
- [x] No, layer 2 can still be read
- [ ] Only after a scan

Images consist of layers that everyone can unpack. Change the password, and build again without it.

**Two applications in one cluster must not reach each other. What do you need?**

- [ ] Two names
- [ ] Two images
- [x] Network policies

By default, every pod reaches every other. A name doesn't change that.
