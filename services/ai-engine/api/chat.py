from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, Dict

from database.engine import get_db
from models.schemas import ChatResponse
from services.chat_manager import process_chat_message, create_session

router = APIRouter(tags=["chat"])

@router.post("/message", response_model=ChatResponse)
async def chat_message(
    session_id: str = Body(...),
    message: str = Body(...),
    location: Optional[Dict] = Body(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Process a chat message from the user.
    """
    try:
        response = await process_chat_message(db, session_id, message, location)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/session", response_model=Dict[str, str])
async def init_session(
    location: Optional[Dict] = Body(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Initialize a new chat session.
    """
    try:
        session_id = await create_session(db, location)
        return {"session_id": session_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
