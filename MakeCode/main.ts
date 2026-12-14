// ============================================================================
//  NAFSAN micro:bit robots - shared core (same in every robot)
//  * Generic PCA9685 16-channel servo board (the common blue "16-channel 12-bit PWM / servo
//    driver"), I2C address 0x40 (no address jumpers bridged), wired to the micro:bit's I2C:
//    SDA -> P20, SCL -> P19, VCC -> 3V3, GND -> G (all on the breakout's I2C header)
//      servo S1..S8  -> PCA9685 channel 0..7       (50 Hz, pulse in microseconds)
//      servo S9      -> channel 8                  (only the Dog uses it: neck)
//      motor M1..M4  -> channel pairs (14,15) (12,13) (10,11) (8,9) -> IN1 / IN2 of the
//                       DRV8833 motor-driver modules (2 motors per module)
//  * Bluetooth LE UART: the phone app sends text commands ending in a newline
//  * HC-SR04P ultrasonic sensor (3.3 V version) on P1 (TRIG) / P2 (ECHO)
//  No extensions needed except "bluetooth" (already in pxt.json).
// ============================================================================

namespace drv {
    const ADDR = 0x40
    // IN1 / IN2 channels of M1..M4
    const M_IN1 = [14, 12, 10, 8]
    const M_IN2 = [15, 13, 11, 9]
    // The DRV8833 gives the motors the full battery voltage (7.4 V); TT motors are 3-6 V motors,
    // so full speed (255) is limited to this share of the time.
    export let MOTOR_MAX_PCT = 75
    let ready = false

    function w8(reg: number, v: number) {
        const b = pins.createBuffer(2)
        b[0] = reg
        b[1] = v
        pins.i2cWriteBuffer(ADDR, b)
    }

    function r8(reg: number): number {
        pins.i2cWriteNumber(ADDR, reg, NumberFormat.UInt8BE, true)
        return pins.i2cReadNumber(ADDR, NumberFormat.UInt8BE)
    }

    /** Wake the PCA9685, 50 Hz, auto-increment on, every output off. */
    export function init() {
        w8(0x00, 0x00)
        const old = r8(0x00)
        w8(0x00, (old & 0x7F) | 0x10)          // sleep
        w8(0xFE, 121)                          // prescale: 25 MHz / 4096 / 50 Hz - 1
        w8(0x00, old)
        control.waitMicros(5000)
        w8(0x00, old | 0xA1)                   // restart + auto-increment + all-call
        w8(0x01, 0x04)                         // outputs push-pull (totem pole)
        ready = true
    }

    /** One PWM channel: on at 0, off at `off` (0..4095; 4095 = fully on). */
    export function pwm(ch: number, off: number) {
        if (!ready) init()
        off = Math.max(0, Math.min(4095, Math.round(off)))
        const b = pins.createBuffer(5)
        b[0] = 0x06 + 4 * ch
        if (off >= 4095) {                     // full on: bit 12 of ON_H
            b[1] = 0
            b[2] = 0x10
            b[3] = 0
            b[4] = 0
        } else {
            b[1] = 0
            b[2] = 0
            b[3] = off & 0xFF
            b[4] = (off >> 8) & 0x0F
        }
        pins.i2cWriteBuffer(ADDR, b)
    }

    /** Servo S1..S9, pulse in microseconds (0 = signal off, the servo goes limp). */
    export function servoUs(s: number, us: number) {
        pwm(s - 1, us <= 0 ? 0 : us * 4096 / 20000)
    }

    /** Servos S1..S8 in one I2C write. us[0] = S1 ... us[7] = S8 (shorter arrays: the rest off). */
    export function servosUs(us: number[]) {
        if (!ready) init()
        const b = pins.createBuffer(33)
        b[0] = 0x06                            // channel 0 = S1 first
        for (let ch = 0; ch < 8; ch++) {
            const v = ch < us.length && us[ch] > 0 ? Math.round(us[ch] * 4096 / 20000) : 0
            const i = 1 + 4 * ch
            b[i] = 0
            b[i + 1] = 0
            b[i + 2] = v & 0xFF
            b[i + 3] = (v >> 8) & 0x0F
        }
        pins.i2cWriteBuffer(ADDR, b)
    }

    /** Servo angle 0..180 deg -> pulse 544..2400 us (the same scale as the Arduino Servo library,
     *  so every angle tested in the CAD fit checks means the same thing here). */
    export function angleUs(deg: number): number {
        deg = Math.max(0, Math.min(180, deg))
        return 544 + deg * 1856 / 180
    }

    /** DC motor M1..M4, speed -255..255 (+ = "forward" as wired: motor red wire on OUT1 / OUT3). */
    export function motor(m: number, speed: number) {
        if (m < 1 || m > 4) return
        speed = Math.max(-255, Math.min(255, speed))
        const v = Math.abs(speed) * 4095 * MOTOR_MAX_PCT / (255 * 100)
        if (speed >= 0) {
            pwm(M_IN2[m - 1], 0)
            pwm(M_IN1[m - 1], v)
        } else {
            pwm(M_IN1[m - 1], 0)
            pwm(M_IN2[m - 1], v)
        }
    }

    export function motorsOff() {
        for (let m = 1; m <= 4; m++) motor(m, 0)
    }
}

namespace sonar {
    let trig = DigitalPin.P1
    let echo = DigitalPin.P2

    export function setPins(t: DigitalPin, e: DigitalPin) {
        trig = t
        echo = e
    }

    /** Distance in cm (400 = nothing in range). */
    export function cm(): number {
        pins.setPull(echo, PinPullMode.PullDown)
        pins.digitalWritePin(trig, 0)
        control.waitMicros(2)
        pins.digitalWritePin(trig, 1)
        control.waitMicros(10)
        pins.digitalWritePin(trig, 0)
        const us = pins.pulseIn(echo, PulseValue.High, 23000)
        if (us <= 0) return 400
        return Math.min(400, Math.idiv(us, 58))
    }
}

namespace link {
    export let connected = false
    export let lastCmd = 0
    let handler: (c: string) => void = null

    /** Start the Bluetooth UART; every character received is passed to `h`. */
    export function start(h: (c: string) => void) {
        handler = h
        bluetooth.startUartService()
        bluetooth.onBluetoothConnected(function () {
            connected = true
            lastCmd = control.millis()
        })
        bluetooth.onBluetoothDisconnected(function () {
            connected = false
            if (handler) handler("D")          // link lost: stop everything
        })
        bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
            const s = bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine))
            lastCmd = control.millis()
            for (let i = 0; i < s.length; i++) {
                const c = s.charAt(i)
                if (c != "\r" && c != " " && handler) handler(c)
            }
        })
    }

    export function send(s: string) {
        if (connected) bluetooth.uartWriteString(s + "\n")
    }
}

function clamp(v: number, lo: number, hi: number): number {
    return v < lo ? lo : (v > hi ? hi : v)
}

/** 0..1 eased (cosine) */
function smooth(s: number): number {
    return 0.5 - 0.5 * Math.cos(Math.PI * s)
}

/** Short tone on the micro:bit V2 speaker, without stopping the program. */
function beep(ms: number, hz: number) {
    control.inBackground(function () {
        music.playTone(hz, ms)
    })
}

// ============================================================================
//  NAFSAN DOG R1 - micro:bit edition: 3D-printed robot dog, Bluetooth LE
// ============================================================================
//  Hardware : BBC micro:bit V2 on a micro:bit breakout board + a PCA9685 16-channel servo board
//             8 x SG90 / MG90S leg servos on S1..S8 (per leg: HIP swings the thigh,
//                                                    KNEE bends the leg)
//               S1 FL hip  S2 FL knee  S3 FR hip  S4 FR knee
//               S5 RL hip  S6 RL knee  S7 RR hip  S8 RR knee
//             1 x SG90 neck servo on PCA9685 channel 8 (S9)
//             HC-SR04P eyes in the head: TRIG -> P1, ECHO -> P2 (3V / GND from the breakout)
//             TT gear motor + crank = wagging tail, on M1 (DRV8833 OUT1 / OUT2)
//             the micro:bit's own speaker barks
//             2 x 18650 -> switch -> breakout power (micro:bit) and 5 V 3 A buck -> PCA9685 V+ (servos)
//  Phone app: PhoneApp/NafsanDog_Controller.html (Web Bluetooth), or any
//             Bluetooth UART app that sends the characters below + newline.
//
//  Commands:  F forward  B back  L turn left  R turn right  S stop
//             G fwd-left I fwd-right  H back-left  J back-right (curves)
//             0..9 speed (slow..fast)   q fastest
//             U / u  body higher / lower        K trot (fast)   k walk (4-beat, steady)
//             P stand   O sit   Z lie down      Y play bow      E dance   z push-ups
//             X give paw   Q happy (wag + bark + bounce)        T look around
//             W / w  tail wag on / off          V / v  bark on / off
//             < > look left / right   ^ look straight ahead
//             A auto obstacle-avoid  N follow-me (keeps a hand's distance)  M manual
//             C calibrate: every servo to 90 deg (lift the dog first!)
//             !  joint test: each joint in turn swings FORWARD, then the head turns LEFT
//             D  stop everything     #  app hello: failsafe + distance telemetry
//  micro:bit buttons:  A = calibrate   B = happy   A+B = auto avoid on / off
//
//  CAD/check_fit.py reads the numbers and the key frames below and tests them against the 3D model.
// ============================================================================

// servo order everywhere: FL hip, FL knee, FR hip, FR knee, RL hip, RL knee, RR hip, RR knee, NECK

// ---------------- calibration ----------------
// fine trim in degrees, after the horns are fitted in calibrate pose (see the guide)
const TRIM = [0, 0, 0, 0, 0, 0, 0, 0, 0]
// Run the joint test ('!'): every joint must move FORWARD (thigh towards the head,
// shin towards the head) and the head must turn LEFT. If one moves the other way, flip its 1 / -1.
const DIR = [-1, -1, 1, 1, -1, -1, 1, 1, 1]

// ---------------- geometry (matches the 3D model, do not change) ----------------
const L1 = 45.0          // thigh: hip axis -> knee axis (mm)
const L2 = 50.0          // shin: knee axis -> foot centre (mm)
const STAND_H = 74.0     // hip axis -> foot centre when standing (mm)
// joint limits, tested collision-free in CAD/check_fit.py
// hip = thigh angle from straight down (+ = forward), knee = bend (0 = straight leg),
// shin = hip + knee = shin angle from straight down
const HIP_MIN = -85.0, HIP_MAX = 30.0, REAR_HIP_MAX = -10.0
const KNEE_MIN = 20.0, KNEE_MAX = 160.0
const SHIN_MIN = 0.0, SHIN_MAX = 150.0, REAR_SHIN_MAX = 70.0
const PAN_MIN = -70.0, PAN_MAX = 70.0

// ---------------- tuning ----------------
const STRIDE = 22        // half step length (mm) walking straight
const TURN = 16          // half step length (mm) turning on the spot
const STRIDE_MAX = 26    // never more than this (curves add both)
const REAR_X = -4        // rear feet step 4 mm behind the hips (keeps the rear thighs clear)
const LIFT = 18          // how high a stepping foot lifts (mm)
const HEIGHT_MIN = -8, HEIGHT_MAX = 8   // body height adjust (mm)
const MAX_STEP = 2.5     // fastest foot movement outside the gait: mm per 20 ms tick
const TICK_MS = 20       // 50 Hz control loop
const FAILSAFE_MS = 700
const AVOID_CM = 25      // auto mode: obstacle closer than this -> look around, turn away
const TAIL_SPEED = 200   // tail motor speed on M1 (0..255)

// ---------------- scripted tricks (key frames) ----------------
// each frame: foot x of FL FR RL RR (mm), foot depth h of FL FR RL RR (mm), head pan (deg),
//             flags (1 = tail wags, 2 = bark at the start of the frame), time to get there (x10 ms)
const SIT = [
    [8, 8, -4, -4, 74, 74, 60, 60, 0, 0, 40],
    [8, 8, -4, -4, 74, 74, 44, 44, 0, 1, 50],
]
const LIE = [
    [0, 0, 0, 0, 60, 60, 60, 60, 0, 0, 50],
    [0, 0, 0, 0, 41, 41, 41, 41, 0, 0, 60],
]
const PAW = [                  // sit, then give the front-left paw
    [8, 20, -4, -4, 74, 74, 44, 44, 0, 0, 60],
    [40, 20, -4, -4, 30, 74, 44, 44, 10, 1, 50],
    [46, 20, -4, -4, 12, 74, 44, 44, 10, 1, 30],
    [40, 20, -4, -4, 30, 74, 44, 44, 10, 1, 30],
    [46, 20, -4, -4, 12, 74, 44, 44, 10, 1, 30],
    [40, 20, -4, -4, 30, 74, 44, 44, 10, 1, 30],
    [8, 20, -4, -4, 74, 74, 44, 44, 0, 0, 50],
    [0, 0, 0, 0, 74, 74, 74, 74, 0, 0, 60],
]
const BOW = [                  // play bow: chest down, tail up and wagging
    [14, 14, 0, 0, 46, 46, 80, 80, 0, 3, 60],
    [14, 14, 0, 0, 46, 46, 80, 80, 25, 1, 40],
    [14, 14, 0, 0, 46, 46, 80, 80, -25, 1, 50],
    [14, 14, 0, 0, 46, 46, 80, 80, 0, 3, 40],
    [0, 0, 0, 0, 74, 74, 74, 74, 0, 0, 60],
]
const DANCE = [
    [0, 0, 0, 0, 64, 64, 82, 82, 30, 1, 30],
    [0, 0, 0, 0, 82, 82, 64, 64, -30, 1, 30],
    [0, 0, 0, 0, 64, 64, 82, 82, 30, 1, 30],
    [0, 0, 0, 0, 82, 82, 64, 64, -30, 1, 30],
    [10, -10, 10, -10, 66, 80, 80, 66, 0, 1, 30],
    [-10, 10, -10, 10, 80, 66, 66, 80, 0, 1, 30],
    [10, -10, 10, -10, 66, 80, 80, 66, 0, 1, 30],
    [-10, 10, -10, 10, 80, 66, 66, 80, 0, 1, 30],
    [0, 0, 0, 0, 56, 56, 56, 56, 0, 3, 40],
    [0, 0, 0, 0, 82, 82, 82, 82, 0, 1, 25],
    [0, 0, 0, 0, 74, 74, 74, 74, 0, 0, 40],
]
const HAPPY = [
    [0, 0, 0, 0, 70, 70, 70, 70, 15, 3, 20],
    [0, 0, 0, 0, 78, 78, 78, 78, -15, 1, 20],
    [0, 0, 0, 0, 70, 70, 70, 70, 15, 3, 20],
    [0, 0, 0, 0, 78, 78, 78, 78, -15, 1, 20],
    [0, 0, 0, 0, 70, 70, 70, 70, 0, 1, 20],
    [0, 0, 0, 0, 74, 74, 74, 74, 0, 1, 30],
]
const LOOK = [
    [0, 0, 0, 0, 74, 74, 74, 74, 60, 0, 60],
    [0, 0, 0, 0, 74, 74, 74, 74, 60, 0, 50],
    [0, 0, 0, 0, 74, 74, 74, 74, -60, 0, 110],
    [0, 0, 0, 0, 74, 74, 74, 74, -60, 0, 50],
    [0, 0, 0, 0, 74, 74, 74, 74, 0, 0, 60],
]
const PUSHUPS = [
    [0, 0, 0, 0, 50, 50, 74, 74, 0, 0, 50],
    [0, 0, 0, 0, 82, 82, 74, 74, 0, 0, 50],
    [0, 0, 0, 0, 50, 50, 74, 74, 0, 0, 50],
    [0, 0, 0, 0, 82, 82, 74, 74, 0, 0, 50],
    [0, 0, 0, 0, 74, 74, 74, 74, 0, 2, 50],
]

// ---------------- state ----------------
let fx = [0, 0, 0, 0], fh = [0, 0, 0, 0]   // foot targets now: x forward of the hip, h below the hip (mm)
let tx = [0, 0, 0, 0], th = [0, 0, 0, 0]   // where the feet are heading when not walking
let pan = 0, panTgt = 0                    // head angle (deg, + = left)
let height = 0                             // body height adjust (mm)
let speedLevel = 6                         // 1..10
let trot = true                            // gait: trot (diagonal pairs) or 4-beat walk
let vx = 0, wz = 0                         // walking command: forward (-1..1), turn left (-1..1)
let phase = 0                              // gait phase 0..1
let walking = false
let tailOn = false                         // tail switched on by the app
let tailUntil = 0                          // tail wags until this time (happy moments)
let calibrating = false
let testing = false                        // joint test running
const MANUAL = 0, AVOID = 1, FOLLOW = 2
let mode = MANUAL
let smartApp = false
let stateUntil = 0
let aState = 0
let distCm = 400, distL = 0, distR = 0
let action: number[][] = null
let actionIdx = 0
let holdLast = false                       // sit / lie: stay in the last frame
let frameStart = 0
let fromX = [0, 0, 0, 0], fromH = [0, 0, 0, 0], fromPan = 0
let barking = false                        // 'V' held in the app: bark again and again
let tailRunning = false

// ---------------- sound ----------------
function bark() {
    control.inBackground(function () {
        music.playTone(650, 70)
        basic.pause(25)
        music.playTone(520, 110)
    })
}

// ============================================================================
// leg l: 0 FL, 1 FR, 2 RL, 3 RR
function isRear(l: number): boolean { return l >= 2 }

function servoDeg(i: number, deg: number): number {
    return drv.angleUs(90 + DIR[i] * deg + TRIM[i])
}

function writeNeck(deg: number) {
    drv.servoUs(9, Math.round(servoDeg(8, deg)))
}

// foot at x (forward of the hip) and h (below the hip) -> [hip, knee] (deg), knees point back
function legIK(l: number, x: number, h: number): number[] {
    let d = Math.sqrt(x * x + h * h)
    d = clamp(d, Math.abs(L1 - L2) + 1.0, L1 + L2 - 0.5)
    const phi = Math.atan2(x, h)
    const beta = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1))
    const gam = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1))
    let hip = (phi - beta) * 180 / Math.PI
    let knee = 180 - gam * 180 / Math.PI
    // keep inside the tested range (CAD/check_fit.py)
    hip = clamp(hip, HIP_MIN, isRear(l) ? REAR_HIP_MAX : HIP_MAX)
    knee = clamp(knee, KNEE_MIN, KNEE_MAX)
    const shinMax = isRear(l) ? REAR_SHIN_MAX : SHIN_MAX
    if (hip + knee > shinMax) knee = shinMax - hip
    if (hip + knee < SHIN_MIN) knee = SHIN_MIN - hip
    knee = clamp(knee, KNEE_MIN, KNEE_MAX)
    return [hip, knee]
}

function writeAll() {
    const us: number[] = []
    if (calibrating) {
        for (let i = 0; i < 8; i++) us.push(servoDeg(i, 0))
        drv.servosUs(us)
        writeNeck(0)
        return
    }
    for (let l = 0; l < 4; l++) {
        const j = legIK(l, fx[l], fh[l])
        us.push(servoDeg(2 * l, j[0]))
        us.push(servoDeg(2 * l + 1, j[1] - 90))
    }
    drv.servosUs(us)
    writeNeck(clamp(pan, PAN_MIN, PAN_MAX))
}

function standTargets() {
    for (let l = 0; l < 4; l++) { tx[l] = 0; th[l] = STAND_H + height }
}

function startAction(a: number[][], hold: boolean) {
    walking = false; vx = 0; wz = 0; calibrating = false
    action = a; actionIdx = 0; holdLast = hold; frameStart = control.millis()
    for (let l = 0; l < 4; l++) { fromX[l] = fx[l]; fromH[l] = fh[l] }
    fromPan = pan
    if ((action[0][9] & 2) != 0) bark()
}

function stopAll() {
    action = null; walking = false; vx = 0; wz = 0; calibrating = false
    standTargets()
    panTgt = 0
}

function tail(on: boolean) {
    if (on == tailRunning) return
    tailRunning = on
    drv.motor(1, on ? TAIL_SPEED : 0)
}

// ---------------- gait ----------------
const offT = [0.0, 0.5, 0.5, 0.0]
const offW = [0.25, 0.75, 0.0, 0.5]
function gaitPose(dt: number) {
    let period = 1300 - 70 * speedLevel                     // ms per full cycle: 1230 .. 600
    if (!trot) period *= 1.6
    phase += dt / period
    if (phase >= 1) phase -= 1
    // trot: diagonal pairs (FL+RR, FR+RL); walk: RL, FL, RR, FR one after the other
    const duty = trot ? 0.5 : 0.75                          // fraction of the cycle on the ground
    const h = STAND_H + height
    for (let l = 0; l < 4; l++) {
        const left = (l == 0 || l == 2)
        let a = vx * STRIDE + (left ? -wz : wz) * TURN
        a = clamp(a, -STRIDE_MAX, STRIDE_MAX)
        const c = (l >= 2) ? REAR_X : 0                     // centre of the step
        let p = phase - (trot ? offT[l] : offW[l])
        if (p < 0) p += 1
        if (p < 1 - duty) {                                 // swing: lift and move forward
            const s = p / (1 - duty)
            fx[l] = c - a + 2 * a * smooth(s)
            fh[l] = h - LIFT * Math.sin(Math.PI * s)
        } else {                                            // stance: push back at constant speed
            const s = (p - (1 - duty)) / duty
            fx[l] = c + a - 2 * a * s
            fh[l] = h
        }
    }
}

function drive(x: number, w: number) {
    action = null; calibrating = false
    if (!walking) { walking = true; phase = 0 }
    vx = x; wz = w
}

function halt() { walking = false; vx = 0; wz = 0; standTargets() }

// ---------------- joint test ----------------
// servo angle (deg from 90) of joint i in the standing pose; the neck looks ahead
function jointBase(i: number): number {
    if (i == 8) return 0
    const j = legIK(Math.idiv(i, 2), 0, STAND_H + height)
    return (i % 2 == 0) ? j[0] : j[1] - 90
}

// each joint in turn swings 25 deg FORWARD (head: LEFT) and back, twice, with a rising beep
function jointTest() {
    if (testing) return
    stopAll()
    testing = true
    control.inBackground(function () {
        for (let i = 0; i < 9; i++) {
            const b = jointBase(i)
            for (let r = 0; r < 2; r++) {
                beep(40, 1500 + 150 * i)
                for (let d = 0; d <= 25; d += 5) { setJoint(i, b + d); basic.pause(25) }
                basic.pause(250)
                for (let d = 25; d >= 0; d -= 5) { setJoint(i, b + d); basic.pause(25) }
                basic.pause(200)
            }
        }
        testing = false
    })
}

function setJoint(i: number, deg: number) {
    if (i == 8) writeNeck(deg)
    else drv.servoUs(i + 1, servoDeg(i, deg))
}

// ---------------- commands ----------------
function handle(c: string) {
    if (c >= "0" && c <= "9") { speedLevel = c.charCodeAt(0) - 48 + 1; return }
    if (c == "F") drive(1, 0)
    else if (c == "B") drive(-1, 0)
    else if (c == "L") drive(0, 1)
    else if (c == "R") drive(0, -1)
    else if (c == "G") drive(1, 0.7)
    else if (c == "I") drive(1, -0.7)
    else if (c == "H") drive(-1, -0.7)
    else if (c == "J") drive(-1, 0.7)
    else if (c == "S") { if (mode == MANUAL && walking) halt() }
    else if (c == "q") speedLevel = 10
    else if (c == "U") { height = Math.min(height + 4, HEIGHT_MAX); if (!walking && !action) standTargets() }
    else if (c == "u") { height = Math.max(height - 4, HEIGHT_MIN); if (!walking && !action) standTargets() }
    else if (c == "K") trot = true
    else if (c == "k") trot = false
    else if (c == "P") { mode = MANUAL; stopAll() }
    else if (c == "O") { mode = MANUAL; startAction(SIT, true) }
    else if (c == "Z") { mode = MANUAL; startAction(LIE, true) }
    else if (c == "X") { mode = MANUAL; startAction(PAW, false) }
    else if (c == "Y") { mode = MANUAL; startAction(BOW, false) }
    else if (c == "E") { mode = MANUAL; startAction(DANCE, false) }
    else if (c == "Q") { mode = MANUAL; startAction(HAPPY, false) }
    else if (c == "T") { if (!walking) startAction(LOOK, false) }
    else if (c == "z") { mode = MANUAL; startAction(PUSHUPS, false) }
    else if (c == "<") panTgt = clamp(panTgt + 20, PAN_MIN, PAN_MAX)
    else if (c == ">") panTgt = clamp(panTgt - 20, PAN_MIN, PAN_MAX)
    else if (c == "^") panTgt = 0
    else if (c == "W") tailOn = true
    else if (c == "w") tailOn = false
    else if (c == "V") { barking = true; bark() }
    else if (c == "v") barking = false
    else if (c == "A") { mode = AVOID; aState = 0; action = null; beep(80, 2200) }
    else if (c == "N") { mode = FOLLOW; aState = 0; action = null; beep(80, 2600) }
    else if (c == "M") { mode = MANUAL; stopAll() }
    else if (c == "C") { mode = MANUAL; stopAll(); height = 0; calibrating = true }
    else if (c == "!") { mode = MANUAL; jointTest() }
    else if (c == "D") { mode = MANUAL; stopAll(); barking = false; tailOn = false; music.stopAllSounds() }
    else if (c == "#") { smartApp = true; beep(60, 2600) }
}

// ---------------- auto modes ----------------
function autoAvoid(now: number) {
    if (aState == 0) {                                       // walk until something is close
        panTgt = 0
        if (distCm < AVOID_CM) { halt(); bark(); aState = 1; stateUntil = now + 700 }
        else drive(1, 0)
    } else if (aState == 1) {                                // look left
        panTgt = 60
        if (now > stateUntil) { distL = distCm; aState = 2; stateUntil = now + 1100 }
    } else if (aState == 2) {                                // look right
        panTgt = -60
        if (now > stateUntil) { distR = distCm; aState = 3; panTgt = 0 }
    } else if (aState == 3) {                                // decide
        if (Math.max(distL, distR) < AVOID_CM) { drive(-1, 0); aState = 4; stateUntil = now + 1500 }
        else { drive(0, distL > distR ? 1 : -1); aState = 5; stateUntil = now + 1800 }
    } else if (aState == 4) {                                // backed up: now turn
        if (now > stateUntil) { drive(0, Math.randomBoolean() ? 1 : -1); aState = 5; stateUntil = now + 2200 }
    } else if (now > stateUntil) aState = 0
}

function followMe(now: number) {
    if (distCm < 12) { drive(-1, 0); tailUntil = 0 }
    else if (distCm < 20) { if (walking) halt(); tailUntil = now + 300 }   // close: wag!
    else if (distCm < 50) drive(1, 0)
    else if (walking) halt()
    panTgt = 0
}

// ---------------- display ----------------
let shown = -1
function face() {
    let f = 0
    if (calibrating || testing) f = 1
    else if (mode == AVOID) f = 2
    else if (mode == FOLLOW) f = 6
    else if (action) f = 3
    else if (walking) f = 4
    else if (link.connected) f = 5
    if (f == shown) return
    shown = f
    if (f == 0) basic.showIcon(IconNames.Asleep)
    else if (f == 1) basic.showIcon(IconNames.Target)
    else if (f == 2) basic.showIcon(IconNames.Surprised)
    else if (f == 3) basic.showIcon(IconNames.Happy)
    else if (f == 4) basic.showIcon(IconNames.Rabbit)
    else if (f == 6) basic.showIcon(IconNames.Heart)
    else basic.showIcon(IconNames.Yes)
}

input.onButtonPressed(Button.A, function () { handle("C") })
input.onButtonPressed(Button.B, function () { handle("Q") })
input.onButtonPressed(Button.AB, function () { handle(mode == AVOID ? "M" : "A") })

// ---------------- start ----------------
sonar.setPins(DigitalPin.P1, DigitalPin.P2)
drv.init()
drv.motorsOff()
standTargets()
for (let l = 0; l < 4; l++) { fx[l] = tx[l]; fh[l] = th[l] }
for (let i = 0; i < 9; i++) {                 // one servo at a time: gentle on the battery
    if (i < 8) {
        const j = legIK(Math.idiv(i, 2), fx[Math.idiv(i, 2)], fh[Math.idiv(i, 2)])
        setJoint(i, (i % 2 == 0) ? j[0] : j[1] - 90)
    } else setJoint(8, 0)
    basic.pause(120)
}
link.start(handle)
bark()
tailUntil = control.millis() + 1500           // hello wag

// ultrasonic, auto modes, bark repeat + telemetry, 10 x per second
control.inBackground(function () {
    let n = 0
    while (true) {
        const now = control.millis()
        distCm = sonar.cm()
        if (!action && !testing) {
            if (mode == AVOID) autoAvoid(now)
            else if (mode == FOLLOW) followMe(now)
        }
        n++
        if (barking && n % 5 == 0) bark()
        if (smartApp && n % 5 == 0) link.send("Eyes " + (distCm >= 400 ? "--" : "" + distCm) + " cm")
        basic.pause(100)
    }
})

// 50 Hz motion loop
let lastTick = control.millis()
basic.forever(function () {
    const now = control.millis()
    let dt = now - lastTick
    if (dt < TICK_MS) {
        basic.pause(TICK_MS - dt)
        return
    }
    if (dt > 100) dt = TICK_MS
    lastTick = now
    // connection-lost failsafe (only with the app, which repeats held buttons)
    if (smartApp && mode == MANUAL && (walking || barking) && now - link.lastCmd > FAILSAFE_MS) {
        halt()
        barking = false
    }
    let wag = tailOn || now < tailUntil
    if (action) {                                            // key-framed trick
        const f = action[actionIdx]
        let s = (now - frameStart) / (f[10] * 10)
        if (s >= 1) s = 1
        const e = smooth(s)
        for (let l = 0; l < 4; l++) {
            fx[l] = fromX[l] + (f[l] - fromX[l]) * e
            fh[l] = fromH[l] + (f[4 + l] - fromH[l]) * e
        }
        pan = fromPan + (f[8] - fromPan) * e
        if ((f[9] & 1) != 0) wag = true
        if (s >= 1) {
            for (let l = 0; l < 4; l++) { fromX[l] = fx[l]; fromH[l] = fh[l] }
            fromPan = pan
            if (actionIdx + 1 >= action.length) {
                if (holdLast) {                              // sit / lie: stay until the next command
                    for (let l = 0; l < 4; l++) { tx[l] = fx[l]; th[l] = fh[l] }
                    panTgt = pan
                } else { standTargets(); panTgt = 0 }
                action = null
            } else {
                actionIdx++
                frameStart = now
                if ((action[actionIdx][9] & 2) != 0) bark()
            }
        }
    } else if (walking) {
        gaitPose(dt)
    } else {                                                 // move smoothly to the target pose
        for (let l = 0; l < 4; l++) {
            fx[l] += clamp(tx[l] - fx[l], -MAX_STEP, MAX_STEP)
            fh[l] += clamp(th[l] - fh[l], -MAX_STEP, MAX_STEP)
        }
    }
    if (!action) pan += clamp(panTgt - pan, -4, 4)
    tail(wag && !calibrating && !testing)
    if (!testing) writeAll()
    face()
})
