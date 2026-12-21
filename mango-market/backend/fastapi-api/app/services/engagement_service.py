from datetime import datetime, timezone
from typing import List
from uuid import UUID

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.exceptions import AppException, ForbiddenError, NotFoundError
from app.models.engagement import Conversation, Message, Notification
from app.models.user import User
from app.schemas.engagement import ConversationCreate, MessageCreate


def get_or_create_conversation(
    db: Session, payload: ConversationCreate, actor: User
) -> Conversation:
    if payload.recipient_id == actor.id:
        raise AppException("Cannot start a conversation with yourself.")
    if not db.query(User).filter(User.id == payload.recipient_id).first():
        raise NotFoundError("Recipient user not found.")

    conv = (
        db.query(Conversation)
        .filter(
            Conversation.listing_id == payload.listing_id,
            or_(
                (Conversation.buyer_id == actor.id) & (Conversation.seller_id == payload.recipient_id),
                (Conversation.buyer_id == payload.recipient_id) & (Conversation.seller_id == actor.id),
            ),
        )
        .first()
    )
    if not conv:
        conv = Conversation(
            listing_id=payload.listing_id,
            buyer_id=actor.id,
            seller_id=payload.recipient_id,
        )
        db.add(conv)
        db.flush()

    if payload.initial_message:
        db.add(
            Message(
                conversation_id=conv.id,
                sender_id=actor.id,
                body=payload.initial_message.strip(),
            )
        )
        db.add(
            Notification(
                user_id=payload.recipient_id,
                title=f"New message from {actor.full_name}",
                message=payload.initial_message.strip()[:120],
                category="message",
                href="/notifications",
            )
        )
    db.commit()
    db.refresh(conv)
    return conv


def list_messages(db: Session, conversation_id: UUID, actor: User) -> List[Message]:
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise NotFoundError("Conversation not found.")
    if actor.id not in (conv.buyer_id, conv.seller_id) and "admin" not in actor.role_names:
        raise ForbiddenError("You are not a participant in this conversation.")

    return (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )


def send_message(
    db: Session, conversation_id: UUID, payload: MessageCreate, sender: User
) -> Message:
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise NotFoundError("Conversation not found.")
    if sender.id not in (conv.buyer_id, conv.seller_id):
        raise ForbiddenError("You are not a participant in this conversation.")

    msg = Message(
        conversation_id=conv.id,
        sender_id=sender.id,
        body=payload.body.strip(),
        attachment_url=payload.attachment_url,
    )
    recipient_id = conv.seller_id if sender.id == conv.buyer_id else conv.buyer_id
    db.add(msg)
    db.add(
        Notification(
            user_id=recipient_id,
            title=f"New message from {sender.full_name}",
            message=msg.body[:120],
            category="message",
        )
    )
    db.commit()
    db.refresh(msg)
    return msg


def mark_notification_read(db: Session, notification_id: UUID, user: User) -> Notification:
    notif = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == user.id)
        .first()
    )
    if not notif:
        raise NotFoundError("Notification not found.")
    notif.is_read = True
    notif.read_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(notif)
    return notif
