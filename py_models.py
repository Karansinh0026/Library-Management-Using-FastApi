from pydantic import BaseModel,Field
from typing import Literal,Annotated

class Books_py(BaseModel):
    name:str = Field(...,description="Name of the Book")
    author:str = Field(..., description="Name of the Author")
    quantity:int = Field(..., gt=0,description="amount of the Books")


class User_py(BaseModel):
    username : str = Field(..., description="username of the User")
    password : str = Field(..., description="password of the User")
    first_name :str = Field(..., description="firstname of the User")
    last_name:str = Field(...,description="lastname of the user")
    role:Annotated[Literal["librarian","member"],Field(..., description="Role of the User")]

class Login_Requst(BaseModel):
    username:str = Field(..., description="username for login")
    password : str = Field(..., description="password for login")

class Borrow(BaseModel):
    book_id:int = Field(..., description="Book id (Foreign Key)")
    user_id: int = Field(..., description="user id (Foreign Key)")
