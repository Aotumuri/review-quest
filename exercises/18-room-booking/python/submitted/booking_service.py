from room_store import RoomStore
from schedule import Booking


def book(store: RoomStore, booking: Booking) -> bool:
    if store.overlaps(booking):
        return False
    store.insert(booking)
    return True
