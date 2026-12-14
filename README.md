# NAFSAN DOG R1 – 3D-printed micro:bit robot dog

![NAFSAN DOG R1](Images/dog_iso.png)

A four-legged robot dog that walks, trots, turns, sits, lies down, gives its paw, does a play bow,
dances, wags its tail, barks, looks around and avoids obstacles on its own. It can also follow your
hand. It runs on a **BBC micro:bit V2** in a **micro:bit breakout board** with a **PCA9685 servo board**,
moves on **9 hobby servos** (2 per leg + 1 for the neck), wags a tail with a **yellow TT gear
motor**, sees with an **HC-SR04P** (the eyes in its head) and is driven from a **phone over
Bluetooth** (the micro:bit has Bluetooth built in, no extra module).

Everything is made from basic hobby parts: SG90 / MG90S servos, a TT motor, an HC-SR04P,
2 × 18650 cells and a 5 V buck converter. No soldering on the boards: the servos, the tail motor's
driver and the eyes all plug in with jumper wires.

![The dog trotting with its tail wagging (from the animation)](Images/dog_animation_preview.gif)

**▶ Watch the 3D animation:** [Images/dog_animation.mp4](Images/dog_animation.mp4). It starts with the
electronics kit, puts the dog together, then shows the trot with a wagging tail, turning, the walk gait, sit,
give paw, play bow, dance, push-ups, look around, lie down, auto avoid and follow me. The legs, head and tail
are driven by a copy of the micro:bit program, so it moves exactly as the real dog does.

| Folder | What's inside |
|---|---|
| `STL/` | **The print files: 2 beds for a 200 × 200 mm printer**, already laid out in print orientation, plus previews. `STL/single_parts/` has each part alone, for reprints or smaller printers. `STL/by_colour/ALL_COLOURS_256mm/` = all parts on one 256 × 256 mm layout as 3 STLs, one per colour (blue, orange, translucent). |
| `CAD/` | Parametric source (Python). `dog_generator.py` = the parts, `check_fit.py` = fit and collision tests, `bed_layouts.py` = print beds, `colour_parts.py` = print files by colour, `kit_models.py` = true-colour models of the electronics, `animate.py` = the 3D animation. `check_fit_report.txt` = the latest test result. |
| `MakeCode/` | **`NafsanDog_microbit.hex`: drag it onto the micro:bit.** `robot.ts` is the program (MakeCode TypeScript), `main.ts` the shared PCA9685 + Bluetooth code. |
| `PhoneApp/NafsanDog_Controller.html` | The phone app: one web page using Web Bluetooth (Android Chrome, iPhone Bluefy). `build_app.py` regenerates it. |
| `Images/` | Rendered views, the electronics kit (`dog_electronics_kit.png`), bed previews, the 2D design sheet (`dog_2D_design_sheet.png` / `.svg`), the wiring diagram (`dog_wiring_diagram.png` / `.svg`), the step-by-step assembly pictures (`guide/`) and the 3D animation (`dog_animation.mp4`). |
| `Nafsan Dog Robot R1 (microbit) - Build Guide.pdf` | **This guide as a printable PDF**, with all the pictures. `CAD/build_guide_pdf.py` rebuilds it after you edit this README. |

---

## 1. How it works

Each leg has two servos, like a real dog's shoulder and elbow:

- **Hip servo** (in the side wall of the chassis, shaft pointing out): swings the thigh forward and back.
- **Knee servo** (in the printed thigh): bends the shin. The knees point backwards, like a dog's.

A **neck servo** in the roof turns the head left and right, so the HC-SR04 eyes can look around.
A **TT gear motor** under the roof turns a small crank. Its pin runs in a slot in the tail lever,
so the tail wags ±19° while the motor spins one way. The motor is driven by a small **DRV8833** module (motor M1).

Walking uses a **trot** (diagonal legs step together, faster) or a **walk** (one leg at a time,
slower but steadier). You switch between them in the app. All 4 thighs are identical and all 4
shins are identical, so you print 4 of each.

### Honeycomb body and brick-compatible studs

- **Honeycomb:** the side walls and the roof have honeycomb holes, the same pattern as NAFSAN Robot 1 (5.2 mm hexagons, 2.4 mm webs).
  You can see the electronics inside. The parts stay light, and they still print without supports.
- **Studs that fit LEGO® bricks: 2 × 4 on top, 2 × 4 underneath.** 8 studs (2 × 4) on the roof, between the two text lines, plus 2 on the front and 2 on the back, all standard 4.8 mm studs on the standard 8 mm brick grid.
  Under the body, in front of the battery and beside the buck converter, are 8 matching **sockets** (2 × 4) that take the studs of a 2 × 4 brick or plate from below.
  (Studs pointing down can't print, because the floor lies on the print bed.)
  Eight points hold far better than two, so you can build bigger things on the dog: a rider, a sensor holder, a cargo box, a trailer hitch, a nameplate.
  `check_fit.py` checks that a 2 × 4 brick on the roof or in the sockets, and a 1 × 2 brick on the front or back, stays clear of the legs, head and tail through their whole range.

| Walking | Sitting |
|---|---|
| ![walking](Images/dog_walking.png) | ![sitting](Images/dog_sitting.png) |

| Side | Inside (roof removed) |
|---|---|
| ![side](Images/dog_side.png) | ![inside](Images/dog_inside.png) |

Main sizes: chassis 128 × 78 × 50 mm + 4 mm roof (12 mm wider and 6 mm taller than the Arduino dog, for the PCA9685). The whole dog is about 175 × 158 mm (L × W) and a little taller than the Arduino dog
(head and tail included). The hip axes are 100 mm apart and 80 mm above the ground,
with 33 mm clearance under the battery. Thigh 45 mm, shin 50 mm.

**Where the micro:bit sits.** The electronics carrier lies on 4 pads on the floor, its micro:bit socket at
the front. The micro:bit stands upright just behind the neck, display facing forward, and its top
edge (with the USB socket) pokes **up through a slot in the roof**: you can plug in USB to reflash it
without opening the dog. The main power switch is in the **back wall**. Print the roof in **translucent** filament and the
micro:bit's LED faces glow through it.

### 2D design sheet

All views to scale with the main dimensions, and every part numbered (`Images/dog_2D_design_sheet.png`, or the `.svg` to zoom or print sharp):

![2D design sheet](Images/dog_2D_design_sheet.png)

## 2. Parts list

All the electronics, drawn to scale with the colours and markings of the real parts:

![The electronics kit](Images/dog_electronics_kit.png)

| Qty | Part | Notes |
|---|---|---|
| 1 | **BBC micro:bit V2** (V2.2 is fine) | V2 needed: Bluetooth + speaker for the bark. Comes with a micro-USB cable in the "Go" kit. |
| 1 | **PCA9685 16-channel servo board** (the common blue "16-channel 12-bit PWM / servo driver", I2C address 0x40) | Makes the servo pulses (and the motor PWM). Servo **S1 plugs onto channel 0**, S2 onto channel 1 and so on. 62.5 × 25.4 mm. Its two 6-pin end headers get **bent straight up with pliers** (no soldering). |
| 1 | **micro:bit breakout board with an upright edge socket** (search "micro:bit breakout board"; the micro:bit stands up in it and every pin comes out on a 2.54 mm header) | Brings P1, P2, P19 (SCL), P20 (SDA), 3V and GND out to header pins. The pin order differs between makers: follow the labels printed on yours. |
| 1 | **AMS1117-3.3** regulator module (3 pins: IN, GND, OUT) | Makes 3.3 V for the micro:bit and the PCA9685 chip from the buck's 5 V. |
| 1 | **DRV8833 dual motor driver module** (the small 2-motor board, about 18 × 16 mm) | Drives the tail TT motor. Its 4 inputs take jumper wires from the PCA9685's PWM pins; its VCC comes from the switched 7.4 V battery. |
| 8 | **MG90S** metal-gear micro servo (recommended) or SG90, each with its single-arm horn and screws | The legs carry the whole dog. **MG90S is strongly recommended** for all 8 leg servos; SG90 plastic gears strip and sag. |
| 1 | SG90 micro servo | Neck (light load, SG90 is fine) |
| 1 | TT gear motor (yellow, 3–6 V, 1:48), straight or single-shaft | The tail, on M1 |
| 1 | **HC-SR04P** ultrasonic sensor (the 3.3–5 V version) | The eyes. The plain 5 V HC-SR04 does not work reliably at 3.3 V. |
| 1 | 2 × 18650 battery holder + 2 × 18650 cells | 7.4 V |
| 1 | 5 V buck converter, **3 A or more** (MP1584EN 3 A mini, a 5 V 3 A RC UBEC, or an XL4015) | Powers everything. The electronics carrier takes 3.5–5.5 V only: never wire the battery straight to it. |
| 1 | KCD1 mini rocker switch (cut-out 19 × 13 mm) | In the back wall |
| 1 | 470–1000 µF / 10 V capacitor | Across the 5 V output, stops resets |
| 4 | M3 × 10 screws | Roof to the 4 corner posts (they cut their own thread) |
| 1 | M3 × 10 screw | Tail pivot |
| 2 + 2 | M3 × 25 screws + M3 nuts | TT motor under the roof |
| 18 + 9 | M2 self-tapping ear screws + horn screws | Included with the servos |
| 2 | Velcro straps, 16 mm wide, ~20 cm | Battery holder |
| 1 | Small zip tie | Holds the HC-SR04P in the head |
| — | Double-sided foam tape, Dupont jumper wires (F-F, about 20 cm for the head and the neck servo), thin hook-up wire, heat-shrink | |
| 4 | Optional: rubber feet (heat-shrink tube or silicone tips) | Better grip on smooth floors |

## 3. Printing

Two jobs, plus the small electronics carrier. The files are in `STL/`, laid out for a **200 × 200 mm bed** (each layout fits inside 190 × 190 mm), every part in its print orientation:

| File | On the bed | Layout | Supports |
|---|---|---|---|
| `NAFSAN_DOG_BED_1_chassis_cover_4shins.stl` | Chassis (open side up) + roof cover + 4 shins | 178 × 140 × 44 mm | none |
| `NAFSAN_DOG_BED_2_head_4thighs_tail_crank.stl` | Head (face down) + 4 thighs + tail + tail crank | 121 × 142 × 41 mm | none |
| `NAFSAN_electronics_carrier.stl` | Electronics carrier (flat side down) | 58 × 63 × 6 mm | none |

| Bed 1 | Bed 2 |
|---|---|
| ![bed 1](Images/bed_1_layout.png) | ![bed 2](Images/bed_2_layout.png) |

**Settings:** PLA or PETG, 0.2 mm layers, 3 walls, 25 % infill (use 40 % for the thighs and shins if
your slicer allows per-object settings). No supports, no brim needed.

- The horn pockets are on the bed side of the thighs and shins. Turn on elephant-foot compensation
  (or use a light first-layer squish) so the pockets keep their size.
- **The electronics carrier** (`STL/NAFSAN_electronics_carrier.stl`, about 14 g) holds the micro:bit breakout, the PCA9685 and the AMS1117. Print it flat side down, rails and fence up. It is small, so it can go on the same bed as another job if there is room.
- The head prints face down: the eye holes and the engraved nose are on the first layer.
- The "NAFSAN / DOG R1" lettering is engraved 0.8 mm into the roof. Fill it with white paint or a paint marker.
- The honeycomb holes in the side walls have flat tops (3 mm bridges), so they print without supports. The front and back
  The studs print lying sideways. They come out fine, but if yours are rough on top, a quick sand gives a smoother click.
- Studs too tight or too loose on LEGO® bricks? Change `STUD_D` (default 4.85 mm) in `CAD/lego.py` by ±0.05 mm. Sockets: `SOCKET_D` (default 5.0 mm) by ±0.1 mm.
- Smaller printer? Use `STL/single_parts/` (the biggest part, the chassis, is 132 × 78 mm).

### Printing in three colours (blue, orange, translucent) on a 220 × 220 mm bed

`STL/by_colour/ALL_COLOURS_220mm/` has all 13 parts on **2 plates** that each fit a 220 × 220 mm bed, saved as
**one STL file per colour and plate**:

| Plate | Filament | File | Parts |
|---|---|---|---|
| 1 | Blue | `NAFSAN_DOG_PLATE_1_BLUE_parts.stl` | chassis |
| 1 | Orange | `NAFSAN_DOG_PLATE_1_ORANGE_parts.stl` | 4 shins |
| 1 | Translucent | `NAFSAN_DOG_PLATE_1_TRANSLUCENT_parts.stl` | roof cover (the micro:bit LEDs glow through) |
| 2 | Blue | `NAFSAN_DOG_PLATE_2_BLUE_parts.stl` | 4 thighs + tail crank |
| 2 | Orange | `NAFSAN_DOG_PLATE_2_ORANGE_parts.stl` | head + tail |

- The electronics carrier is not on these plates: print `STL/NAFSAN_electronics_carrier.stl` on its own, in any colour.
- **Single-colour printer:** print the files one after the other, changing filament in between.
- **Multi-colour printer:** load the files of **one plate** together as one object with several parts. They share
  one layout, so each plate is one print.

![plate 1 in colours](Images/plate_1_colours_220.png)

![plate 2 in colours](Images/plate_2_colours_220.png)

![the dog in blue, orange and translucent](Images/dog_colours.png)

To use other colours, edit `COLOUR` in `CAD/colour_parts.py` and run it again.

## 4. Measure first (2 minutes with calipers)

Servos and horns differ slightly between makers. The defaults are typical SG90 / MG90S sizes. If
yours differ, change the number at the top of `CAD/dog_generator.py`, then run the scripts again (section 10).

| Parameter | Default | What it is |
|---|---|---|
| `SV_L`, `SV_W` | 22.8, 12.2 | Servo case length and width |
| `FL_Z` | 15.9 | Case bottom to the underside of the mounting ears |
| `FL_HOLE` | 27.8 | Distance between the 2 ear screw holes |
| `HORN_ARM` | 15.0 | Horn centre to the centre of the rounded arm tip |
| `HORN_ROOT_W`, `HORN_TIP_W`, `HORN_T` | 5.8, 4.0, 1.6 | Horn arm width at the hub, at the tip, and thickness |
| `HORN_FIT`, `SV_FIT` | 0.2, 0.3 | Clearances. Raise them if the horn or the servo is too tight. |
| `TT_HOLE_DX`, `TT_HOLE_DY` | 20.0, 8.75 | TT motor: shaft to the 2 mounting holes |

Quick test: print one thigh first (7 g). Press a horn into its pocket and push a servo into its
window. If both fit, print everything.

## 5. Wiring

![Wiring diagram](Images/dog_wiring_diagram.png)

For a sharp version you can zoom or print, open `Images/dog_wiring_diagram.svg` (regenerated by
`CAD/dog_wiring.py`).

**Power**

```
 BATTERY + ──► back-wall SWITCH ──┬─► BUCK IN+      BUCK OUT+ (5.0 V) ──┬─► PCA9685 V+ screw terminal (servo power)
                                  │                                     └─► AMS1117 IN ─► OUT (3.3 V) ─► breakout 3V (micro:bit)
                                  └─► DRV8833 VCC (motor power, 7.4 V)
 BATTERY – ─────────────────────────► BUCK IN–      BUCK OUT– ──► every GND: PCA9685, breakout, AMS1117, DRV8833
                                                    + 470–1000 µF capacitor across OUT+ / OUT–
 breakout 3V ─► PCA9685 VCC      breakout P19 ─► PCA9685 SCL      breakout P20 ─► PCA9685 SDA
```

- **Set the buck to 5.0 V with a multimeter BEFORE you connect it.** The 5 V goes only to the PCA9685's
  **V+ screw terminal** (servo power) and the **AMS1117 IN**. The micro:bit and the PCA9685's VCC pin take **3.3 V only**.
- All the GNDs are joined: battery –, buck, PCA9685, breakout, AMS1117, DRV8833.
- **Switch the robot OFF before you plug the USB cable into the micro:bit** to flash it.
- The battery and buck sit under the floor. Their wires come up through the hole in the floor, at the front.

**Signals.** Every servo plugs onto the PCA9685, every sensor onto the breakout.

| From | To (PCA9685 / breakout) | Note |
|---|---|---|
| Front-left **hip** / **knee** servo | **0** / **1** (S1 / S2) | Servo plugs: brown = GND, red = V+, orange = PWM |
| Front-right hip / knee | 2 / 3 (S3 / S4) | |
| Rear-left hip / knee | 4 / 5 (S5 / S6) | |
| Rear-right hip / knee | 6 / 7 (S7 / S8) | |
| **Neck** servo | **8** (S9) | |
| **Tail** TT motor | **DRV8833 OUT1 / OUT2** | Swap the 2 wires if you want it to spin the other way (the tail wags either way) |
| HC-SR04P **TRIG** | **P1** (breakout) | 4 jumper wires up the neck, leave a loose loop |
| HC-SR04P **ECHO** | **P2** (breakout) | |
| HC-SR04P VCC / GND | any **3V** / **GND** pin of the breakout | 3.3 V, never 5 V |

Label each servo cable (FL-H, FL-K, … NECK) before you build the legs. It saves a lot of guessing.

**Motor drivers (DRV8833).** Each motor is driven by 2 PCA9685 channels through a DRV8833 module. Use F-F jumpers
from the PCA9685's **PWM pins** (the signal row of the servo headers) to the DRV8833 inputs:

| Motor | PCA9685 channels | DRV8833 | Inputs | Motor wires on |
|---|---|---|---|---|
| **M1** tail TT motor | 14, 15 | #1 | IN1, IN2 | OUT1, OUT2 |

- DRV8833 **VCC** → switched battery + (7.4 V), **GND** → GND. The program limits the motors to 75 % so they see
  about 5.5 V.
- If your module has an **EEP**, **SLP** or **STBY** pin, wire it to **3V** (the driver sleeps when it is low).
- A motor turns the wrong way? Swap its 2 wires on the DRV8833 outputs.

## 6. Assembly

**Tools:** small Phillips screwdriver, 2.5 mm Allen key, soldering iron, side cutters, multimeter,
and **a box or a stack of books about 8 cm high** to lift the dog while you fit the legs.

### The electronics carrier (build it first)

All the micro:bit electronics sit on one small printed plate, **`STL/NAFSAN_electronics_carrier.stl`**
(58 × 63 × 3 mm, prints flat with no supports in about 25 minutes). It has 4 countersunk corner holes,
2 low rails for the PCA9685 and a low fence for the breakout.

1. **Bend the PCA9685's two 6-pin end headers straight up** with flat-nose pliers, one row at a time.
   They come bent sideways at 90°. Standing upright, they take the jumper plugs from above and keep the board
   narrow enough to fit the robot. No soldering.
2. Stick the **PCA9685** on the 2 rails with foam tape, turned so its servo headers face the micro:bit (the dog's carrier is the same part, the PCA9685 just goes on the other way round).
3. Stick the **micro:bit breakout** on the other half with foam tape, its edge against the fence, the
   socket upright and its pin header towards the PCA9685.
4. Stick the **AMS1117-3.3** module in the free corner between the two boards, at the end of the fence.
5. Jumper wires (female-female): breakout **P19 → SCL**, **P20 → SDA**, **3V → VCC** and **GND → GND**
   of the PCA9685 (its upright end pins). AMS1117 **OUT → 3V** of the breakout, AMS1117 **GND → GND**.
   The AMS1117 **IN** and the PCA9685's **V+ screw terminal** get the buck's 5 V later (section 5).
6. Push the micro:bit into the socket, **display facing away from the PCA9685**.

### Which part goes where

| Part | Where it goes | Fixed with |
|---|---|---|
| Chassis (printed, dark) | The body. Hip servos in the side walls, electronics carrier on the floor pads, power switch in the back wall, battery and buck underneath. | — |
| 4 × hip servo (MG90S) | In the 4 side-wall windows, pushed in from outside, shaft outward near the top | 2 ear screws each |
| 2 × 18650 holder | Under the floor, cells facing down | 2 velcro straps through the 4 slots |
| Buck converter | Under the floor, in front of the battery | Foam tape |
| Electronics carrier + micro:bit | On the 4 floor pads, micro:bit socket at the front | Foam tape |
| Rocker switch | In the back wall | Clips in |
| Roof cover (printed, translucent or orange) | On top, the neck at the front, the micro:bit's top edge through its slot | 4 × M3 × 10 into the corner posts |
| TT gear motor | Under the roof at the rear, shaft up through the big hole | 2 × M3 × 25 from the top + 2 nuts |
| Neck servo (SG90) | In the roof's front window, from the top, shaft up | 2 ear screws |
| Crank + tail (printed) | Crank on the motor shaft, tail on the pivot boss | M3 × 10 pivot screw |
| 4 × knee servo (MG90S) | In the thighs, pushed in from the outer face | 2 ear screws each |
| 4 thighs, 4 shins (printed) | On the hip and knee servo shafts, from the outside | The horn screw |
| HC-SR04P + head (printed) | Eyes slide into the head from behind, head on the neck servo | Zip tie + horn screw |

![Which part goes where](Images/guide/guide_00_parts_map.png)

### Step 1: Hip servos into the side walls

![Step 1: hip servos](Images/guide/guide_01_hip_servos.png)

Push each hip servo into its window **from the outside**, shaft pointing outward and near the top.
The ears rest on the outer face of the wall. Fix with the 2 ear screws into the pilot holes. The
cable stays inside the chassis and runs along the floor to the electronics carrier.

> **Servo screws:** the pilot holes are 2.0 mm, sized for the small M2 self-tapping screws that come with SG90 / MG90S servos.
> Turn each screw in slowly and straight, and stop as soon as the ear is held: PLA is hard and a tiny screw snaps easily.
> Still hard to turn? Open the hole with a 2 mm drill, or set `PILOT = 2.1` in `CAD/dog_generator.py` and reprint.
> Too loose? Set it to 1.9 mm.

### Step 2: Battery and buck converter

![Step 2: battery and buck converter](Images/guide/guide_02_battery_buck.png)

Underneath the floor: the battery holder in the middle (cells facing down so you can change them),
held by 2 velcro straps through the 4 slots. **Set the buck converter to 5.0 V before you connect
anything to it**, then stick it with foam tape in front of the battery. The power wires go up
through the hole in the floor.

### Step 3: Power switch, electronics carrier and micro:bit

![Step 3: board](Images/guide/guide_03_board.png)

1. Clip the rocker switch into the cut-out in the **back wall** and wire it between the battery + and the buck IN+.
2. Stick the electronics carrier on the 4 raised pads with foam tape: micro:bit socket at the **front**
   (display facing forward). The straps pass under the board.
3. Connect the buck's 5 V OUT+ / OUT– to the PCA9685's V+ screw terminal and the AMS1117 IN / GND, with the
   capacitor across them.
4. Stick the **DRV8833** module under the body next to the buck converter with foam tape. Its VCC goes to the
   switched battery +, its IN1 / IN2 to the PCA9685's channel 15 / 14 PWM pins (section 5).

### Step 4: Under the roof

![Step 4: roof](Images/guide/guide_04_roof.png)

- **TT motor:** shaft up through the big hole at the rear of the roof, gearbox underneath. 2 × M3 × 25
  from the top (the heads sit in the counterbores) with 2 nuts under the gearbox. Some TT gearboxes
  have a small plastic locating peg beside the shaft: if it stops the motor sitting flat, snip it off.
- **Neck servo:** drops into the front window from the top, shaft up, ears on the roof, 2 ear screws.
- **micro:bit slot:** the narrow slot just behind the neck is where the top edge of the micro:bit comes through. Keep it clear.

### Step 5: Crank and tail

![Step 5: tail](Images/guide/guide_05_tail.png)

Press the crank onto the motor shaft (the D-shaped hole only fits one way). It should be a snug push fit.
If it is too tight, open the hole with a 5.5 mm drill turned by hand. If it is loose, add a drop of glue, or make
`SHAFT_D` and `SHAFT_FLAT` 0.1 mm smaller in `dog_generator.py` and reprint. Put the tail lever over
the pivot boss with the crank pin in its slot and screw the M3 × 10 into the boss: **snug, not
tight**, the tail must swing freely. Turn the motor shaft by hand: the tail wags about ±19°.

### Step 6: Knee servos into the thighs

![Step 6: knee servos](Images/guide/guide_06_knee_servos.png)

Push each knee servo into a thigh **from the outer face** (the flat side without ribs), shaft at
the knee end pointing out. Fix with the 2 ear screws. Make all 4 the same.

### Step 7: Wire, flash, centre all 9 servos

![Step 7: wiring](Images/guide/guide_07_wiring.png)

1. **Wire everything** as in section 5. Plug in the 8 leg servos (brown on **GND**, orange on **PWM**):
   front-left hip S1, knee S2 · front-right hip S3, knee S4 · rear-left hip S5, knee S6 · rear-right
   hip S7, knee S8. The neck servo signal goes to **P8**. The knee servo cables come in through the
   notches at the top of the side walls. Do not fit the thighs and shins yet.
2. **Flash the program** (section 7). Switch on. All 9 servos go to 90° and the dog barks once.
   Leave it switched on for steps 8 and 9.

### Step 8: Fit the thighs (power ON)

![Step 8: thighs](Images/guide/guide_08_thighs.png)

**Lift the dog onto a box** so the legs hang free. Press a horn into the pocket on the inner face of
each thigh and push it onto the hip servo's shaft so the thigh points **straight down**. Turn the horn
one spline tooth at a time until it is as close as possible. Fix with the horn screw from the outside.

### Step 9: Fit the shins (power still ON)

![Step 9: shins](Images/guide/guide_09_shins.png)

Press a horn into each shin's pocket and push it onto the knee servo's shaft so the shin points
**straight forward**, level with the floor. Fix with the horn screw. When the dog stands up, the
knees bend backwards like a real dog's.

### Step 10: Eyes into the head, head onto the neck

![Step 10: head](Images/guide/guide_10_head.png)

Plug the 4 jumper wires onto the HC-SR04P pins (to P1, P2, 3V, GND). Slide the HC-SR04P into the head **from the back**,
pins down, eyes into the 2 holes, until it stops. Hold it with a zip tie through the 2 side slots.
Press the neck horn into the pocket under the chin, set the head on the neck servo **facing forward**
and fix it with the horn screw (the screwdriver goes through the hole in the top of the head). Leave
a loose loop in the 4 wires so the head can turn ±70°.

### Step 11: Roof on

![Step 11: roof](Images/guide/guide_11_roof.png)

Plug the tail motor into M1 and check the eyes and the neck servo are wired (section 5). Put the
roof on with the head at the front, guiding the micro:bit's top edge up through its slot, and fix it
with 4 × M3 × 10 into the corner posts.

![Finished robot](Images/guide/guide_12_finished.png)

**Finally, run the joint test and trim the servos** (section 8) so it stands level.

## 7. The micro:bit program (MakeCode)

**Flash the ready-made file (easiest):**

1. Plug the micro:bit into the computer with a micro-USB **data** cable (the socket is on the top
   edge that sticks out of the roof). A drive called **MICROBIT** appears.
2. Drag **`MakeCode/NafsanDog_microbit.hex`** onto it. The yellow LED flashes, and the program starts when it stops.

**Open it in the editor to change it:**

1. Go to **https://makecode.microbit.org**.
2. Choose **Import → Import File**, then pick the `.hex` file.
3. The Bluetooth extension is included. Edit, then **Download** and drag the new `.hex` onto MICROBIT.

**Settings at the top of `robot.ts`:** `TRIM` (servo trims, section 8), `DIR` (servo directions),
`STRIDE`, `LIFT`, `AVOID_CM` (gait and behaviour), `TAIL_SPEED` (how fast the tail wags, 0–255).

The project is set to **"No pairing required"**: any phone can connect without a PIN.

**Behaviour**

- **Manual:** hold a direction in the app. The dog walks while you hold and stops when you let go.
- **Auto avoid:** it walks forward. If something is closer than 25 cm it stops, barks, looks left and
  right, and turns towards the more open side (or backs off if both are blocked).
- **Follow me:** hold your hand in front of its eyes. Closer than 12 cm it backs off, 12–20 cm it
  stands and wags, further away (up to 50 cm) it walks towards you.
- **Bark:** played on the micro:bit V2's built-in speaker.
- **Failsafe:** the app repeats the held button every 200 ms. If the phone disconnects, the dog stops within 0.7 s.
- **Telemetry:** the app shows the distance the eyes see.
- **micro:bit display** (glows through a translucent roof): a sleeping face = waiting, a tick = connected,
  a rabbit = walking, a happy face = tricks, a target = calibrate, a surprised face = auto avoid, a heart = follow me.
- **micro:bit buttons:** **A** = calibrate pose, **B** = happy, **A+B** = auto avoid on / off. The
  micro:bit sits inside the dog, so these are mainly for testing before the roof goes on.
- **Joint limits:** thigh –85° … +30° (rear thighs ≤ –10°), knee 20° … 160°, head ±70°.
  `check_fit.py` tests this whole range for collisions, and every trick key-frame and the walking path.

**Commands** (text over the Bluetooth UART, each followed by a newline). Any "Bluetooth UART" app can send them.

| Key | Action | Key | Action |
|---|---|---|---|
| F B L R S | forward, back, turn left, turn right, stop | G I H J | curves: fwd-left, fwd-right, back-left, back-right |
| 0–9, q | speed slow … fast | U u | body higher / lower |
| K k | trot / walk gait | P | stand |
| O Z | sit / lie down | X | give paw |
| Y E | play bow / dance | Q z | happy (wag + bark + bounce) / push-ups |
| < > ^ | look left / right / straight | T | look around |
| W w | tail wag on / off | V v | bark on / off |
| A N M | auto-avoid / follow me / manual | C | calibrate: every servo to 90° (dog on a box!) |
| ! | joint test | D | stop everything |

## 8. Joint test and trimming (after assembly)

**Lift the dog onto a box first** so the legs hang free.

**1. Joint test** — send `!` (or tap **JOINT TEST**). Each joint in turn swings 25° and back twice,
with a beep: FL hip, FL knee, FR hip, FR knee, RL hip, RL knee, RR hip, RR knee, then the head.
Every **thigh must swing forward** (towards the head), every **shin must swing forward**, and the
**head must turn left**. If one moves the wrong way, flip its sign in `DIR` in `robot.ts` and
flash again. The defaults (`-1, -1, 1, 1, -1, -1, 1, 1, 1`) are right for most SG90 / MG90S
servos mounted as described: the left and right legs are mirror images.

**2. Calibrate** — send `C` (or tap **CALIBRATE**). Every servo goes to 90°:

- Each thigh should point straight down.
- Each shin should point straight forward, level.
- The head should look straight ahead.

A spline tooth is about 15–17°, so some joints will be a few degrees off. Correct them in `robot.ts`:
`TRIM` (degrees, order FL-hip, FL-knee, FR-hip, FR-knee, RL-hip, RL-knee, RR-hip, RR-knee, neck). Flash again.

**3. Stand** — send `P` and put the dog on the floor. All 4 feet should touch, body level.

## 9. Phone app

![Phone app](Images/phone_app.png)

The app is one web page, `PhoneApp/NafsanDog_Controller.html`. It uses Web Bluetooth to talk to
the micro:bit directly.

1. **Put it on the phone.** Copy the file to the phone and open it in **Chrome** (Android), or host
   the `PhoneApp` folder on any https site, for example GitHub Pages. On an iPhone or iPad, open it
   in the free **Bluefy** browser, because Safari has no Web Bluetooth. Chrome or Edge on a laptop
   also work.
2. Switch the dog on. Tap **CONNECT** and pick **"BBC micro:bit [xxxxx]"**. On Android, allow
   Bluetooth / "Nearby devices" when asked.
3. Chrome menu → **Add to Home screen** makes it open like an app.

The screen has:

- **D-pad:** forward, back, turn left / right and 4 curves. Hold to walk, ■ to stop.
- **Speed slider** (1–10).
- **Tricks:** STAND, SIT, LIE DOWN, GIVE PAW, PLAY BOW, DANCE, HAPPY, PUSH-UPS, LOOK AROUND, BARK (hold) and TAIL (wag on / off).
- **Head:** ◀ HEAD, HEAD ●, HEAD ▶.
- **Modes:** MANUAL, AUTO AVOID, FOLLOW ME, BODY ▼ / ▲, GAIT (trot or walk).
- **Setup:** CALIBRATE, JOINT TEST, STOP ALL.
- **Live readout** of the distance the eyes see.

## 10. Changing the design

```
cd CAD
pip install manifold3d numpy pillow
python dog_generator.py        # parts + pictures (CAD/build, Images)
python check_fit.py            # must end with "ALL CHECKS PASSED"
python bed_layouts.py          # print beds -> STL/
python colour_parts.py         # 2 plates of 220 mm, one STL per colour -> STL/by_colour/
python design_sheet.py         # 2D design sheet -> Images/
python dog_wiring.py           # wiring diagram -> Images/
python assembly_guide.py       # step-by-step pictures -> Images/guide/ (a few minutes)
python kit_photo.py            # electronics kit picture -> Images/dog_electronics_kit.png
python animate.py              # 3D animation -> Images/dog_animation.mp4 + .gif (about 1 hour, needs ffmpeg)
python build_guide_pdf.py      # this README -> "Nafsan Dog Robot R1 (microbit) - Build Guide.pdf" (needs Chrome or Edge)
cd ../PhoneApp
python build_app.py            # phone app -> NafsanDog_Controller.html
cd ../../Common
python build_firmware.py       # MakeCode/robot.ts -> .hex (needs Node.js + pxt, see Common/)
```

**What `check_fit.py` tests (111 checks, all passing, see `CAD/check_fit_report.txt`):**

- **Parts:** every printed part is one solid piece.
- **Servos:** all 9 servos fit their windows with 0.3 mm clearance, can be pushed in, and every ear screw lines up with a solid pilot hole.
- **Horns:** each horn fits its pocket, has no more than 0.45 mm play and is locked against turning. Every horn screw can be reached with a screwdriver.
- **Roof, motor and tail:** the roof screws line up with the corner posts, the TT motor and its screws fit and clear the electronics carrier and its plugs, the crank pin drives the tail through a full turn with the tail clear of the roof, and the pivot screw grips the boss.
- **Head:** the HC-SR04P (with its plugs) slides into the head and is held there, the eyes stick out of their holes, and the zip tie fits.
- **Assembly:** nothing clashes in the assembled dog (servos, battery, buck, electronics carrier and plugs, micro:bit, switch, motor, screws). The micro:bit's top edge passes through the roof slot and the rocker switch fits the back wall.
- **Motion:** each leg moves through its whole firmware range without hitting the body or its own servo; neighbouring legs never touch each other; the head turns ±70° and the tail makes a full cycle without hitting anything.
- **Brick studs:** the studs are the standard brick size on the 8 mm grid, and a 1 × 2 brick on the roof, front, back or under the body sits flat and stays clear of the battery, head, tail and all 4 legs through their whole range.
- **Standing and the program:** all 4 feet on the ground, 33 mm clearance, the program's geometry and joint limits match the model, the walking path at every speed and body height stays inside the tested range, every trick key-frame is reachable, sitting tilts nose-up, lying puts the belly down, and the dog stays balanced on 3 legs while giving the paw.

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| No MICROBIT drive | Use a data cable (some are charge-only). Try another USB port. |
| Phone doesn't find the micro:bit | Use Chrome on Android or Bluefy on iPhone. Switch the phone's Bluetooth and location on. Make sure the dog shows the sleeping face (program running). Close any other app connected to it. |
| micro:bit resets when the legs move or the tail starts, servos twitch | The buck must give 5 V at 3 A or more, with the capacitor. Check all grounds are joined. Charge the cells. |
| Nothing moves at all | Check the buck output is 5 V and reaches the PCA9685's V+ terminal, and that P19 / P20 go to SCL / SDA. |
| A leg moves the wrong way | Run the joint test (`!`) and flip that joint's `DIR` sign (section 8). |
| Walks in circles / a leg drags | Check the trims (section 8). In calibrate pose all thighs straight down, all shins level. |
| Sags, can't stand up, servos hot | Use MG90S servos for the legs. Lower the body (`u`). Check the battery is charged. |
| Head doesn't turn | The neck servo plugs onto PCA9685 channel **8**. |
| Tail doesn't wag | Check the TT motor wires in M1. Test: send `W`. The pivot screw may be too tight. |
| Eyes always read 0 or -- | Use an HC-SR04P (3.3 V version). TRIG on P1, ECHO on P2, VCC on 3V. Check the wires didn't pull out when the head turned. |
| Slips on smooth floors | Add rubber tips to the feet. Use the walk gait and a slower speed. |

## Licence

© 2026 NAFSAN ROBOTICS. The whole project (3D designs, STL files, pictures, this guide and all code
in `CAD/`, `MakeCode/` and `PhoneApp/`) is licensed **CC BY-NC-SA 4.0**: free to build, change and
share for **non-commercial** use, with credit, under the same licence. Selling printed parts, kits
or robots made from these files needs written permission. See [LICENSE](LICENSE).

BBC micro:bit is a trademark of the Micro:bit Educational Foundation. NAFSAN ROBOTICS is not connected with or endorsed by the Foundation. LEGO® is a trademark of the LEGO Group, which does not sponsor or endorse this project.
