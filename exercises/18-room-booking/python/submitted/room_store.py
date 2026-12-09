from threading import Lock

from schedule import Booking, overlaps


class RoomStore:
    def __init__(self):
        self._lock = Lock()
        self._bookings: list[Booking] = []

    def overlaps(self, booking: Booking) -> bool:
        with self._lock:
            return any(overlaps(entry, booking) for entry in self._bookings)

    def insert(self, booking: Booking) -> None:
        with self._lock:
            self._bookings.append(booking)

    def all(self) -> list[Booking]:
        with self._lock:
            return self._bookings.copy()
