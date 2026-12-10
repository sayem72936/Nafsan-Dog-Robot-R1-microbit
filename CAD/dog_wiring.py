#!/usr/bin/env python3
"""Draws Images/dog_wiring_diagram.svg and .png - NAFSAN DOG R1, micro:bit edition.

Run:  python dog_wiring.py      (the PNG needs Chrome or Edge, the SVG does not)
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import mb_wiring  # noqa: E402

ROOT = os.path.dirname(HERE)
CFG = {
    "title": "NAFSAN DOG R1",
    "servos": [("S1", ("FRONT-LEFT", "hip")), ("S2", ("FRONT-LEFT", "knee")),
               ("S3", ("FRONT-RIGHT", "hip")), ("S4", ("FRONT-RIGHT", "knee")),
               ("S5", ("REAR-LEFT", "hip")), ("S6", ("REAR-LEFT", "knee")),
               ("S7", ("REAR-RIGHT", "hip")), ("S8", ("REAR-RIGHT", "knee"))],
    "extra_servo": ("P8", "NECK", "neck servo"),
    "motors": [("M1", ["TAIL", "TT gear motor"])],
    "sonar": "HC-SR04P (eyes, in the head)",
    "buck_amps": "3 A",
    "map_title": "WHICH PART IS WHICH",
    "map_lines": ["Dog seen from above, head at the front:",
                  "  FRONT-LEFT  hip S1 · knee S2     FRONT-RIGHT hip S3 · knee S4",
                  "  REAR-LEFT   hip S5 · knee S6     REAR-RIGHT  hip S7 · knee S8",
                  "Neck servo: orange → P8 (S pin of the P-header),",
                  "  red → buck 5 V OUT+, brown → G.",
                  "Tail TT motor → M1 + / M1 – (swap if it turns backwards).",
                  "HC-SR04P: VCC → 3V3, TRIG → P1, ECHO → P2, GND → G"],
}

if __name__ == "__main__":
    mb_wiring.draw(CFG, os.path.join(ROOT, "Images", "dog_wiring_diagram.svg"),
                   os.path.join(ROOT, "Images", "dog_wiring_diagram.png"))
