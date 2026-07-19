from app.services.joint_angle_calculator import JointAngleCalculator


def test_right_triangle_is_ninety_degrees():
    calc = JointAngleCalculator()
    # vertex at origin, A along +x, B along +y => 90°
    angle = calc.calculate_degrees(vertex=(0.0, 0.0), point_a=(1.0, 0.0), point_b=(0.0, 1.0))
    assert angle == 90.0


def test_straight_line_is_one_hundred_eighty():
    calc = JointAngleCalculator()
    angle = calc.calculate_degrees(vertex=(0.0, 0.0), point_a=(-1.0, 0.0), point_b=(1.0, 0.0))
    assert angle == 180.0
