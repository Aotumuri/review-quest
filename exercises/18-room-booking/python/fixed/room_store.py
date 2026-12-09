from threading import Lock

from schedule import Booking, overlaps


class RoomStore:
    def __init__(self):
        self._lock = Lock()
        self._bookings: list[Booking] = []

    def try_insert(self, booking: Booking) -> bool:
        with self._lock:
            if any(overlaps(entry, booking) for entry in self._bookings):
                return False
            self._bookings.append(booking)
            return True

    def all(self) -> list[Booking]:
        with self._lock:
            return self._bookings.copy()
