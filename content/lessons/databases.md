---
title: Databases
status: draft
attack:
  - T1213.006
  - T1190
animation: sqli
sources:
  - name: "OWASP: Database Security cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html
  - name: "OWASP: SQL Injection Prevention cheat sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
  - name: "MITRE ATT&CK: Databases"
    url: https://attack.mitre.org/techniques/T1213/006/
---

Nearly everything worth stealing lives in a database: customers, orders, passwords, payments. You don't have to be an administrator to protect one, but you should know how it decides who may read what.

## You will be able to

- Explain tables, rows and queries
- Say why an application should never use the administrator's account
- List what to check on any database

## Tables and questions

A **relational database** keeps data in tables. A table has columns, such as `name` and `email`, and one row for each customer. Applications ask questions in **SQL**:

```sql
SELECT name, email FROM customers WHERE country = 'ID';
```

Other databases store whole documents, simple pairs of a key and a value, or connections between people. The words differ, but the same questions remain: who may connect, from where, and what may they do?

## Accounts and permissions

A database has its own accounts, apart from those of the operating system. Each account gets permissions with commands such as `GRANT SELECT ON orders TO report_reader;`.

The most common mistake is also the most expensive one: the web application signs in as the owner of everything. One mistake in one page then opens every table. Better is an account that may do exactly what the page needs. A search page needs to read products. It never needs to delete customers.

## What red does

- **Injection:** text from a visitor becomes a part of a query. The lesson on injection explains it.
- **Open doors:** databases that listen to the whole internet, sometimes without a password. Search engines for devices list them within hours.
- **Default accounts:** a password that was never changed since the installation.
- **Copies:** last year's backup on a file share is easier to take than today's database.

## What blue sees

Turn on logging of failed sign-ins, of new accounts and permissions, and of reading very many rows. An application asks the same kinds of questions all day. A `SELECT` of a whole table at three in the morning, from an account that normally reads one row at a time, stands out.

## What to check

1. Only the application's servers can reach the database port.
2. Every application has its own account, with only the rights it needs.
3. Passwords of people are stored as slow hashes, never as text.
4. The connection is encrypted, and so are the disks and backups.
5. Someone has restored a backup recently, and it worked.

## Practice

Install SQLite, or use any lab database, and create a table with three invented customers. Write a query that finds one of them. Then list which rights a page that shows a customer's own address would need, and which it must not have.

## Check yourself

**A product page connects to the database as its owner. What is the main danger?**

- [ ] The page becomes slower
- [x] One mistake in the page can open or destroy every table
- [ ] Backups stop working

The rights of the account decide how bad a mistake can get. An account that may only read products can't leak customers.

**Which of these is the best sign of data being copied?**

- [ ] Many short queries for one row each, during the day
- [x] One query that returns every customer, from an account that usually reads one
- [ ] A failed sign-in once a month

Look for a change in how much is read, by whom and when. Reading one row at a time is what applications do all day.

**Why do attackers like backups?**

- [x] They hold the same data and are often less protected
- [ ] They are always encrypted
- [ ] They can't be deleted

A copy on a file share has none of the checks of the database. Protect copies like the original, and know where they are.
