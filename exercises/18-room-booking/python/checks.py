from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from booking_service import book
from room_store import RoomStore
from schedule import Booking


def ordinary_requests():
    store = RoomStore()
    assert book(store, Booking("2A", 780, 840))
    assert not book(store, Booking("2A", 800, 850))
    assert book(store, Booking("2A", 840, 900))
    assert book(store, Booking("2B", 780, 840))


class CoordinatedStore(RoomStore):
    def __init__(self):
        super().__init__()
        self.reads = Barrier(2, timeout=3)

    def overlaps(self, booking):
        result = super().overlaps(booking)
        self.reads.wait()
        return result


def simultaneous_conflict():
    store = CoordinatedStore()
    requests = [Booking("2A", 780, 840), Booking("2A", 810, 870)]
    with ThreadPoolExecutor(max_workers=2) as pool:
        accepted = list(pool.map(lambda booking: book(store, booking), requests))
    assert accepted.count(True) == 1
    assert len(store.all()) == 1


CASES = {"ordinary-requests": ordinary_requests, "simultaneous-conflict": simultaneous_conflict}
