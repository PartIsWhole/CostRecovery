# UN RSCE Cost Recovery: Architectural Manifesto

This project follows a **Domain-Driven, Layered Architecture**. All development must strictly adhere to these principles to maintain system integrity, auditability, and cloud-native scalability.

## 1. Core Architecture Principles
* **Layered Separation**:
    * **`models/`**: Defines database structure (The Truth).
    * **`repositories/`**: Handles persistence logic and partition routing (The Gatekeepers).
    * **`services/`**: Orchestrates business logic and multi-entity workflows (The Traffic Controllers).
    * **`schemas/`**: Defines API contracts (Command, Query, and Action Schemas).
* **Domain Logic over CRUD**: Avoid generic "Update" endpoints. State changes (e.g., Cancel, Approve) must be handled by explicit **Action Schemas** to trigger audit logs and side effects.

## 2. Data Schema Reference
This project utilizes the database schema defined in `backend/database/schema.sql`.
* **Source of Truth**: The physical schema is defined in `database/schema.sql`.
* **Synthesis Rule**: All AI agents must interpret the `SQLModel` definitions in `app/models/` as the implementation of this schema. If a task requires database interaction, agents must read `database/schema.sql` first to understand the data structure, then reference `Gemini.md` to ensure business rules (like audit logging) are applied.
* **Drift Check**: If any DDL change is made, it must be reflected in `database/schema.sql` and corresponding Alembic migrations.

## 3. Database Strategy
* **Persistence Engine**: PostgreSQL.
* **Partitioning**: Transactional tables (e.g., `service_delivery_orders`) utilize PostgreSQL native partitioning (e.g., `_y2026`). All repository logic must respect the partition keys.
* **SCD Type 2**: All pricing changes must implement Slowing Changing Dimension Type 2 (expire the old record, insert the new one) to preserve history.
* **Audit Logging**: Every state-changing action must result in an atomic entry in the `AuditLog` table, captured within the repository transaction.

## 4. Coding Standards
* **Dependency Injection**: Always use `fastapi.Depends` to inject Services and Repositories. Never instantiate dependencies inside route functions.
* **Validation**: Use Pydantic/SQLModel for all input validation. Do not include internal-only fields in public schemas.
* **SQLAlchemy/SQLModel**: Use `SQLModel` for clean ORM, but leverage `sqlalchemy.Column` and `Computed` for database-level logic.

## 5. Workflow Implementation Pattern
When implementing a new feature, follow this "Path of Execution":
1.  **Define Schema**: Create an Action Schema in `action_schemas.py` if it modifies state.
2.  **Verify Schema**: Check `database/schema.sql` to ensure the table structure supports the requirement.
3.  **Define Model**: If persistence is needed, update the model in `models/`.
4.  **Implement Repository**: Write the atomic database transaction (including the AuditLog entry).
5.  **Orchestrate Service**: Add the business logic in the relevant Service layer.
6.  **Expose Route**: Add the endpoint in `main.py`.

## 6. Migration Policy
All database changes must be managed via **Alembic**.
* **Source of Truth**: Python Models (`app/models/`) are the source of truth.
* **No Manual DDL**: Do not perform manual `ALTER TABLE` commands.
* **Review Cycle**: Always review generated migration scripts before applying `alembic upgrade head`.