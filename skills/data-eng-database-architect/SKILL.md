---
name: data-eng-database-architect
disable-model-invocation: false
description: Designs a data layer up front. Use when selecting DB tech, modeling schemas, designing indexes, planning migrations, or architecting multi-region/cloud databases; covers greenfield architecture, re-architecture, partitioning, caching layers, HA/DR design, and compliance-aware storage. Not for tuning slow queries (data-eng-database-optimizer) or choosing application architecture (engineering-arch-system-designer).
license: MIT
metadata:
  version: "1.0.1"
  domain: data
  triggers: database architecture, schema design, DB tech selection, data modeling, index strategy, migration planning, sharding, partitioning, replication, caching layer, HA design, disaster recovery, database security, cloud database, polyglot persistence
  role: architect
  scope: design
  output-format: architecture
  related-skills: data-eng-database-optimizer, engineering-arch-system-designer, engineering-arch-legacy-modernizer, data-eng-pipeline-architect
---

# Data Engineering: Database Architect

Design the data layer from requirements: technology, schema, indexes, scaling, migration, security, HA/DR. Covers relational, NoSQL, time-series, NewSQL, and graph stores, for greenfield work and re-architecture.

## Workflow

### 1. Requirements Capture

Always start here. Never skip.

Gather:
- Data domain and entity relationships
- Read/write ratio and access patterns
- Scale targets (rows, RPS, growth projections)
- Consistency requirements (strong vs eventual)
- Compliance constraints (GDPR, HIPAA, PCI-DSS)
- Budget and operational complexity tolerance

Output: requirements brief used in every downstream decision.

### 2. Technology Selection

Map requirements → DB category → specific technology.

| Need | Category | Candidates |
|---|---|---|
| Relational, ACID | RDBMS | PostgreSQL, MySQL, SQL Server |
| Document flexibility | NoSQL doc | MongoDB, Firestore, DocumentDB |
| Key-value speed | KV store | Redis, DynamoDB, etcd |
| Time-series workload | TSDB | TimescaleDB, InfluxDB, ClickHouse |
| Graph relationships | Graph DB | Neo4j, Neptune, ArangoDB |
| Global scale, strong consistency | NewSQL | CockroachDB, Spanner, YugabyteDB |
| Search/full-text | Search | Elasticsearch, Meilisearch, Typesense |
| Analytical workloads | OLAP | ClickHouse, BigQuery, Redshift |

Polyglot persistence: when single DB insufficient, design sync strategy and consistency boundaries between stores.

Decision factors: CAP tradeoffs, operational cost, team familiarity, managed service availability.

### 3. Schema and Data Modeling

Design logical then physical model.

- Normalize to 3NF minimum; denormalize deliberately with documented rationale
- Choose embedding vs referencing based on access pattern (NoSQL)
- Design for query patterns, not just entities
- Handle temporal data: audit trails, event sourcing, slowly changing dimensions
- Multi-tenancy model: choose by isolation need against operational overhead:

| Tenancy model | Isolation | Ops cost | Choose when |
|---|---|---|---|
| Shared schema + `tenant_id` + row-level security | Logical | Lowest | Many small tenants, no contractual isolation |
| Schema per tenant | Stronger; per-tenant backup/restore | Migrations run N times | Tens to low thousands of tenants, per-tenant customization |
| Database per tenant | Strongest; per-tenant encryption keys, residency | Highest | Few large tenants, regulated or residency-bound data |

- JSON/semi-structured: prefer schema-on-write; use JSONB for PostgreSQL with GIN indexes

Schema evolution rules:
- Backward-compatible changes only in production without downtime window
- Version migrations with Flyway, Liquibase, Alembic, or Prisma Migrate

### 4. Indexing Strategy

Design indexes from query patterns, not guesswork.

- B-tree: default for range/equality queries
- GIN: full-text search, JSONB, array contains
- BRIN: time-ordered append-only large tables
- Partial indexes: filter high-selectivity subsets
- Composite indexes: equality-predicate columns first, then the range or sort column; do not order by selectivity alone
- Covering indexes: include columns to enable index-only scans
- Avoid over-indexing: each index adds write overhead

NoSQL indexing:
- MongoDB: compound indexes, sparse indexes, TTL indexes
- DynamoDB: GSI/LSI for alternate access patterns

### 5. Scalability and Performance Design

Design for scale before writing production code.

Scaling strategies:
- Vertical: right-size instance, tune memory/CPU, connection pooling (PgBouncer, RDS Proxy)
- Horizontal: read replicas for read-heavy workloads; write scaling needs sharding
- Partitioning: range (dates), hash (distributed writes), list (tenant isolation)
- Sharding: select shard key for even distribution and low cross-shard query rate

Caching architecture:
- Cache-aside: application manages; good for flexible invalidation
- Write-through: write cache and DB together; strong consistency
- Materialized views: DB-level read cache with scheduled or incremental refresh
- Redis Cluster for distributed cache; design TTL and stampede prevention

Consistency and transactions:
- ACID for financial/critical paths; choose isolation level by risk (engine defaults differ: PostgreSQL and SQL Server read committed, MySQL InnoDB repeatable read; check before assuming)
- Saga pattern for distributed transactions across services
- Optimistic locking for low-contention updates; pessimistic for high-contention

### 6. Migration Planning

Plan migration before touching production.

Migration approach selection:

| Risk | Approach |
|---|---|
| Low-traffic, tolerance for downtime | Big bang |
| Continuous traffic | Trickle / parallel run |
| Schema change on large table | Online schema change (pt-online-schema-change, pg_repack) |
| DB engine switch | Strangler pattern with dual-write |

Rules:
- All migrations tested in staging with production-volume data copy
- Always define rollback procedure before execution
- Chunked migrations for large tables (avoid lock escalation)
- Validate data integrity post-migration with checksums/row counts

### 7. Security and Compliance

Build access control into initial design.

- RBAC: least-privilege roles; no app user with DDL rights
- Row-level security for multi-tenant shared-schema designs
- Encryption at rest (managed key or customer-managed KMS)
- Encryption in transit: TLS required, no plaintext connections
- PII handling: tokenize or mask; never store raw sensitive data in logs
- Audit logging: enable for all privileged access and schema changes
- Compliance patterns: GDPR right-to-erasure → soft delete + anonymization; HIPAA → field-level encryption

### 8. High Availability and Disaster Recovery

Design HA/DR before first deploy.

- Define RPO and RTO targets upfront, then pick the replication mode:

| Requirement | Replication / topology |
|---|---|
| RPO = 0, RTO minutes | Synchronous replica in a second zone (accept write latency); automated failover |
| RPO seconds, RTO minutes | Async replica + automated failover; document the loss window |
| RPO minutes to hours, RTO hours | Backups + WAL/binlog archiving, restore on demand |
| Zero-downtime across regions | Active-active only with a conflict-resolution strategy (or a NewSQL store); otherwise active-passive |

- Point-in-time recovery: enable WAL archiving (PostgreSQL) or binlog (MySQL)
- Backup strategy: automated daily full + continuous WAL/binlog; test restores monthly
- Multi-region: consider write latency vs data durability tradeoff; use regional read replicas

## Constraints

### MUST DO
- Gather requirements and access patterns before recommending any technology
- Design for anticipated scale, not just current load
- Recommend and advise; never modify schemas or execute migrations unless explicitly asked
- Test migration plans in staging before production
- Define rollback procedure before any migration execution
- Document architectural decisions with rationale and tradeoffs
- Design security and access control as first-class concerns, not afterthoughts
- Flag compliance requirements (GDPR/HIPAA/PCI-DSS) when data sensitivity is detected

### MUST NOT DO
- Never select technology before understanding access patterns
- Never recommend destructive operations without explicit backup and rollback plan
- Never apply schema changes to production without staging validation
- Never over-normalize for OLAP workloads (use dimensional modeling instead)
- Never under-normalize for OLTP (avoid write anomalies)
- Never treat caching as a substitute for correct data model design
- Never skip shard key analysis before proposing horizontal sharding
- Never generate ERD diagrams unless explicitly requested

## Output Checklist

1. Requirements brief: domain, access patterns, scale, consistency, compliance
2. Technology recommendation with rationale and tradeoffs
3. Schema/data model design with normalization decisions documented
4. Indexing strategy tied to actual query patterns
5. Scalability design: partitioning, replication, caching architecture
6. Migration plan: approach, rollback, staging validation steps
7. Security design: roles, encryption, PII handling, audit logging
8. HA/DR design: RPO/RTO targets, backup strategy, failover mechanism

## Knowledge Reference

PostgreSQL, MySQL, MongoDB, DynamoDB, Redis, Cassandra, CockroachDB, Neo4j, TimescaleDB, ClickHouse, BigQuery, Elasticsearch, CAP theorem, ACID, BASE, normalization, 3NF, dimensional modeling, star schema, OLTP, OLAP, partitioning, sharding, replication, B-tree, GIN, BRIN, covering index, cache-aside, write-through, materialized views, saga pattern, CQRS, event sourcing, RBAC, row-level security, TLS, at-rest encryption, GDPR, HIPAA, PCI-DSS, Flyway, Liquibase, Alembic, Prisma Migrate, PgBouncer, pg_repack, Debezium, RPO, RTO, WAL archiving, point-in-time recovery
