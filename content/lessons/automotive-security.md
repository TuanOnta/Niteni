---
title: Automotive security
status: draft
animation: car
sources:
  - name: "UNECE: regulation 155 on vehicle cyber security"
    url: https://unece.org/transport/documents/2021/03/standards/un-regulation-no-155-cyber-security-and-cyber-security
  - name: "OWASP: Automotive Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Automotive_Security_Cheat_Sheet.html
---

A modern car is a network of dozens of computers on wheels, with a mobile phone built in. It lives for fifteen years, and a mistake in it can hurt people. That makes it a special case.

## You will be able to

- Draw the ways into a car
- Explain why the network inside is so trusting
- Say what makers have to prove today

## The network inside

The small computers for brakes, doors and lights talk over shared lines, mostly a system called **CAN**. Each message says what it is about, but not **who sent it**. Every device on the line hears everything and can send everything. In the 1980s that was fine, because nobody else was there.

Today, a radio with internet hangs on the same car. So a **gateway** separates the networks: entertainment here, brakes there, and only a few checked messages in between. Newer cars also add a short proof to important messages, which shows that they are genuine.

## Ways in

| Way | From where | How many cars |
| --- | --- | --- |
| Cloud of the maker and app | Anywhere | **All of them** |
| Mobile connection, Wi-Fi, Bluetooth | Near, or anywhere | Many |
| Wireless key | A few metres | One |
| Plug for the workshop | Inside the car | One |
| Lines behind a lamp | At the car | One |

The first line is the most important, and it has little to do with cars. It is a normal web application with a normal mistake: it doesn't check whether the car belongs to the customer.

## Thieves

They seldom need the internet. With two devices, they make the signal of a key in the hallway longer, until the car believes that it is near. Or they reach a line behind a lamp and send "the key is here". Newer keys measure the *time* that the signal needs, and that can't be made shorter.

## What makers must show

For new types of cars, many countries follow rules of the United Nations. Rule 155 asks for a **system to manage cyber security** during the whole life of the car: know the risks, also those of suppliers, watch, and react. Its sister, rule 156, is about safe updates. Without both, there is no permission to sell the car there.

## Testing

Only in a workshop or on a closed ground, with wheels off the floor and a way to cut the power. **Never on a public road**, and never with someone inside who doesn't know about it. Report weaknesses to the maker first. This lesson leaves out messages that move something.

## What blue sees

One car sees little. The maker sees many: the same strange message in 200 cars, or orders from one account to many cars.

## Your data

A car knows where you live, whom you call and how you drive. If you sell it or give back a rental car, delete your phone and your addresses from it, and end its connection to your account.

## Practice

Look into the settings of a car that you use. Which phones are saved there? Which app can reach it, and who else has access to that account? Delete what isn't yours or no longer needed.

## Check yourself

**Which weakness would reach the most cars at once?**

- [ ] An open plug in the car
- [ ] A copied key
- [x] A missing check in the cloud of the maker

The cloud knows every car. One mistake there works from anywhere, and for all of them.

**Why does the network inside a car believe every message?**

- [x] Messages there have no sender, and nobody foreign was expected
- [ ] The computers are too fast
- [ ] The law demands it

It was built for a closed car. That is why the gateway and the new proofs are needed today.

**You find a weakness in the brakes of your car. What do you do?**

- [ ] Test it on the motorway
- [x] Stop, write it down, and report it to the maker
- [ ] Publish it at once

There, people are at risk. The maker needs time to repair it in every car before others know about it.
