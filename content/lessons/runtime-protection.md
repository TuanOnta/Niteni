---
title: Runtime protection
status: draft
attack:
  - T1609
  - T1059.013
  - T1611
animation: runtime
sources:
  - name: Falco documentation
    url: https://falco.org/docs/
  - name: "Kubernetes: linux kernel security constraints"
    url: https://kubernetes.io/docs/concepts/security/linux-kernel-security-constraints/
  - name: "MITRE ATT&CK: Container Administration Command"
    url: https://attack.mitre.org/techniques/T1609/
---

Scans look at what might happen. Runtime protection looks at what is happening. In containers this works especially well, because each one should do only a single thing.

## You will be able to

- Explain what a sensor in the kernel can see
- Write down what is normal for a container
- Decide when a machine may act by itself

## One job, one pattern

A container for a web server starts one program. It listens on one port, reads some files and talks to one database. Everything else is strange: a shell, a package manager, a new program in `/tmp`, a connection to an unknown address.

That is the great chance of containers. On a laptop, anything can be normal. Here, normal fits on a page.

## Where the sensor sits

All containers of a node share its **kernel**, and every action of a program passes it. Sensors such as **Falco** or Tetragon use **eBPF**, a safe way to look at these calls from inside the kernel. They see each start of a process with its parent, its container and its image. Nothing has to be installed in the image itself.

## Stop before it happens

Watching is the second step. First take away what isn't needed:

- a **read-only** file system, so nobody can put new programs there
- **seccomp**, which allows only certain calls to the kernel
- **AppArmor** or **SELinux**, which limit files and rights
- no shell in the image at all

An attacker who gets in then stands in an empty room.

## Acting alone

Killing a container is cheap, because a fresh one starts at once. So here a machine may act by itself more often than on a laptop. Still, begin with alerts only, learn what is normal, and then allow it to act on the clearest rules. Save some evidence *before* you kill: the list of processes, the network connections, a copy of the changed files.

## What red does

Tries to look normal: uses programs that are already in the image, works only in memory, or hides in the platform's own tools. Or moves to the control plane, where the sensor in the node doesn't look. That is why you also need the audit log of the cluster.

## What blue sees

The most useful five rules: a shell in a container, a new program that is run, a package manager in production, reading of the service account token by an unusual process, and a write to a folder of the node.

## Practice

Take one application and write its normal behaviour on one page: programs, ports, folders, partners. Then write three rules that would raise an alert when something else happens. Which one could be wrong on the day of an update?

## Check yourself

**Why does runtime protection work better for containers than for laptops?**

- [ ] Containers have no weaknesses
- [x] A container does one job, so anything else stands out
- [ ] Laptops have no kernel

The smaller normal is, the clearer the exception.

**A sensor sees a shell in a web container. What should be saved before the container is ended?**

- [x] The processes, the connections and the changed files
- [ ] Nothing, the image is enough
- [ ] A screenshot of the dashboard

The image shows the clean state. What the attacker did exists only in the running container.

**What does a read-only file system prevent?**

- [ ] Reading secrets
- [ ] Every attack
- [x] Putting new programs into the container

It makes the next step harder. Reading and working in memory are still possible.
