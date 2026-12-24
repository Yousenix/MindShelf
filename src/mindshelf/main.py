from typing import Optional
from sqlalchemy import create_engine, String, select, SmallInteger, ForeignKey
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column,
    sessionmaker,
    relationship,
)
from fastapi import Body, FastAPI, HTTPException
from pydantic import BaseModel

# --- SQL --


class Base(DeclarativeBase):
    pass


class NotesTable(Base):
    def __repr__(self) -> str:
        return f"<NotesTable {self.id = } {self.text = } {self.title = }>"

    __tablename__ = "note"

    id: Mapped[int] = mapped_column(primary_key=True)
    text: Mapped[str] = mapped_column(String(225), nullable=True)
    title: Mapped[str] = mapped_column(String(50), nullable=False)


engine = create_engine("sqlite:///notes.db")

Base.metadata.create_all(engine)

Session = sessionmaker(bind=engine, expire_on_commit=False)

# --- Respon Models ---


class NoteModel(BaseModel):
    id: int
    title: str
    text: Optional[str]


# --- Routes ---

app = FastAPI(
    title="MindShelf - sort your ideas",
    summary="API of MindShelf, a app for sorting and saving your ideas or notes",
)


@app.post("/add", tags=["add", "write"])
def add_note(title: str = Body(), text: str = Body(default=None)):
    with Session() as session:
        notetable = NotesTable(text=text.strip(), title=title.strip().title())

        session.add(notetable)

        session.commit()


@app.get(
    "/get/{id}",
    summary="Return a note by id",
    description="search in database by id and return the note model.\nif any note model is not found, return 404 code",
    tags=["show", "read"],
    response_model=NoteModel,
)
def show_note(id: int) -> NoteModel:
    with Session() as session:
        stmt = select(NotesTable).where(NotesTable.id == id).limit(1)

        res = session.execute(stmt)

        noteobj = res.scalars().first()

    if noteobj:
        return NoteModel(id=noteobj.id, title=noteobj.title, text=noteobj.text)
    else:
        raise HTTPException(status_code=404, detail="Note not found")


@app.get(
    "/list",
    summary="Return a list of all notes",
    description="Return a list object with note model.\nlike this: [{'id': ..., 'title': ..., 'text': ...}, ...]\nif any note is not exists return a empty list(like [])",
    tags=["list", "read"],
    response_model=list[NoteModel],
)
def list_notes() -> list[NoteModel]:
    with Session() as session:
        stmt = select(NotesTable)

        res = session.execute(stmt)

        noteobjs = res.scalars().all()

    ls: list[NoteModel] = []

    for note in noteobjs:
        ls.append(NoteModel(id=note.id, title=note.title, text=note.text))

    return ls


@app.patch(
    "/delete/{id}",
    summary="Delete a note by id",
    description="search in database by id and delete the note model.\nif any note model is not found, return 404 code",
    tags=["delete", "write"],
)
def rm(id: int):
    with Session() as session:
        stmt = select(NotesTable).where(NotesTable.id == id)

        res = session.execute(stmt).scalar_one_or_none()

        if res is None:
            raise HTTPException(status_code=404, detail="Note not found")

        session.delete(res)
        session.commit()


if __name__ == "__main__":
    import uvicorn

    print("Running uvicorn...")

    uvicorn.run(
        "main:app",
        port=7800,
    )
