from fastapi import FastAPI,HTTPException,Depends
from fastapi.responses import JSONResponse
from database import localSession,engine
from db_models import Base,Books,User,Borrowed
from py_models import Books_py,User_py,Login_Requst,Borrow
from sqlalchemy.orm import Session
from datetime import date
app=FastAPI()

from fastapi.middleware.cors import CORSMiddleware

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind = engine)


def get_db():
    db = localSession()
    try:
        yield db
    finally:
        db.close()


@app.get('/')
def home():
    return {"message" :" Welcome to Home Page"}

@app.post("/api/addbooks")
def add_books(book:Books_py,db : Session = Depends(get_db)):
    
        name1=book.name
        count=data = db.query(Books).filter(Books.name == name1).count()
        if(count > 0):  
            raise HTTPException(status_code=301,detail="Book Already Exist")
        else:
            try:
                db.add(Books(**book.model_dump()))
                db.commit()
                return JSONResponse(status_code=201,content="Book was added sucessfully")   
            except Exception:
                raise HTTPException(status_code=401,detail="Failed to add book")    
        
@app.get('/api/getbooks')
def get_books(db : Session = Depends(get_db)):
    if(db.query(Books).count == 0):
        return JSONResponse(content="There is no book to Show")
    else:
        books = db.query(Books).all()
        return books

@app.get("/api/getbooks_by_name/")
def get_books_by_name(name : str,db : Session = Depends(get_db)):
    data = db.query(Books).filter(Books.name == name).first()
    return data

@app.get("/api/getbooks_by_author/")
def get_books_by_name(author : str, db : Session = Depends(get_db)):
    data1 = db.query(Books).filter(Books.author.ilike(f"%{author}%")).all()
    return data1

@app.put("/api/add_books_quantity")
def add_quantity(quantity : int,name:str,db :Session = Depends(get_db)):
        count_data = db.query(Books).filter(Books.name == name).count()
        if(count_data == 0):  
            raise HTTPException(status_code=301,detail="Book Doesnt Exist")
        else: 
            try:
                data = db.query(Books).filter(Books.name == name).first()
                data.quantity=data.quantity+quantity
                db.commit()
                return JSONResponse(content="Quantity added Sucessfully")
            except:
                raise HTTPException(400,detail="Something Went wrong")

@app.delete("/api/delete_book")
def delete__book(id:int,db :Session = Depends(get_db)):
    db_product= db.query(Books).filter(Books.id == id).first()
    if db_product:
        try:

            db.delete(db_product)
            db.commit()
            return JSONResponse(content="deleted Successfully")
        except:
            raise HTTPException(400,detail="Something Went wrong")
    else:
        raise HTTPException(404,detail="Book not Found")
    





@app.post("/api/signup")
def signup(user : User_py,db : Session= Depends(get_db)):

    ifexist=db.query(User).filter(User.username == user.username).first()

    if not ifexist:

        try:
            db.add(User(**user.model_dump()))
            db.commit()
            return {"message":"User Created Sucessfully"}
        except:
            raise HTTPException("User creation Failed")
    else:
        raise HTTPException(301,"User Already exist with that username")
   
@app.post("/api/login")
def login(credentials:Login_Requst,db : Session = Depends(get_db)):
    exist = db.query(User).filter(User.username == credentials.username,User.password == credentials.password).first()
    if(exist):
        return JSONResponse(status_code=200, content={
            "message": "Login Success",
            "user": {
                "username": exist.username,
                "first_name": exist.first_name,
                "last_name": exist.last_name,
                "role": exist.role.value,
                "id": exist.id
            }
        })
    else:
        return JSONResponse(status_code=401, content={"detail": "Username or Password is incorrect"})

@app.post("/api/borrow_book")
def borrow_book(borrow:Borrow, db : Session = Depends(get_db)):
    try:
        db.add(Borrowed(**borrow.model_dump()))
        book = db.query(Books).filter(Books.id == borrow.book_id).first()
        book.quantity -=1  
        db.commit()
        return {"sucessfully borrowed a book"}
    except:
        raise HTTPException(403,"Failed to borrow a book")

@app.post("/api/return_book")
def return_book(id : int,db:Session = Depends(get_db)):
    borrow_row=db.query(Borrowed).filter(Borrowed.id == id).first()
    today=date.today()
    borrow_row.return_Date=today
    book = db.query(Books).filter(Books.id == borrow_row.book_id).first()
    book.quantity +=1
    db.commit()
    return "book returned Sucessfully"

@app.get("/api/borrower_detail")
def borrower_detail(db : Session = Depends(get_db)):
    borrow = db.query(Borrowed).all()
    result = []
    for i in borrow:
        result.append({
            "id":i.id,
            "username" : i.user.username,
            "book_name" : i.book.name,
            "borrow_date": i.borrow_Date,
            "return_date": i.return_Date
        })   
    return result