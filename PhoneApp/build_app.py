#!/usr/bin/env python3
"""Builds NafsanDog_Controller.html - the phone app of NAFSAN DOG R1 (micro:bit edition).

Web Bluetooth app: open it in Chrome on Android (or Bluefy on iPhone), tap CONNECT, pick your
"BBC micro:bit". It sends the one-letter commands of MakeCode/robot.ts. Run:  python build_app.py
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "Common"))
import mb_app  # noqa: E402

H = lambda t, c, cls="": {"text": t, "hold": c, "cls": cls}          # walk while held  # noqa: E731
T = lambda t, c, cls="purple", st=None: {"text": t, "tap": c, "cls": cls, "status": st}  # noqa: E731

CFG = {
    "title": "NAFSAN DOG R1", "sub": "3D-printed robot dog · micro:bit edition", "accent": "#ff6d00",
    "tele": "Eyes -- cm",
    "items": [
        ("row", [H("↖", "G", "big"), H("▲", "F", "big acc"), H("↗", "I", "big")]),
        ("row", [H("⟲", "L", "big acc"), T("■", "S", "big red"), H("⟳", "R", "big acc")]),
        ("row", [H("↙", "H", "big"), H("▼", "B", "big acc"), H("↘", "J", "big")]),
        ("slider", {"id": "spd", "label": "Speed", "min": 1, "max": 10, "value": 7, "cmd": "#", "digit": True,
                    "sendOnConnect": True}),
        ("sec", "Tricks"),
        ("row", [T("STAND", "P", st="Standing"), T("SIT", "O", st="Sitting"), T("LIE DOWN", "Z", st="Lying down")]),
        ("row", [T("GIVE PAW", "X", st="Giving the paw"), T("PLAY BOW", "Y", st="Play bow"),
                 T("DANCE", "E", st="Dancing")]),
        ("row", [T("HAPPY", "Q", st="Happy dog"), T("PUSH-UPS", "z", st="Push-ups"), T("LOOK AROUND", "T")]),
        ("row", [{"text": "BARK", "hold": "V", "up": "v", "cls": "green"},
                 {"text": "TAIL: OFF", "toggle": ("W", "w", "TAIL: ON", "TAIL: OFF"), "cls": "green"}]),
        ("sec", "Head"),
        ("row", [T("◀ HEAD", "<", "cyan"), T("HEAD ●", "^", "cyan"), T("HEAD ▶", ">", "cyan")]),
        ("sec", "Modes"),
        ("row", [T("MANUAL", "M", "grey", "Manual"), T("AUTO AVOID", "A", "grey", "Auto obstacle avoid"),
                 T("FOLLOW ME", "N", "grey", "Follow me (hold a hand in front)")]),
        ("row", [T("BODY ▼", "u", "grey"), T("BODY ▲", "U", "grey"),
                 {"text": "GAIT: TROT", "toggle": ("k", "K", "GAIT: WALK", "GAIT: TROT"), "cls": "grey"}]),
        ("row", [T("CALIBRATE", "C", "grey", "Calibrate: all servos at 90° (dog on a box!)"),
                 T("JOINT TEST", "!", "grey", "Joint test: each joint swings forward"),
                 T("STOP ALL", "D", "red", "Everything stopped")]),
    ],
    "note": "Held arrows walk, release = stop. Android: Chrome · iPhone: Bluefy browser.<br>"
            "micro:bit buttons: A = calibrate · B = happy · A+B = auto avoid",
}

if __name__ == "__main__":
    out = os.path.join(HERE, "NafsanDog_Controller.html")
    mb_app.build(CFG, out)
    mb_app.screenshot(out, os.path.join(HERE, "..", "Images", "phone_app.png"), 1500)
