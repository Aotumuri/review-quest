from dataclasses import dataclass


@dataclass(frozen=True)
class Booking:
    room: str
    start: int
    end: int


def overlaps(first: Booking, second: Booking) -> bool:
    return first.room == second.room and first.start < second.end and second.start < first.end
