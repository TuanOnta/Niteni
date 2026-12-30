---
title: Payment systems
status: draft
attack:
  - T1056.003
  - T1195.002
  - T1657
  - T1059.007
animation: pay
sources:
  - name: PCI Security Standards Council
    url: https://www.pcisecuritystandards.org/
  - name: "OWASP: Third Party Payment Gateway Integration cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Payment_Gateway_Integration_Cheat_Sheet.html
  - name: "OWASP: Transaction Authorization cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html
---

Where money moves, attackers don't need long explanations. The best protection is simple: don't have what they are looking for. A shop that never sees a card number can't lose one.

## You will be able to

- Explain why shops should never touch card data
- Protect a payment page against foreign scripts
- Find the mistakes in logic that cost money

## Don't have it

The card companies have a common standard, **PCI DSS**. It is long. But nearly everything in it applies only to systems that **touch** card data. So keep this part tiny:

- The field for the card comes directly from a payment provider, in a frame of its own.
- You get back a **token**, a replacement that works only for you.
- You never store the number. The three digits from the back may not be stored by anyone after the payment, not even encrypted.

## The script at the till

Attackers often don't break into the shop itself. They change a **script** that the payment page loads: a chat window, statistics, a font. It reads along while the customer types. The payment works, so nobody notices anything for weeks.

What helps:

1. **As few scripts as possible** on this page. Statistics have no business there.
2. **A list** of each script: what for, who approved it? The standard asks for that by now.
3. **A policy** (Content Security Policy) that says where scripts may come from and where data may go.
4. **An alert** when the page changes.

## Cards with a chip

A magnetic strip always says the same thing, so it can be copied. The chip calculates a **new proof for every payment**. That is why fraud moved to the internet, where there is no chip. There, a second question from the bank helps, for example in its app. It should show the amount and the recipient, or people confirm the wrong thing.

## Mistakes in logic

No virus scanner finds these:

- The price comes from the browser and can be changed.
- The shop believes the message "paid", without checking its signature.
- The same message arrives twice, and the goods leave twice.
- A refund goes to another card, or is larger than the payment.
- A voucher works again if you click quickly.

So: the server calculates the amount. Every message from the provider is checked for signature and amount. Each payment has a number that works only once. And in the evening, a program **compares** what was sent with what was paid.

## What red does

Tests stolen numbers with tiny amounts in small shops. Buys gift cards, because they are quickly turned into money. Looks for the refund function.

## What blue sees

Many small payments with different cards from one device. A new address that the payment page talks to. Refunds without a purchase before them.

## Practice

Open the payment page of a shop without buying anything, and look in the network tab of the developer tools at which foreign addresses it loads scripts from. Which of them would you remove from this page?

## Check yourself

**What is the best protection for card numbers?**

- [ ] A very long key
- [x] The shop never gets them
- [ ] A second database

What isn't there can't be stolen. The provider is made for it, and is checked every year.

**The payment provider sends the message "paid". What do you do before you send the goods?**

- [ ] Nothing, the message is enough
- [ ] Call the customer
- [x] Check the signature, the amount, and whether the number was used before

Anyone can send a message to your address. Only these three checks make it a payment.

**Payments work, but banks report fraud with your customers' cards. Where do you look first?**

- [x] At the scripts on the payment page
- [ ] At the password of the database
- [ ] At the prices

A script that reads along disturbs nothing. Compare the page with the approved state.
