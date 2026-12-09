from room_store import RoomStore
from schedule import Booking


def book(store: RoomStore, booking: Booking) -> bool:
    return store.try_insert(booking)
