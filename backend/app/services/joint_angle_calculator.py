import math
from typing import Sequence


Point = Sequence[float]


class JointAngleCalculator:
    """Domain biomechanics: angle at vertex formed by points A-vertex-B, degrees 0-180."""

    def calculate_degrees(self, vertex: Point, point_a: Point, point_b: Point) -> float:
        if len(vertex) < 2 or len(point_a) < 2 or len(point_b) < 2:
            raise ValueError("Each point must have at least x,y")

        ax = point_a[0] - vertex[0]
        ay = point_a[1] - vertex[1]
        bx = point_b[0] - vertex[0]
        by = point_b[1] - vertex[1]

        mag_a = math.hypot(ax, ay)
        mag_b = math.hypot(bx, by)
        if mag_a == 0 or mag_b == 0:
            raise ValueError("Zero-length vector in angle calculation")

        cos_angle = (ax * bx + ay * by) / (mag_a * mag_b)
        cos_angle = max(-1.0, min(1.0, cos_angle))
        degrees = math.degrees(math.acos(cos_angle))
        return round(degrees, 4)
