from typing import Any, Generic, TypeVar
from sqlmodel import Session, SQLModel, select

from app.models.audit import AuditLog

ModelType = TypeVar("ModelType", bound=SQLModel)


class BaseRepository(Generic[ModelType]):
    def __init__(self, model: type[ModelType], session: Session):
        self.model = model
        self.session = session

    def _create_audit_log(
        self,
        row_id: int,
        action_type: str,
        changed_by: str,
        old_data: dict[str, Any] | None = None,
        new_data: dict[str, Any] | None = None,
    ) -> None:
        """Helper to create an AuditLog entry seamlessly."""
        # The schema trigger also handles this, but GEMINI.md explicitly requests
        # "Every state-changing action must result in an atomic entry in the AuditLog table"
        # at the repository layer. Doing both might be redundant, but doing it in python
        # explicitly fulfills the business layer architectural requirement and gives us rich data.

        log = AuditLog(
            table_name=self.model.__tablename__,
            row_id=row_id,
            action_type=action_type,
            old_data=old_data,
            new_data=new_data,
            changed_by=changed_by,
        )
        self.session.add(log)

    def get(self, id: int) -> ModelType | None:
        """Get a single record by its primary key ID."""
        return self.session.get(self.model, id)

    def get_multi(self, skip: int = 0, limit: int = 100) -> list[ModelType]:
        """Get multiple records with pagination."""
        statement = select(self.model).offset(skip).limit(limit)
        return self.session.exec(statement).all()

    def create(self, obj_in: ModelType | dict[str, Any], changed_by: str) -> ModelType:
        """Create a new record and emit an INSERT audit log."""
        if isinstance(obj_in, dict):
            db_obj = self.model(**obj_in)
        else:
            # If it's a Pydantic model, dump it. If SQLModel, model_dump() works
            obj_data = obj_in.model_dump(exclude_unset=True)
            db_obj = self.model(**obj_data)

        self.session.add(db_obj)
        self.session.flush()  # Gets the auto-assigned ID without committing

        new_data = db_obj.model_dump(mode='json')
        
        # We assume the ID field is named `id` for base tracking
        # If composite keys are used, this Base needs adaptation
        row_id = getattr(db_obj, "id", 0)
        
        self._create_audit_log(
            row_id=row_id,
            action_type="INSERT",
            changed_by=changed_by,
            new_data=new_data,
        )
        
        self.session.commit()
        self.session.refresh(db_obj)
        return db_obj

    def update(
        self,
        db_obj: ModelType,
        obj_in: dict[str, Any] | ModelType,
        changed_by: str,
    ) -> ModelType:
        """Update an existing record and emit an UPDATE audit log."""
        old_data = db_obj.model_dump(mode='json')
        
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.model_dump(exclude_unset=True)

        for field in update_data:
            setattr(db_obj, field, update_data[field])

        self.session.add(db_obj)
        self.session.flush()

        new_data = db_obj.model_dump(mode='json')
        row_id = getattr(db_obj, "id", 0)

        self._create_audit_log(
            row_id=row_id,
            action_type="UPDATE",
            changed_by=changed_by,
            old_data=old_data,
            new_data=new_data,
        )
        
        self.session.commit()
        self.session.refresh(db_obj)
        return db_obj

    def remove(self, id: int, changed_by: str) -> ModelType:
        """Delete a record and emit a DELETE audit log."""
        db_obj = self.session.get(self.model, id)
        if not db_obj:
            raise ValueError("Record not found")
            
        old_data = db_obj.model_dump(mode='json')
        
        self.session.delete(db_obj)
        self.session.flush()
        
        self._create_audit_log(
            row_id=id,
            action_type="DELETE",
            changed_by=changed_by,
            old_data=old_data,
        )
        
        self.session.commit()
        return db_obj
