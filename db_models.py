from sqlalchemy.orm import declarative_base,relationship
from sqlalchemy import Column,Integer,Boolean,String,Enum,ForeignKey,Date
from datetime import date
import enum

class UserRoles(enum.Enum):
    librarian = 'librarian'
    member = 'member'

Base = declarative_base()
class Books(Base):

    __tablename__ = "books"

    id = Column(Integer,primary_key=True,index=True) 
    name = Column(String)
    author = Column(String)
    quantity = Column(Integer)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer,primary_key=True,index=True)
    username = Column(String,nullable=False)
    password = Column(String,nullable=False)
    first_name = Column(String)
    last_name = Column(String)
    role = Column(Enum(UserRoles),nullable=False)

class Borrowed(Base):

    __tablename__ = 'borrowed'
    id = Column(Integer,primary_key=True)
    book_id=Column(Integer,ForeignKey("books.id"), nullable=False)
    user_id = Column(Integer,ForeignKey("users.id"), nullable=False)
    borrow_Date = Column(Date,default=date.today,nullable=False)
    return_Date = Column(Date,nullable=True)

    user=relationship(User)
    book= relationship(Books)