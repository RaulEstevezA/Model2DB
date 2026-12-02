# Model2DB

Model2DB turns a data model into a database design you review before any code is written, and then writes that code: the SQL schema or its migration, the collections, keys or tables of a NoSQL database, or the models of your ORM with their migration. Everything happens on your side, in the browser: what you paste or open is never sent anywhere, and code is analyzed, never run.

**Try it online:** [raulesteveza.github.io/tools/Model2DB](https://raulesteveza.github.io/tools/Model2DB/)

```text
Paste or open the models  →  Review the proposed design  →  Choose the database or ORM  →  Copy the schema
```

## What it does

1. **Reads the models** in any supported format, or receives them from Mapper. It detects the format and what the input already says about persistence: `@Id`, `@ManyToOne`, `@Column(length = 80)`, `unique=True`, `[MaxLength]`, `@relation`, `@db.VarChar`… A declared fact is taken as it is.
2. **Proposes a design** for one of four kinds of database: relational (the SQL engines), documents (MongoDB, Couchbase), key-value (Redis) or wide-column (Cassandra, ScyllaDB):
   - which models get their own table, collection or keys, and which only live inside others;
   - the primary key: a field that looks like one, or a new key (integer, UUID or ObjectId);
   - how each field holding another model is stored: a foreign key, columns in the same table (`address_city`), a child table, a join table, a JSON or array column, an embedded document or a reference, a Redis set of keys, a user-defined type or a table partitioned by the owner's key;
   - lists and maps of plain values, enums (CHECK, native type or lookup table), unique columns and indexes.
3. **Says how sure it is and why.** Every proposal has a confidence (exact, high, likely, review, conflict) and a reason in plain words: "“id” is named like an identifier", "“Address” has no key: it is a value that belongs to this model".
4. **Never decides an ambiguity.** "Is `email` unique?" or "which field identifies a product when none is called `id`?" wait for you, listed at the top of the design. Until you decide, the result leaves a `TODO` where the decision goes.
5. **Asks how the data is read.** The fields alone do not say how the application filters and orders the rows, and that decides the indexes. Each stored model lists its queries: rows filtered by some fields and ordered by others, ascending or descending. Where a model points to an owner and has a creation date (`Post.userId` and `createdAt`), "by `userId`, newest first" is proposed and waits for review. Each query becomes an index on the filter and then the order (`(user_id, created_at DESC)`), a compound index in MongoDB and Couchbase, a search with a sortable field in Redis, or a table of its own in Cassandra and ScyllaDB. An index the key or another index already serves is not added, and a note asks to check them against the real queries and data.
6. **Lets you change everything:** any decision, the table and column names, a column's type (`VARCHAR(80)`), indexes, queries, fields or models left out; with undo, redo and reset.
7. **Writes the result** for the chosen output, always in step with the design, with notes where the output cannot store something exactly as designed.

## Outputs

| Group | Outputs | Migration |
|---|---|---|
| SQL | PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle Database | The script itself |
| | Flyway, Liquibase (the script of any of the six engines) | Flyway and Liquibase (with rollback) |
| Documents | MongoDB (`mongosh` script: collections with `$jsonSchema` validators and indexes) | |
| | Couchbase (SQL++: collections and indexes) | |
| Key-value | Redis (the keys described, and the search indexes for `redis-cli`) | |
| Wide-column | Cassandra, ScyllaDB (CQL: keyspace, user-defined types, tables, a table per query and indexes) | |
| Python | Django ORM, SQLAlchemy, SQLModel, Tortoise ORM | Django and Alembic |
| | PyMongo, MongoEngine, Beanie | |
| TypeScript / JavaScript | Prisma, TypeORM, Sequelize, Drizzle ORM | TypeORM and Sequelize |
| | Mongoose | |
| Java / Kotlin | JPA (Jakarta Persistence), Hibernate, Spring Data JPA | Flyway |
| | Spring Data MongoDB | |
| C# | Entity Framework Core (entities and `DbContext`) | |
| PHP | Laravel Eloquent, Doctrine ORM | Laravel and Doctrine Migrations |

An ORM, Flyway and Liquibase write for the database engine you choose (types, migrations and connection settings depend on it). The other options are the table names (plural, singular or as the model), the column names (`snake_case` or as the field) and the type of texts without a length.

Each output was checked with the real tool: the SQL, the Flyway and Liquibase migrations, and the MongoDB, Couchbase, Redis, Cassandra and ScyllaDB scripts run on real servers, the Python and TypeScript models load in their libraries and create their schema, the migrations apply, the Java, C# and PHP classes compile or validate against Hibernate, Spring Data, EF Core and Doctrine, and Prisma validates its schema on every engine it supports.

## Inputs

| | |
|---|---|
| Code | TypeScript (also Zod schemas), JavaScript, Python, Java, C#, Kotlin, Dart, Swift, Go, Rust, PHP, Scala |
| Schemas | JSON Schema, OpenAPI / Swagger, GraphQL, Protocol Buffers, Smithy, Prisma, model schema (Api2Class, Mapper) |
| Example documents | JSON, YAML, XML, CSV |

The parsers are the same as Mapper's: Model2DB reads everything Mapper reads and everything Api2Class writes.

## Work with other tools

- **From Mapper:** "Open in Model2DB" opens the target model of a mapping in Model2DB as it is, ready to design its database. In the desktop version, Mapper exports it as a file, which **Open** reads.
- **To DB2CRUD:** "Continue in DB2CRUD" passes the project to DB2CRUD, which writes the repositories and services of the database. In the desktop version, save the project and open it in DB2CRUD.
- **Projects:** "Save project" downloads the model, your decisions for each kind of database and the output settings; "Open project" continues later. "Remember in this browser" keeps the work there only, until you delete it. If you leave the page without downloading the code and without remembering it, Model2DB warns you first.

The formats are documented in [docs/interoperability.md](docs/interoperability.md).

## Versions

| | Web | Desktop |
|---|---|---|
| Technology | React + TypeScript + Vite | Python + PySide6 |
| Runs in | The browser | Installable application (Windows, macOS, Linux) |
| Documentation | This README and [docs/](./docs) | [desktop/README_en.md](./desktop/README_en.md) |
| Status | Published: [raulesteveza.github.io/tools/Model2DB](https://raulesteveza.github.io/tools/Model2DB/) | [Download](./desktop/README_en.md#download) (built and checked on macOS) |

## Shared behavior

The two versions are written separately (TypeScript and Python), but **they behave the same**: the [`shared/`](./shared/README.md) folder holds the test cases that define what each part of the core must do, from reading every input format to the design proposals, edits, project files and the exact files every output writes for every example. The web and desktop tests read the same files, so a difference in either version makes its tests fail.

## Development

The web version is in [`web/`](./web): React, TypeScript and Vite, without component libraries; its look follows the shared design of the portfolio and the other tools.

```bash
cd web
npm install
npm run dev      # development server
npm run check    # types, lint, format and tests
npm run build    # production build in web/dist
```

The tests cover the parsers, the design proposals and edits, the physical schemas, every output (snapshots of the four examples), project files, the shared cases and the main interface flows.

The desktop version is in [`desktop/`](./desktop): see [desktop/README_en.md](./desktop/README_en.md#run-locally) to run it, test it and build the executable.

## Repository structure

```
web/                     Web version (React + TypeScript + Vite)
  src/core/              Logic without interface: model, parsers, design, physical schema, outputs, projects
  src/components/        React interface
desktop/                 Desktop version (Python + PySide6)
  model2db/core/         The same logic as web/src/core/, in Python
shared/                  Behavior common to both versions
  test-cases/            Calls of the core and the files every output writes
docs/                    Technical documentation and images
```

## Documentation

| Document | Content |
|---|---|
| [architecture.md](docs/architecture.md) | Stages, folders and principles |
| [design.md](docs/design.md) | Decisions, confidence, how proposals are made and how they become tables or collections |
| [outputs.md](docs/outputs.md) | What each output writes, its options and notes |
| [interoperability.md](docs/interoperability.md) | Handoff from Mapper and project files |
| [adding-an-output.md](docs/adding-an-output.md) | Step by step for a new output or a new kind of database |
| [decisions.md](docs/decisions.md) | Design decisions and their reasons |

## Suggestions

Ideas for improvements, bugs or a database you would like Model2DB to write for: write to [contact.raulesteveza@gmail.com](mailto:contact.raulesteveza@gmail.com).

## Developer

**Raul Estevez**

- [Personal Website](https://raulesteveza.github.io/)
- [LinkedIn Profile](https://www.linkedin.com/in/raulesteveza/)

## License

[MIT](./LICENSE)
