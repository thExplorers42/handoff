import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { DragInteractorEvent } from "InteractionKit.lspkg/Core/Interactor/InteractorEvent";
import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { System3 } from "UIKit.lspkg/Scripts/Themes/System-3.0/System3";
import { ThemeService } from "UIKit.lspkg/Scripts/Themes/ThemeService";
import { Lesson, library, Part, recordedLesson } from "./Lessons";

// Quarter Turn: learn a hands-on procedure from a ghost hand, or teach one by doing it once.
// Lessons are data (Lessons.ts) on one engine; "Record a lesson" turns an expert's moves into a new lesson.
// Everything here is a simulated, inert practice rig. No real equipment is connected.
// Stages: Trace (ghost shows each move, with a path) -> Follow (ghost leads and fades while you
// keep up, returns when you slip) -> From memory (no ghost; it whispers once only after a slip).

type V3 = [number, number, number];
type Color = [number, number, number, number];
type Phase = "arrive" | "intro" | "showing" | "move" | "settle" | "pause" | "roundDone" | "summary" | "record";
type Round = "trace" | "follow" | "memory";

const stageNames: Record<Round, string> = { trace: "TRACE", follow: "FOLLOW", memory: "FROM MEMORY" };
const rounds: Round[] = ["trace", "follow", "memory"];

// Housing origins sit on the front face of the panel (z = 0 is the panel face).
const centers = { isolator: new vec3(-14, 11.5, -2), plug: new vec3(9, 11.5, -2) } as const;
// Moving parts pivot here, in housing space: the isolator turns about its axis, the plug slides along X.
const gripBase = { isolator: new vec3(0, 0, 4), plug: new vec3(6, 0, 4.2) } as const;
const PLUG_TRAVEL = 8;
const parts: Part[] = ["isolator", "plug"];

// Bright palette for the additive display (dark renders transparent).
const wood: Color = [0.92, 0.70, 0.46, 1];
const woodEdge: Color = [0.98, 0.84, 0.62, 1];
const panelGrey: Color = [0.56, 0.64, 0.74, 1];
const lip: Color = [0.86, 0.91, 0.97, 1];
const plateGrey: Color = [0.84, 0.87, 0.91, 1];
const steel: Color = [0.80, 0.85, 0.91, 1];
const knobGrey: Color = [0.70, 0.74, 0.80, 1];
const safetyYellow: Color = [1, 0.82, 0.16, 1];
const handleRed: Color = [1, 0.32, 0.26, 1];
const blueDeep: Color = [0.40, 0.55, 1, 1];
const blue: Color = [0.52, 0.66, 1, 1];
const blueLight: Color = [0.74, 0.82, 1, 1];
const rubber: Color = [0.66, 0.70, 0.76, 1];
const brass: Color = [1, 0.84, 0.46, 1];
const apronBlue: Color = [0.30, 0.44, 0.70, 1];
const amber: Color = [1, 0.78, 0.22, 1];
const green: Color = [0.40, 1, 0.55, 1];
const white4: Color = [1, 1, 1, 1];
const coral: Color = [1, 0.42, 0.42, 1];
const gold: Color = [1, 0.88, 0.38, 1];
const cyan: Color = [0.45, 0.92, 1, 1];

const white = new vec4(1, 1, 1, 1);
const cyanText = new vec4(0.55, 0.97, 1, 1);
const amberText = new vec4(1, 0.82, 0.30, 1);
const greenText = new vec4(0.50, 1, 0.62, 1);
const coralText = new vec4(1, 0.60, 0.55, 1);
const dimText = new vec4(0.62, 0.70, 0.80, 1);
// Labels printed on the light rig surfaces: saturated mid tones so they read on the grey panel.
const nameBlue = new vec4(0.08, 0.42, 0.95, 1);
const onGreen = new vec4(0.05, 0.62, 0.25, 1);
const offAmber = new vec4(0.92, 0.55, 0.02, 1);
const badgeText = new vec4(0.07, 0.09, 0.2, 1);
const ghostCyan = [0.45, 0.92, 1] as const;
const ghostGold = [1, 0.86, 0.36] as const;

// Ghost opacity range for the adaptive Follow stage.
const GHOST_MIN = 0.08;
const GHOST_MAX = 0.8;

function child(parent: SceneObject, name: string, x = 0, y = 0, z = 0): SceneObject {
  const object = global.scene.createSceneObject(name);
  object.setParent(parent);
  object.getTransform().setLocalPosition(new vec3(x, y, z));
  return object;
}

function label(host: SceneObject, value: string, size: number, width: number, color = white, height = 4): Text {
  const text = host.createComponent("Component.Text") as Text;
  text.text = value;
  text.size = size;
  text.weight = 700;
  text.layoutRect = Rect.create(-width / 2, width / 2, -height, height);
  text.horizontalAlignment = HorizontalAlignment.Center;
  text.verticalAlignment = VerticalAlignment.Center;
  text.horizontalOverflow = HorizontalOverflow.Overflow;
  text.textFill.mode = TextFillMode.Solid;
  text.textFill.color = color;
  text.depthTest = true;
  return text;
}

// ------------------------------------------------------------------ procedural geometry (MeshBuilder)
// Flat-shaded solids with lighting baked into vertex colours, because the prop material is unlit.

const LIGHT = new vec3(-0.35, 0.75, 0.55).normalize();
const HALF = LIGHT.add(new vec3(0, 0.2, 1).normalize()).normalize();
type Xf = (p: vec3) => vec3;
const identity: Xf = (p) => p;
const v3 = (p: V3) => new vec3(p[0], p[1], p[2]);
const rotZ = (angle: number, at: vec3 = vec3.zero()): Xf => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (p) => new vec3(p.x * c - p.y * s + at.x, p.x * s + p.y * c + at.y, p.z + at.z);
};
const rotX = (angle: number, at: vec3 = vec3.zero()): Xf => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (p) => new vec3(p.x + at.x, p.y * c - p.z * s + at.y, p.y * s + p.z * c + at.z);
};

class Geo {
  private data: number[] = [];
  private count = 0;
  constructor(private flat = false) {}

  tri(a: vec3, b: vec3, c: vec3, color: Color, hint?: vec3): void {
    let n = b.sub(a).cross(c.sub(a));
    if (n.length < 1e-7) return;
    if (hint && n.dot(hint) < 0) {
      const t = b; b = c; c = t;
      n = n.uniformScale(-1);
    }
    const normal = n.normalize();
    let r = color[0], g = color[1], bl = color[2];
    if (!this.flat) {
      const lit = 0.58 + 0.48 * Math.max(0, normal.dot(LIGHT));
      const spec = 0.22 * Math.pow(Math.max(0, normal.dot(HALF)), 28);
      r = Math.min(1, r * lit + spec); g = Math.min(1, g * lit + spec); bl = Math.min(1, bl * lit + spec);
    }
    for (const p of [a, b, c]) this.data.push(p.x, p.y, p.z, normal.x, normal.y, normal.z, r, g, bl, color[3]);
    this.count += 3;
  }

  box(center: V3, size: V3, color: Color, xf: Xf = identity): void {
    const [cx, cy, cz] = center, [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const p = (sx: number, sy: number, sz: number) => xf(new vec3(cx + sx * hx, cy + sy * hy, cz + sz * hz));
    const o = xf(new vec3(cx, cy, cz));
    const faces: [V3, V3[]][] = [
      [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
      [[0, 0, -1], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]],
      [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]],
      [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
      [[0, 1, 0], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]]],
      [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
    ];
    for (const [dir, quad] of faces) {
      const hint = xf(new vec3(cx + dir[0], cy + dir[1], cz + dir[2])).sub(o);
      const [a, b, c, d] = quad.map(([x, y, z]) => p(x, y, z));
      this.tri(a, b, c, color, hint);
      this.tri(a, c, d, color, hint);
    }
  }

  // Surface of revolution. Profile points are [radius, height, knurled?]. Listing the profile
  // counter-clockwise in the (r, h) plane gives outward faces. Axis "z" or "x" (a cyclic
  // permutation, so winding is preserved).
  lathe(profile: number[][], segments: number, color: Color, axis: "z" | "x", at: V3,
    knurl = { count: 0, depth: 0 }, xf: Xf = identity, offset: [number, number] = [0, 0]): void {
    const point = (r: number, h: number, angle: number, knurled: boolean) => {
      const radius = knurled && knurl.count > 0 ? r * (1 - knurl.depth * (0.5 + 0.5 * Math.cos(knurl.count * angle))) : r;
      const a = radius * Math.cos(angle) + offset[0], b = radius * Math.sin(angle) + offset[1];
      const local = axis === "z" ? new vec3(a, b, h) : new vec3(h, a, b);
      return xf(local.add(v3(at)));
    };
    for (let i = 0; i < profile.length - 1; i++) {
      const [r0, h0, k0] = profile[i];
      const [r1, h1, k1] = profile[i + 1];
      for (let j = 0; j < segments; j++) {
        const t0 = 2 * Math.PI * j / segments, t1 = 2 * Math.PI * (j + 1) / segments;
        const a = point(r0, h0, t0, !!k0), b = point(r0, h0, t1, !!k0);
        const c = point(r1, h1, t1, !!k1), d = point(r1, h1, t0, !!k1);
        this.tri(a, b, c, color);
        this.tri(a, c, d, color);
      }
    }
  }

  // Flat disc facing +Z (or rotated by xf), as a closed thin cylinder.
  disc(center: V3, radius: number, depth: number, color: Color, segments = 24, xf: Xf = identity): void {
    this.lathe([[0, -depth / 2], [radius, -depth / 2], [radius, depth / 2], [0, depth / 2]], segments, color, "z", center, undefined, xf);
  }

  mesh(): RenderMesh {
    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal", components: 3 },
      { name: "color", components: 4 },
    ]);
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;
    const indices: number[] = [];
    for (let i = 0; i < this.count; i++) indices.push(i);
    builder.appendVerticesInterleaved(this.data);
    builder.appendIndices(indices);
    builder.updateMesh();
    return builder.getMesh();
  }
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (t: number) => t * t * (3 - 2 * t);

// Ghost hand poses, in each part's ghost-pivot space (the pivot mirrors the moving part).
// rig: position and Euler rotation (degrees) of the InteractionKit hand rig; curl in radians per joint.
// The rig's rest pose has the palm facing down, fingers along -X and the thumb toward the viewer.
// "tilt" turns the palm to face the panel; "spin" then turns the hand about the viewing axis.
const handPose = {
  isolator: { position: new vec3(7.6, -7.4, 6.4), spin: -0.8, curl: 0.95 },
  plug: { position: new vec3(-0.8, 12, 5.6), spin: Math.PI / 2, curl: 1.0 },
};
const HAND_DEBUG = false;
const MAX_STEPS = 6;
const ARRIVE_SECONDS = 4.2;
const easeOutBack = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

@component
export class QuarterTurn extends BaseScriptComponent {
  @input private propMaterial!: Material;
  @input private guideMaterial!: Material;
  @input @allowUndefined private handRig: ObjectPrefab;
  @input @allowUndefined private handMesh: ObjectPrefab;
  @input @allowUndefined private handMaterial: Material;
  @input @allowUndefined private tickSound: AudioTrackAsset;
  @input @allowUndefined private confirmSound: AudioTrackAsset;
  @input @allowUndefined private blockSound: AudioTrackAsset;
  @input @allowUndefined private completeSound: AudioTrackAsset;
  @input @allowUndefined private humSound: AudioTrackAsset;
  @input @allowUndefined private arriveSound: AudioTrackAsset;
  @input @allowUndefined private finaleSound: AudioTrackAsset;
  @input @allowUndefined private lockSound: AudioTrackAsset;
  @input @allowUndefined private recStartSound: AudioTrackAsset;
  @input @allowUndefined private recStopSound: AudioTrackAsset;
  // Crafted rig (Blender build, lighting and AO baked into one texture each). Procedural fallback if unset.
  @input @allowUndefined private bakedMaterial: Material;
  @input @allowUndefined private rigMesh: RenderMesh;
  @input @allowUndefined private rigTexture: Texture;
  @input @allowUndefined private knobMesh: RenderMesh;
  @input @allowUndefined private knobTexture: Texture;
  @input @allowUndefined private plugMesh: RenderMesh;
  @input @allowUndefined private plugTexture: Texture;

  private phase: Phase = "arrive";
  private lessonIndex = 0;
  private lessons: Lesson[] = library.slice();
  private arriveTime = 0;
  private finaleTime = -1;
  private rigRoot!: SceneObject;
  // Record a lesson.
  private moves: { part: Part; from: number; to: number; curve: number[]; seconds: number }[] = [];
  private moveStart = 0;
  private moveFrom = 0;
  private moveSamples: number[][] = [];
  private clock = 0;
  private round: Round = "trace";
  private stepIndex = 0;
  private retries = 0;
  private guidedBlocks = 0;
  private elapsed = 0;
  private settleFrom = 0;
  private calloutTime = 0;
  private shakeTime = 0;
  private shakePart: Part = "isolator";
  private blockPart: Part | null = null;
  private whisperTime = 0;
  private slips: number[] = [0, 0, 0, 0, 0, 0];
  private ready = false;
  private dragging: Part | null = null;
  private lastLocal: vec3 | null = null;
  private value: Record<Part, number> = { isolator: 0, plug: 0 };
  private ticked = false;
  // Adaptive ghost (Follow stage).
  private ghostAlpha = GHOST_MAX;
  private ghostLead = 0;
  private cleanStreak = 0;
  private idleTime = 0;
  private letGoShown = false;
  private letGoTime = 0;
  private inStep = false;
  private lastProgress = 0;
  private stallTime = 0;
  private lockTime = 0;
  private lockPart: Part = "isolator";

  private status!: Text;
  private prompt!: Text;
  private callout!: Text;
  private praise!: Text;
  private yourTurn!: Text;
  private stageTexts: Text[] = [];
  private startButton!: SceneObject;
  private followButton!: SceneObject;
  private memoryButton!: SceneObject;
  private restartButton!: SceneObject;
  private replayButton!: SceneObject;
  private nextButton!: SceneObject;
  private recordButton!: SceneObject;
  private saveButton!: SceneObject;
  private cancelButton!: SceneObject;
  private nameTexts = {} as Record<Part, Text>;
  private positionTexts = {} as Record<Part, Text[]>;
  private finaleRing!: SceneObject;
  private guidePaint!: Material;
  private handPaint!: Material;
  private housings = {} as Record<Part, SceneObject>;
  private grips = {} as Record<Part, SceneObject>;
  private hands = {} as Record<Part, SceneObject>;
  private handPivots = {} as Record<Part, SceneObject>;
  private paths = {} as Record<Part, SceneObject>;
  private stepRings = {} as Record<Part, SceneObject>;
  private stepBadges = {} as Record<Part, SceneObject>;
  private stepNumbers = {} as Record<Part, Text>;
  private blockRings = {} as Record<Part, SceneObject>;
  private lockRings = {} as Record<Part, SceneObject>;
  private marks = {} as Record<Part, SceneObject[]>;
  private pipsLit: SceneObject[] = [];
  private pipsSlip: SceneObject[] = [];
  private pipsDim: SceneObject[] = [];
  private audio = {} as Record<Part | "rig" | "finale", AudioComponent>;
  private hum!: AudioComponent;

  onAwake(): void {
    ThemeService.getInstance().setTheme(System3);
    this.guidePaint = this.guideMaterial.clone();
    this.guidePaint.mainPass.blendMode = BlendMode.Normal;
    this.guidePaint.mainPass.depthWrite = false;
    // The skinned ghost hand uses a lit PBR material with a rim highlight, so it reads as a soft glowing hand.
    this.handPaint = this.handMaterial ? this.handMaterial.clone() : this.guidePaint;
    if (this.handMaterial) {
      const pass = this.handPaint.mainPass;
      pass.blendMode = BlendMode.Normal;
      pass.depthWrite = false;
      pass.rimColor = new vec3(0.75, 1, 1);
      pass.rimIntensity = 2.2;
      pass.rimExponent = 2.4;
      pass.roughness = 0.45;
      pass.metallic = 0;
    }
    this.setGhost(0);
    const rig = child(this.getSceneObject(), "Simulated Practice Rig", 0, -31, -146);
    this.rigRoot = rig;
    rig.getTransform().setLocalScale(vec3.one().uniformScale(0.01));
    this.buildBench(rig);
    this.buildRig(rig);
    this.buildLabels(child(rig, "Rig Labels", 0, 0, 0));
    this.buildAudio(rig);
    const start = this.createEvent("DelayedCallbackEvent");
    start.bind(() => {
      this.ready = true;
      this.applyLesson();
      this.beginRound("trace", true);
      // Arrival: the rig grows in with a soft overshoot, a chime and the workshop hum.
      this.phase = "arrive";
      this.arriveTime = 0;
      this.play("rig", this.arriveSound, 0.9);
      if (this.hum && this.humSound) {
        this.hum.audioTrack = this.humSound;
        this.hum.volume = 0.25;
        this.hum.play(-1);
      }
      this.render();
    });
    start.reset(0);
    this.createEvent("UpdateEvent").bind(() => this.update());
  }

  private get lesson(): Lesson {
    return this.lessons[this.lessonIndex];
  }

  private get steps() {
    return this.lesson.steps;
  }

  private get step() {
    return this.steps[Math.min(this.stepIndex, this.steps.length - 1)];
  }

  private solid(parent: SceneObject, name: string, position: V3, build: (geo: Geo) => void, flat = false,
    material?: Material): SceneObject {
    const object = child(parent, name, ...position);
    const geo = new Geo(flat);
    build(geo);
    const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    visual.mesh = geo.mesh();
    visual.mainMaterial = material ?? this.propMaterial;
    return object;
  }

  // A ring (or ellipse) of beads, built as one mesh.
  private ring(parent: SceneObject, name: string, center: V3, rx: number, ry: number, color: Color,
    count = 28, dot = 1.1): SceneObject {
    return this.solid(parent, name, center, (geo) => {
      for (let index = 0; index < count; index++) {
        const angle = 2 * Math.PI * index / count;
        const at = new vec3(rx * Math.cos(angle), ry * Math.sin(angle), 0);
        const tangent = Math.atan2(ry * Math.cos(angle), -rx * Math.sin(angle));
        geo.box([0, 0, 0], [dot, dot * 0.6, 0.7], color, rotZ(tangent, at));
      }
    }, true);
  }

  // ---------------------------------------------------------------- bench and panel

  // A crafted mesh from the Blender build, drawn unlit with its baked lighting texture.
  private baked(parent: SceneObject, name: string, mesh: RenderMesh, texture: Texture): SceneObject {
    const object = child(parent, name);
    const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    visual.mesh = mesh;
    const material = this.bakedMaterial.clone();
    material.mainPass.baseTex = texture;
    visual.mainMaterial = material;
    // The GLBs are authored in metres; the rig works in centimetres.
    object.getTransform().setLocalScale(vec3.one().uniformScale(100));
    return object;
  }

  private get crafted(): boolean {
    return !!(this.bakedMaterial && this.rigMesh && this.rigTexture);
  }

  private buildBench(rig: SceneObject): void {
    if (this.crafted) {
      this.baked(rig, "Crafted rig", this.rigMesh, this.rigTexture);
      return;
    }
    // Wooden bench top, a front apron that carries the nameplate and buttons, and steel legs.
    this.solid(rig, "Bench", [0, 0, 0], (geo) => {
      geo.box([0, -1.4, 5], [64, 2.8, 34], wood);
      geo.box([0, -0.05, 21.6], [64, 0.5, 0.9], woodEdge);
      for (const x of [-30, 30]) for (const z of [-10, 19]) geo.box([x, -42, z], [2.6, 78, 2.6], steel);
      geo.box([0, -60, 19], [60, 2, 1.6], steel);
    });
    this.solid(rig, "Bench apron", [0, 0, 0], (geo) => {
      geo.box([0, -7.8, 21.4], [64, 10, 1.6], apronBlue);
      geo.box([0, -2.95, 22.25], [64, 0.5, 0.5], lip);
      geo.box([0, -12.65, 22.25], [64, 0.5, 0.5], lip);
    });
    // Solid upright practice panel with a bright frame lip and two rear braces.
    this.solid(rig, "Practice panel", [0, 0, 0], (geo) => {
      geo.box([0, 11.5, -4.5], [60, 23, 5], panelGrey);
      geo.box([0, 23.5, -2.2], [61.4, 1.4, 1.6], lip);
      for (const x of [-30.1, 30.1]) geo.box([x, 11.5, -2.2], [1.4, 24.4, 1.6], lip);
      for (const x of [-24, 24]) geo.box([x, 6, -9], [1.6, 12, 4], steel);
      // Pip tray on the top lip.
      geo.box([-12, 25.6, -3.2], [14, 3.4, 2.6], lip);
    });
  }

  // ---------------------------------------------------------------- the two parts

  private buildRig(rig: SceneObject): void {
    // Isolator: rotary switch. Pointer at 12 o'clock = ON, at 3 o'clock = OFF.
    const iso = child(rig, "Isolator Housing", centers.isolator.x, centers.isolator.y, centers.isolator.z);
    this.housings.isolator = iso;
    if (!this.crafted) this.solid(iso, "Isolator body", [0, 0, 0], (geo) => {
      geo.box([0, 0, 0.7], [21, 21, 1.4], plateGrey);
      geo.box([0, 0, 1.45], [21.4, 0.6, 0.1], plateGrey);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        geo.lathe([[0, 1.4], [0.9, 1.4], [0.9, 1.75], [0.6, 2.0], [0, 2.0]], 12, steel, "z", [sx * 8.9, sy * 8.9, 0]);
        geo.box([sx * 8.9, sy * 8.9, 2.02], [1.2, 0.25, 0.08], knobGrey, rotZ(0.6, new vec3(0, 0, 0)));
      }
      // Safety-yellow bezel collar the knob sits in.
      geo.lathe([[5.5, 1.4], [6.9, 1.4], [6.9, 2.0], [6.4, 2.6], [5.5, 2.6], [5.5, 1.4]], 48, safetyYellow, "z", [0, 0, 0]);
    });
    const on = this.solid(iso, "ON mark", [0, 9.3, 1.7], (geo) => geo.box([0, 0, 0], [1.8, 2.2, 0.6], green));
    const off = this.solid(iso, "OFF mark", [9.3, 0, 1.7], (geo) => geo.box([0, 0, 0], [2.2, 1.8, 0.6], amber));
    this.marks.isolator = [on, off];

    const grip = child(iso, "Isolator Grip", gripBase.isolator.x, gripBase.isolator.y, gripBase.isolator.z);
    this.grips.isolator = grip;
    const craftedKnob = this.crafted && this.knobMesh && this.knobTexture;
    if (craftedKnob) this.baked(grip, "Crafted knob", this.knobMesh, this.knobTexture);
    if (!craftedKnob) this.solid(grip, "Knurled knob", [0, 0, -4], (geo) => {
      geo.lathe([[0, 1.7], [5.1, 1.7], [5.1, 2.3], [4.7, 2.7], [4.7, 2.95], [4.7, 3.15, 1], [4.7, 5.05, 1],
        [4.7, 5.3], [4.3, 5.8], [3.4, 6.05], [0, 6.05]], 96, knobGrey, "z", [0, 0, 0], { count: 32, depth: 0.07 });
    });
    if (!craftedKnob) this.solid(grip, "T-handle", [0, 0, -4], (geo) => {
      geo.box([0, 0, 6.9], [2.8, 10.4, 2.4], handleRed);
      for (const y of [-5.2, 5.2]) geo.lathe([[0, 5.7], [1.4, 5.7], [1.4, 8.1], [0, 8.1]], 20, handleRed, "z", [0, y, 0]);
      geo.box([0, 0, 5.95], [4.4, 4.4, 0.5], handleRed);
      // White pointer stripe and arrow tip on the handle face.
      geo.box([0, 2.0, 8.16], [0.8, 5.4, 0.12], white4);
      geo.box([0, 5.0, 8.16], [1.4, 1.4, 0.12], white4, rotZ(Math.PI / 4, new vec3(0, 0, 0)));
    });
    this.paths.isolator = child(iso, "Isolator Path", 0, 0, 2.1);
    this.solid(this.paths.isolator, "path dots", [0, 0, 0], (geo) => {
      for (let index = 1; index <= 6; index++) {
        const angle = (index / 7) * Math.PI / 2;
        geo.disc([9.3 * Math.sin(angle), 9.3 * Math.cos(angle), 0], 0.5, 0.4, cyan, 10);
      }
    }, true);

    // Coupler: an industrial-style plug in a wall socket. The plug slides +X from IN (0) to OUT (+8 cm).
    const cpl = child(rig, "Coupler Housing", centers.plug.x, centers.plug.y, centers.plug.z);
    this.housings.plug = cpl;
    const axis = gripBase.plug.z;
    if (!this.crafted) this.solid(cpl, "Socket", [0, 0, 0], (geo) => {
      geo.box([-5.5, 0, 0.45], [10, 12.4, 0.9], plateGrey);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        geo.lathe([[0, 0.9], [0.7, 0.9], [0.7, 1.2], [0.45, 1.4], [0, 1.4]], 10, steel, "z", [-5.5 + sx * 3.8, sy * 5.0, 0]);
      }
      geo.box([-5.6, 0, 2.2], [7.6, 7.6, 2.8], steel);
      // Socket barrel along X, its mouth facing the plug.
      geo.lathe([[0, -9.2], [3.8, -9.2], [3.8, -1.3], [4.4, -1.0], [4.4, -0.1], [0, -0.1]], 48, blue, "x", [0, 0, axis]);
      geo.lathe([[0, -7.5], [4.0, -7.5], [4.0, -6.6], [0, -6.6]], 48, blueLight, "x", [0, 0, axis]);
      // Hinged lid, flipped open above the mouth.
      geo.box([-1.6, 5.4, axis + 0.4], [0.8, 3.0, 7.4], blueDeep, rotZ(-0.35, new vec3(0, 0, 0)));
      // Guide rail with stand-offs, under the plug.
      geo.box([6, -6.8, 2.9], [16, 1.2, 1.4], steel);
      for (const x of [-1.2, 13.2]) geo.box([x, -6.8, 1.1], [1.2, 1.2, 2.2], steel);
    });
    const inMark = this.solid(cpl, "IN mark", [2, -6.8, 3.9], (geo) => geo.box([0, 0, 0], [1.6, 2.2, 0.6], green));
    const outMark = this.solid(cpl, "OUT mark", [2 + PLUG_TRAVEL, -6.8, 3.9], (geo) => geo.box([0, 0, 0], [1.6, 2.2, 0.6], amber));
    this.marks.plug = [inMark, outMark];

    const plug = child(cpl, "Plug Grip", gripBase.plug.x, gripBase.plug.y, gripBase.plug.z);
    this.grips.plug = plug;
    const x0 = -gripBase.plug.x;
    const craftedPlug = this.crafted && this.plugMesh && this.plugTexture;
    if (craftedPlug) this.baked(plug, "Crafted plug", this.plugMesh, this.plugTexture);
    if (!craftedPlug) this.solid(plug, "Industrial plug", [0, 0, 0], (geo) => {
      // Pins (visible once the plug is out), nose, knurled coupling ring, ribbed body, strain relief, cable.
      for (const [py, pz] of [[0, 1.7], [1.5, -0.85], [-1.5, -0.85]]) {
        geo.lathe([[0, -2.2], [0.45, -2.2], [0.45, 0.1], [0, 0.1]], 10, brass, "x", [x0, 0, 0], undefined, identity, [py, pz]);
      }
      geo.lathe([[0, -0.1], [3.1, -0.1], [3.1, 0.6], [0, 0.6]], 40, blueDeep, "x", [x0, 0, 0]);
      geo.lathe([[0, 0.4], [3.6, 0.4], [4.0, 0.7], [4.0, 0.95, 1], [4.0, 3.05, 1], [4.0, 3.3], [3.6, 3.6], [0, 3.6]],
        72, blue, "x", [x0, 0, 0], { count: 24, depth: 0.06 });
      geo.lathe([[0, 3.4], [3.3, 3.4], [3.3, 4.4], [3.55, 4.55], [3.55, 4.9], [3.3, 5.05], [3.3, 5.6], [3.55, 5.75],
        [3.55, 6.1], [3.3, 6.25], [3.3, 7.0], [2.9, 7.9], [2.0, 8.5], [0, 8.5]], 48, blueLight, "x", [x0, 0, 0]);
      geo.lathe([[0, 8.3], [2.0, 8.3], [1.85, 9.2], [1.6, 9.3], [1.6, 9.5], [1.75, 9.6], [1.55, 10.4], [1.35, 10.5],
        [1.35, 10.7], [1.45, 10.8], [1.25, 11.4], [0, 11.4]], 32, rubber, "x", [x0, 0, 0]);
      geo.lathe([[0, 11.2], [1.0, 11.2], [1.0, 12.4], [0.7, 12.8], [0, 12.8]], 20, rubber, "x", [x0, 0, 0]);
      // Index fin pointing at the rail marks.
      geo.box([x0 + 2, -4.6, 0], [0.6, 1.8, 0.8], amber);
    });
    this.paths.plug = child(cpl, "Plug Path", 0, -9.0, 3.9);
    this.solid(this.paths.plug, "path dots", [0, 0, 0], (geo) => {
      for (let index = 1; index <= 6; index++) geo.disc([2 + index * PLUG_TRAVEL / 7, 0, 0], 0.5, 0.4, cyan, 10);
    }, true);

    for (const key of parts) {
      const grip = this.grips[key];
      const collider = grip.createComponent("Physics.ColliderComponent") as ColliderComponent;
      const shape = Shape.createBoxShape();
      shape.size = key === "isolator" ? new vec3(15, 15, 10) : new vec3(15, 10, 10);
      collider.shape = shape;
      collider.fitVisual = false;
      const interactable = grip.createComponent(Interactable.getTypeName()) as Interactable;
      interactable.onTriggerStart.add(() => this.grab(key));
      interactable.onDragStart.add((event) => this.dragStart(key, event));
      interactable.onDragUpdate.add((event) => this.dragUpdate(key, event));
      interactable.onDragEnd.add(() => this.release(key));
      interactable.onTriggerEnd.add(() => this.release(key));

      // The ghost hand rides on a sibling pivot that mirrors the grip, so it never changes the grip's hit area.
      const base = gripBase[key];
      this.handPivots[key] = child(this.housings[key], key + " ghost pivot", base.x, base.y, base.z);
      this.hands[key] = this.makeHand(this.handPivots[key], key === "isolator" ? "Isolator Ghost Hand" : "Plug Ghost Hand", key);

      // Rings ride on the grip so they stay on the part as it moves. The block ring sits behind the part.
      if (key === "isolator") {
        this.stepRings[key] = this.ring(grip, key + " step dot", [0, 0, -1.2], 7.9, 7.9, amber, 26, 1.1);
        this.blockRings[key] = this.ring(grip, key + " block ring", [0, 0, -2.4], 12.2, 12.2, coral, 22, 1.8);
        this.lockRings[key] = this.ring(grip, key + " lock ring", [0, 0, 0.5], 6.6, 6.6, gold, 24, 1.3);
      } else {
        this.stepRings[key] = this.ring(grip, key + " step dot", [0, 0, 0], 8.4, 5.6, amber, 26, 1.1);
        this.blockRings[key] = this.ring(grip, key + " block ring", [0, 0, -3.5], 11, 7.8, coral, 22, 1.8);
        this.lockRings[key] = this.ring(grip, key + " lock ring", [0, 0, 0.5], 8.2, 5.4, gold, 24, 1.3);
      }
      this.lockRings[key].enabled = false;
    }

    // Step tracker pips on the tray at the top of the panel (placed per lesson in render()).
    for (let index = 0; index < MAX_STEPS; index++) {
      this.pipsDim.push(this.solid(rig, "Pip " + (index + 1), [0, 25.6, -1.85], (geo) => geo.disc([0, 0, 0], 1.1, 0.4, knobGrey, 20)));
      this.pipsLit.push(this.solid(rig, "Pip lit " + (index + 1), [0, 25.6, -1.5], (geo) => geo.disc([0, 0, 0], 1.3, 0.5, green, 20)));
      this.pipsSlip.push(this.solid(rig, "Pip slip " + (index + 1), [0, 25.6, -1.4], (geo) => geo.disc([0, 0, 0], 1.3, 0.5, amber, 20)));
    }
    // Finale burst ring around the whole panel.
    this.finaleRing = this.ring(rig, "Finale ring", [0, 11.5, 3], 33, 15, gold, 64, 1.6);
    this.finaleRing.enabled = false;
  }

  // ---------------------------------------------------------------- ghost hand

  private makeHand(parent: SceneObject, name: string, part: Part): SceneObject {
    const hand = child(parent, name);
    const body = child(hand, "Ghost Pose");
    hand.enabled = false;
    if (this.handRig && this.handMesh) {
      this.loadSkinnedHand(body, part);
    } else {
      this.blobHand(body, part);
    }
    return hand;
  }

  // The InteractionKit right-hand rig and skinned mesh, posed into a grip and drawn with the ghost material.
  private loadSkinnedHand(body: SceneObject, part: Part): void {
    const pose = handPose[part];
    this.handRig.instantiateAsync(body, (rigRoot: SceneObject) => {
      rigRoot.getTransform().setLocalPosition(pose.position);
      rigRoot.getTransform().setLocalRotation(quat.angleAxis(pose.spin, new vec3(0, 0, 1))
        .multiply(quat.angleAxis(-Math.PI / 2, new vec3(1, 0, 0))));
      this.handMesh.instantiateAsync(rigRoot, (meshObject: SceneObject) => {
        const visual = meshObject.getComponent("Component.RenderMeshVisual");
        const skin = rigRoot.getComponent("Component.Skin");
        if (visual && skin) visual.setSkin(skin);
        if (visual) visual.mainMaterial = this.handPaint;
        meshObject.enabled = true;
        print("Ghost hand ready on " + part + " mesh=" + (visual ? "yes" : "no") + " skin=" + (skin ? "yes" : "no"));
        this.curlFingers(rigRoot, pose.curl);
        
      }, (error: string) => print("Ghost hand mesh failed: " + error), () => {});
    }, (error: string) => {
      print("Ghost hand rig failed: " + error);
      this.blobHand(body, part);
    }, () => {});
  }

  private curlFingers(root: SceneObject, curl: number): void {
    const visit = (object: SceneObject) => {
      const name = object.name.toLowerCase();
      const match = name.match(/^(index|mid|ring|pinky|thumb)-([0-3])$/);
      if (match) {
        const joint = Number(match[2]);
        const amount = match[1] === "thumb" ? (joint >= 2 ? curl * 0.45 : 0) : (joint >= 1 ? curl : 0);
        if (amount !== 0) {
          const transform = object.getTransform();
          transform.setLocalRotation(transform.getLocalRotation().multiply(quat.angleAxis(amount, vec3.right())));
        }
      }
      for (let index = 0; index < object.getChildrenCount(); index++) visit(object.getChild(index));
    };
    visit(root);
  }

  private logRig(object: SceneObject, depth: number): void {
    const t = object.getTransform();
    print("RIG " + "  ".repeat(depth) + object.name + " lp=" + t.getLocalPosition().toString() +
      " lr=" + t.getLocalRotation().toEulerAngles().toString() + " wp=" + t.getWorldPosition().toString());
    for (let index = 0; index < object.getChildrenCount(); index++) this.logRig(object.getChild(index), depth + 1);
  }

  // Fallback if the hand prefabs are not wired: a simple procedural hand.
  private blobHand(body: SceneObject, part: Part): void {
    const holder = child(body, "Blob hand", part === "isolator" ? 0.4 : -2, 1.2, 4.6);
    this.solid(holder, "hand", [0, 0, 0], (geo) => {
      geo.box([0, 3.4, 0.4], [7.4, 6.2, 2.6], cyan);
      geo.box([0, 8.0, -0.2], [4.6, 4.4, 2.4], cyan);
      for (let index = 0; index < 4; index++) {
        const x = -2.7 + index * 1.8;
        const length = 4.2 - Math.abs(index - 1.4) * 0.6;
        geo.box([x, -0.6 - length / 2 + 1.4, 0.8], [1.5, length, 1.7], cyan);
      }
      geo.box([-4.3, 2.0, -0.6], [1.8, 4.8, 2.0], cyan, rotZ(-0.6, new vec3(0, 0, 0)));
    }, true, this.guidePaint);
  }

  private setGhost(alpha: number, goldness = 0): void {
    const r = ghostCyan[0] + (ghostGold[0] - ghostCyan[0]) * goldness;
    const g = ghostCyan[1] + (ghostGold[1] - ghostCyan[1]) * goldness;
    const b = ghostCyan[2] + (ghostGold[2] - ghostCyan[2]) * goldness;
    this.guidePaint.mainPass.baseColor = new vec4(r, g, b, alpha);
    if (this.handPaint && this.handPaint !== this.guidePaint) {
      this.handPaint.mainPass.baseColor = new vec4(0.55 + 0.45 * r, 0.55 + 0.45 * g, 0.55 + 0.45 * b, alpha);
      this.handPaint.mainPass.rimColor = new vec3(r, g, b);
    }
  }

  // ---------------------------------------------------------------- sound

  private buildAudio(rig: SceneObject): void {
    this.ensureListener();
    const make = (host: SceneObject) => {
      const audio = host.createComponent("Component.AudioComponent") as AudioComponent;
      audio.playbackMode = Audio.PlaybackMode.LowLatency;
      audio.spatialAudio.enabled = true;
      audio.spatialAudio.positionEffect.enabled = true;
      audio.spatialAudio.distanceEffect.enabled = false;
      audio.spatialAudio.directivityEffect.enabled = false;
      return audio;
    };
    this.audio.isolator = make(child(this.housings.isolator, "Isolator Sound", 0, 0, 6));
    this.audio.plug = make(child(this.housings.plug, "Coupler Sound", 6, 0, 4));
    this.audio.rig = make(child(rig, "Rig Sound", 0, 12, 0));
    this.hum = make(child(rig, "Hum Sound", 0, 0, 0));
    this.audio.finale = make(child(rig, "Finale Sound", 0, 12, 2));
  }

  // Spatial audio needs a listener on the camera.
  private ensureListener(): void {
    const visit = (object: SceneObject): boolean => {
      if (object.getComponent("Component.Camera")) {
        if (!object.getComponent("Component.AudioListenerComponent")) object.createComponent("Component.AudioListenerComponent");
        return true;
      }
      for (let index = 0; index < object.getChildrenCount(); index++) if (visit(object.getChild(index))) return true;
      return false;
    };
    for (let index = 0; index < global.scene.getRootObjectsCount(); index++) {
      if (visit(global.scene.getRootObject(index))) return;
    }
  }

  private play(where: Part | "rig" | "finale", track: AudioTrackAsset, volume = 1): void {
    const audio = this.audio[where];
    if (!audio || !track) return;
    if (audio.isPlaying()) audio.stop(false);
    audio.audioTrack = track;
    audio.volume = volume;
    audio.play(1);
  }

  // ---------------------------------------------------------------- labels and buttons

  private buildLabels(labels: SceneObject): void {
    labels.createComponent("Component.Canvas");
    label(child(labels, "Fixture Label", -14, -5.2, 22.4), "SIMULATED PRACTICE RIG", 52, 30);
    label(child(labels, "Fixture Note", 16, -5.2, 22.4), "Generic steps · not for real equipment", 40, 26, new vec4(0.86, 0.93, 1, 1));
    this.status = label(child(labels, "Round Status", 0, 31.8, -1), "", 64, 56, cyanText);
    this.prompt = label(child(labels, "Task Prompt", 0, 28.4, -1), "", 96, 56);

    // Named stages on the pip tray: Trace > Follow > From memory.
    const stageX = [2, 10.5, 21.5];
    rounds.forEach((round, index) => {
      this.stageTexts.push(label(child(labels, "Stage " + stageNames[round], stageX[index], 25.6, -1.4), stageNames[round], 40, 10, dimText));
    });

    // One label per part, on the panel above it; ON/OFF and IN/OUT beside their marks.
    const c = centers;
    this.nameTexts.isolator = label(child(labels, "Isolator Name", c.isolator.x, c.isolator.y - 9.0, c.isolator.z + 1.6), "", 46, 16, nameBlue, 2);
    this.nameTexts.plug = label(child(labels, "Coupler Name", c.plug.x + 6, c.plug.y + 9.6, c.plug.z + 0.4), "", 50, 16, nameBlue);
    this.positionTexts.isolator = [
      label(child(labels, "ON Text", c.isolator.x + 3.8, c.isolator.y + 9.3, c.isolator.z + 1.6), "", 50, 8, onGreen),
      label(child(labels, "OFF Text", c.isolator.x + 9.3, c.isolator.y - 2.9, c.isolator.z + 1.6), "", 50, 8, offAmber),
    ];
    this.positionTexts.plug = [
      label(child(labels, "IN Text", c.plug.x + 2, c.plug.y - 9.4, c.plug.z + 3.9), "", 50, 8, onGreen),
      label(child(labels, "OUT Text", c.plug.x + 2 + PLUG_TRAVEL, c.plug.y - 9.4, c.plug.z + 3.9), "", 50, 8, offAmber),
    ];

    // Step badges: an amber disc with the step number, at the top-left of the active part.
    for (const key of parts) {
      const at = key === "isolator"
        ? new vec3(c.isolator.x - 8.2, c.isolator.y + 8.2, c.isolator.z + 1.8)
        : new vec3(c.plug.x - 1.2, c.plug.y + 6.8, c.plug.z + 5.6);
      const badge = child(labels, key === "isolator" ? "Isolator Step Badge" : "Plug Step Badge", at.x, at.y, at.z);
      this.solid(badge, "disc", [0, 0, -0.3], (geo) => {
        geo.disc([0, 0, 0], 2.0, 0.5, amber, 28);
        geo.disc([0, 0, -0.1], 2.35, 0.4, white4, 28);
      }, true);
      this.stepNumbers[key] = label(child(badge, key === "isolator" ? "Isolator Step Number" : "Plug Step Number", 0, 0, 0.1),
        "", 60, 4, badgeText, 2.4);
      this.stepBadges[key] = badge;
      badge.enabled = false;
    }

    // In-place feedback lives on a tilted strip on the bench top, in front of the part it is about.
    this.yourTurn = this.tiltedLabel(labels, "Your Turn", 72, 26, greenText);
    this.callout = this.tiltedLabel(labels, "In-place Feedback", 58, 30, amberText, 6);
    this.praise = this.tiltedLabel(labels, "Step Praise", 66, 34, greenText);

    // Buttons are mounted on the bench's front apron.
    this.startButton = this.button(labels, "Start Practice", "Start practice", 0, 26, () => {
      if (this.phase === "intro") this.beginRound("trace");
    });
    this.nextButton = this.button(labels, "Next Lesson", "Next lesson", -22.5, 17, () => {
      if (this.phase === "intro") this.selectLesson((this.lessonIndex + 1) % this.lessons.length);
    });
    this.recordButton = this.button(labels, "Record Lesson", "Record a lesson", 22.5, 17, () => {
      if (this.phase === "intro") this.startRecording();
    });
    this.saveButton = this.button(labels, "Save Lesson", "Save lesson", 0, 26, () => {
      if (this.phase === "record" && this.moves.length >= 2 && !this.dragging) this.saveRecording();
    });
    this.cancelButton = this.button(labels, "Cancel Recording", "Cancel", -22.5, 17, () => {
      if (this.phase === "record" && !this.dragging) this.cancelRecording();
    });
    this.followButton = this.button(labels, "Follow Ghost", "Follow the ghost", 0, 34, () => {
      if (this.phase === "roundDone" && this.round === "trace") this.beginRound("follow");
    });
    this.memoryButton = this.button(labels, "Try Without Ghost", "Try from memory", 0, 32, () => {
      if (this.phase === "roundDone" && this.round === "follow") this.beginRound("memory");
    });
    this.restartButton = this.button(labels, "Start Over", "Start over", 0, 26, () => {
      if (this.phase === "summary") this.reset();
    });
    this.replayButton = this.button(labels, "Show Me Again", "Show me again", 0, 30, () => {
      if (this.round !== "memory" && this.phase === "move" && !this.dragging) this.demonstrate();
    });
  }

  private tiltedLabel(parent: SceneObject, name: string, size: number, width: number, color: vec4, height = 4): Text {
    const host = child(parent, name, 0, 1.6, 13);
    host.getTransform().setLocalRotation(quat.fromEulerAngles(-0.75, 0, 0));
    return label(host, "", size, width, color, height);
  }

  private button(parent: SceneObject, name: string, title: string, x: number, width: number, action: () => void): SceneObject {
    const host = child(parent, name, x, -8.9, 22.9);
    const button = host.createComponent(Button.getTypeName()) as Button;
    button.setVariant({ style: "Prism" });
    button.size = new vec3(width, 6, 1);
    label(child(host, "Label", 0, 0, 0.8), title, width < 20 ? 52 : 66, width);
    button.onTriggerUp.add(() => {
      if (this.ready && host.enabled) action();
    });
    return host;
  }

  // ---------------------------------------------------------------- flow

  private applyLesson(): void {
    const lesson = this.lesson;
    for (const key of parts) {
      this.nameTexts[key].text = lesson.names[key];
      this.positionTexts[key][0].text = lesson.positions[key][0];
      this.positionTexts[key][1].text = lesson.positions[key][1];
    }
  }

  private selectLesson(index: number): void {
    this.lessonIndex = index;
    this.applyLesson();
    this.beginRound("trace", true);
  }

  // Each part starts where the lesson first needs it.
  private startValue(part: Part): number {
    const first = this.steps.find((step) => step.part === part);
    return first ? first.from : 0;
  }

  // Record a lesson: an expert performs the steps once; each completed move is kept with its timing.
  private startRecording(): void {
    this.beginRound("trace", true);
    this.phase = "record";
    this.moves = [];
    this.play("rig", this.recStartSound, 0.9);
    this.render();
  }

  private cancelRecording(): void {
    this.moves = [];
    this.play("rig", this.recStopSound, 0.9);
    this.beginRound("trace", true);
  }

  private saveRecording(): void {
    const base = this.lesson;
    const lesson = recordedLesson(base, this.moves);
    lesson.title = "Your lesson · " + this.moves.length + " steps";
    this.lessons = this.lessons.filter((item) => !item.recorded);
    this.lessons.push(lesson);
    this.moves = [];
    this.play("rig", this.recStopSound, 0.9);
    this.selectLesson(this.lessons.length - 1);
    this.praise.textFill.color = greenText;
    this.praise.text = "Saved · the ghost will teach it";
    this.praise.getSceneObject().getTransform().setLocalPosition(new vec3(0, 1.6, 13));
  }

  private recordRelease(part: Part): void {
    const from = this.moveFrom;
    const to = 1 - from;
    if (this.moves.length >= MAX_STEPS) {
      this.value[part] = from;
      this.applyPart(part);
      this.moveSamples = [];
      this.callout.textFill.color = amberText;
      this.showNear(this.callout, part, "Six steps max · save it");
      this.calloutTime = 3;
      return;
    }
    if (Math.abs(this.value[part] - to) > 0.2) {
      // Part-way: it stays where it is; finishing the move records it.
      if (Math.abs(this.value[part] - from) > 0.04) {
        this.callout.textFill.color = amberText;
        this.showNear(this.callout, part, "Keep going: to " + this.lesson.positions[part][to]);
        this.calloutTime = 3;
      }
      return;
    }
    this.value[part] = to;
    this.applyPart(part);
    const seconds = Math.max(0.6, Math.min(3, this.clock - this.moveStart));
    this.moveSamples.push([this.clock - this.moveStart, to]);
    // Resample to 16 points of normalised progress over the move's own duration.
    const total = Math.max(0.001, this.moveSamples[this.moveSamples.length - 1][0]);
    const curve: number[] = [];
    let cursor = 0;
    for (let index = 0; index < 16; index++) {
      const t = total * index / 15;
      while (cursor < this.moveSamples.length - 2 && this.moveSamples[cursor + 1][0] < t) cursor++;
      const [t0, v0] = this.moveSamples[cursor];
      const [t1, v1] = this.moveSamples[Math.min(cursor + 1, this.moveSamples.length - 1)];
      const v = t1 > t0 ? v0 + (v1 - v0) * clamp01((t - t0) / (t1 - t0)) : v1;
      curve.push(clamp01((v - from) / (to - from)));
    }
    curve[0] = 0;
    curve[15] = 1;
    for (let index = 1; index < 16; index++) curve[index] = Math.max(curve[index], curve[index - 1]);
    this.moves.push({ part, from, to, curve, seconds });
    this.moveSamples = [];
    this.lockTime = 0.6;
    this.lockPart = part;
    this.play(part, this.lockSound || this.confirmSound, 0.9);
    this.praise.textFill.color = greenText;
    this.showNear(this.praise, part, "Step " + this.moves.length + " · " + this.lesson.positions[part][to]);
    this.render();
  }

  private reset(): void {
    this.round = "trace";
    this.beginRound("trace", true);
  }

  private beginRound(round: Round, toIntro = false): void {
    this.round = round;
    this.stepIndex = 0;
    this.retries = 0;
    this.guidedBlocks = 0;
    this.slips = [0, 0, 0, 0, 0, 0];
    this.finaleTime = -1;
    this.finaleRing.enabled = false;
    this.whisperTime = 0;
    this.dragging = null;
    this.value.isolator = this.startValue("isolator");
    this.value.plug = this.startValue("plug");
    this.applyPart("isolator");
    this.applyPart("plug");
    this.clearCallout();
    this.praise.text = "";
    this.yourTurn.text = "";
    this.ghostAlpha = GHOST_MAX;
    this.cleanStreak = 0;
    this.letGoShown = false;
    this.letGoTime = 0;
    this.lockTime = 0;
    this.setGhost(0);
    if (toIntro) {
      this.phase = "intro";
      this.render();
      return;
    }
    if (round === "trace") {
      this.demonstrate();
      return;
    }
    this.phase = "move";
    this.startFollowStep();
    this.render();
  }

  private startFollowStep(): void {
    this.ghostLead = 0;
    this.idleTime = 0;
    this.stallTime = 0;
    this.lastProgress = 0;
    this.inStep = false;
  }

  private demonstrate(): void {
    this.phase = "showing";
    this.elapsed = 0;
    this.ticked = false;
    this.clearCallout();
    this.praise.text = "";
    this.yourTurn.text = "";
    this.value[this.step.part] = this.step.from;
    this.applyPart(this.step.part);
    this.render();
  }

  private handOver(): void {
    this.phase = "move";
    this.value[this.step.part] = this.step.from;
    this.applyPart(this.step.part);
    if (this.round === "follow") this.startFollowStep();
    else this.showNear(this.yourTurn, this.step.part, "Your turn");
    this.render();
  }

  private grab(part: Part): void {
    if (!this.ready) return;
    if (this.phase === "record") {
      if (this.dragging) return;
      this.clearCallout();
      this.praise.text = "";
      this.dragging = part;
      this.lastLocal = null;
      // A move left part-way continues where it stopped; a part at rest starts a new move.
      const v = this.value[part];
      if (v < 0.01 || v > 0.99 || this.moveSamples.length === 0) {
        this.moveFrom = v > 0.5 ? 1 : 0;
        this.moveStart = this.clock;
        this.moveSamples = [[0, v]];
      }
      return;
    }
    if (this.phase !== "move") return;
    if (part !== this.step.part) {
      if (this.round === "memory") {
        this.retries++;
        this.slips[this.stepIndex]++;
        // The ghost whispers: a brief, faint hand on the right part. Hints only appear after a mistake.
        this.whisperTime = 2.4;
      } else {
        this.guidedBlocks++;
        if (this.round === "follow") {
          // Slip: the ghost comes back at full strength.
          this.cleanStreak = 0;
          this.ghostAlpha = GHOST_MAX;
        }
      }
      this.shakePart = part;
      this.shakeTime = 0.5;
      this.callout.textFill.color = coralText;
      this.showNear(this.callout, part, this.step.block);
      this.blockPart = part;
      this.yourTurn.text = "";
      this.calloutTime = 4.5;
      this.play(part, this.blockSound, 1);
      this.render();
      return;
    }
    this.yourTurn.text = "";
    this.dragging = part;
    this.lastLocal = null;
  }

  private local(part: Part, world: vec3): vec3 {
    return this.housings[part].getTransform().getInvertedWorldTransform().multiplyPoint(world);
  }

  private dragStart(part: Part, event: DragInteractorEvent): void {
    if (this.dragging !== part) return;
    const point = event.interactor.planecastPoint;
    this.lastLocal = point ? this.local(part, point) : null;
  }

  private dragUpdate(part: Part, event: DragInteractorEvent): void {
    if (this.dragging !== part || (this.phase !== "move" && this.phase !== "record")) return;
    const point = event.interactor.planecastPoint;
    let delta: vec3;
    if (point && this.lastLocal) {
      const now = this.local(part, point);
      delta = now.sub(this.lastLocal);
      this.lastLocal = now;
    } else {
      const inverse = this.housings[part].getTransform().getInvertedWorldTransform();
      delta = inverse.multiplyDirection(event.dragVector);
      if (point) this.lastLocal = this.local(part, point);
    }
    const current = this.value[part];
    if (part === "isolator") {
      // Forgiving quarter-turn mapping: moving the hand right or down turns clockwise (toward OFF),
      // left or up turns back (toward ON). About 6 cm of hand travel per quarter turn.
      this.value.isolator = clamp01(current + (delta.x - delta.y) / 6);
    } else {
      this.value.plug = clamp01(current + delta.x / PLUG_TRAVEL);
    }
    this.applyPart(part);
    if (this.phase === "record") this.moveSamples.push([this.clock - this.moveStart, this.value[part]]);
  }

  private release(part: Part): void {
    if (this.dragging !== part) return;
    this.dragging = null;
    if (this.phase === "record") {
      this.recordRelease(part);
      return;
    }
    if (this.phase !== "move") return;
    const step = this.step;
    if (Math.abs(this.value[part] - step.to) <= 0.2) {
      this.phase = "settle";
      this.settleFrom = this.value[part];
      this.elapsed = 0;
      this.clearCallout();
      this.render();
    } else if (Math.abs(this.value[part] - step.from) > 0.04) {
      this.blockPart = null;
      this.callout.textFill.color = amberText;
      this.showNear(this.callout, part, step.hint);
      this.calloutTime = 3.5;
      if (this.round === "follow") {
        this.cleanStreak = 0;
        this.ghostAlpha = Math.max(this.ghostAlpha, 0.6);
      }
    }
  }

  private finishStep(): void {
    const part = this.step.part;
    this.value[part] = this.step.to;
    this.applyPart(part);
    this.yourTurn.text = "";
    this.praise.textFill.color = greenText;
    this.showNear(this.praise, part, "Done · " + this.step.done);
    // Lock-in: the part clicks home with a gold ring burst and a chime.
    this.lockTime = 0.6;
    this.lockPart = part;
    this.play(part, this.lockSound || this.confirmSound, 0.9);
    if (this.round === "follow") this.cleanStreak++;
    this.stepIndex++;
    if (this.stepIndex >= this.steps.length) {
      this.phase = this.round === "memory" ? "summary" : "roundDone";
      if (this.phase === "summary") {
        // Finale: four bursts, 0.28 s apart, over rising tones.
        this.finaleTime = 0;
        this.play("finale", this.finaleSound || this.completeSound, 1);
      } else {
        this.play("rig", this.completeSound, 0.8);
      }
      this.render();
      return;
    }
    if (this.round === "trace") {
      this.phase = "pause";
      this.elapsed = 0;
    } else {
      this.phase = "move";
      if (this.round === "follow") this.startFollowStep();
    }
    this.render();
  }

  // All in-place feedback sits on the bench strip in front of the part it is about.
  private showNear(text: Text, part: Part, message: string): void {
    const c = centers[part];
    const x = part === "isolator" ? c.x : c.x + 6;
    text.text = message;
    text.getSceneObject().getTransform().setLocalPosition(new vec3(x, 1.6, 13));
  }

  private clearCallout(): void {
    this.callout.text = "";
    this.calloutTime = 0;
    this.blockPart = null;
  }

  private applyPart(part: Part, extra = 0): void {
    this.pose(this.grips[part], part, this.value[part], extra);
    this.pose(this.handPivots[part], part, this.value[part], extra);
  }

  private pose(target: SceneObject, part: Part, v: number, extra = 0): void {
    const transform = target.getTransform();
    if (part === "isolator") transform.setLocalRotation(quat.fromEulerAngles(0, 0, -v * Math.PI / 2 + extra));
    else transform.setLocalPosition(gripBase.plug.add(new vec3(PLUG_TRAVEL * v + extra * 10, 0, 0)));
  }

  private ghostVisible(part: Part): boolean {
    const phase = this.phase;
    if (phase === "showing") return true;
    if (phase !== "move") return false;
    if (this.whisperTime > 0) return true;
    return this.round === "follow";
  }

  private render(): void {
    const phase = this.phase;
    const guided = this.round !== "memory";
    const active = phase === "showing" || phase === "move" || phase === "settle";
    const current = active ? this.step.part : null;
    const blocking = this.blockPart !== null;

    const recording = phase === "record";
    this.startButton.enabled = phase === "intro";
    this.nextButton.enabled = phase === "intro" && this.lessons.length > 1;
    this.recordButton.enabled = phase === "intro";
    this.saveButton.enabled = recording && this.moves.length >= 2;
    this.cancelButton.enabled = recording;
    this.followButton.enabled = phase === "roundDone" && this.round === "trace";
    this.memoryButton.enabled = phase === "roundDone" && this.round === "follow";
    this.restartButton.enabled = phase === "summary";
    this.replayButton.enabled = guided && phase === "move";

    for (const key of parts) {
      const isCurrent = current === key;
      this.hands[key].enabled = HAND_DEBUG || (isCurrent && this.ghostVisible(key));
      this.paths[key].enabled = this.round === "trace" && isCurrent && (phase === "showing" || phase === "move");
      const showDot = isCurrent && phase !== "settle" && (guided || (blocking && this.blockPart !== key));
      this.stepRings[key].enabled = showDot;
      this.stepBadges[key].enabled = showDot;
      this.stepNumbers[key].text = showDot ? String(this.stepIndex + 1) : "";
      this.blockRings[key].enabled = blocking && this.blockPart === key && phase === "move";
      const [first, second] = this.marks[key];
      first.getTransform().setLocalScale(vec3.one());
      second.getTransform().setLocalScale(vec3.one());
    }
    const count = recording ? MAX_STEPS : this.steps.length;
    for (let index = 0; index < MAX_STEPS; index++) {
      const x = -12 - (count - 1) * 1.5 + index * 3;
      for (const pip of [this.pipsDim[index], this.pipsLit[index], this.pipsSlip[index]]) {
        const position = pip.getTransform().getLocalPosition();
        pip.getTransform().setLocalPosition(new vec3(x, position.y, position.z));
      }
      this.pipsDim[index].enabled = index < count && phase !== "arrive";
      if (recording) {
        this.pipsLit[index].enabled = index < this.moves.length;
        this.pipsSlip[index].enabled = false;
        continue;
      }
      const done = index < this.stepIndex && phase !== "intro" && phase !== "arrive";
      const slipped = this.round === "memory" && this.slips[index] > 0;
      this.pipsLit[index].enabled = done && !slipped;
      this.pipsSlip[index].enabled = done && slipped;
    }
    const stageIndex = rounds.indexOf(this.round);
    this.stageTexts.forEach((text, index) => {
      const finished = index < stageIndex || (index === stageIndex && (phase === "roundDone" || phase === "summary"));
      text.textFill.color = phase === "intro" || phase === "arrive" || recording ? dimText : finished ? greenText : index === stageIndex ? cyanText : dimText;
    });

    const n = this.stepIndex;
    const total = this.steps.length;
    if (phase === "arrive") {
      this.status.text = "";
      this.prompt.text = "";
    } else if (recording) {
      this.status.text = "Recording  ·  " + this.moves.length + (this.moves.length === 1 ? " step" : " steps");
      this.prompt.text = this.moves.length === 0 ? "Do the steps once, in order"
        : this.moves.length >= MAX_STEPS ? "Six steps · save it" : "Next step, or save";
    } else if (phase === "intro") {
      this.status.text = "Lesson " + (this.lessonIndex + 1) + " of " + this.lessons.length + "  ·  " + this.lesson.title;
      this.prompt.text = this.lesson.tagline;
    } else if (phase === "roundDone") {
      this.status.text = (this.round === "trace" ? "Trace complete  ·  " : "Follow complete  ·  ") + total + " / " + total;
      this.prompt.text = this.round === "trace" ? "Now follow the ghost" : "Now from memory?";
    } else if (phase === "summary") {
      this.status.text = "From memory complete";
      this.prompt.text = total + " / " + total + " steps  ·  " + this.retries + (this.retries === 1 ? " retry" : " retries");
    } else if (this.round === "memory") {
      this.status.text = "From memory  ·  no ghost  ·  " + n + " / " + total;
      this.prompt.text = "What comes next?";
    } else if (this.round === "follow") {
      this.status.text = "Follow  ·  step " + (n + 1) + " of " + total;
      this.prompt.text = this.letGoTime > 0 ? "The ghost is letting go" : this.step.name;
    } else {
      this.status.text = "Trace  ·  step " + (n + 1) + " of " + total;
      this.prompt.text = phase === "showing" ? "Watch: " + this.step.name : this.step.name;
    }
    if (phase === "summary") {
      const slipped = this.slips.findIndex((count) => count > 0);
      this.praise.text = slipped < 0 ? "Clean run · no ghost needed"
        : "Retry at step " + (slipped + 1) + " · " + this.steps[slipped].name;
      this.praise.textFill.color = slipped < 0 ? greenText : amberText;
      this.praise.getSceneObject().getTransform().setLocalPosition(new vec3(0, 1.6, 13));
    }
  }

  // ---------------------------------------------------------------- per frame

  private update(): void {
    const dt = getDeltaTime();
    const time = getTime();
    if (HAND_DEBUG) { this.setGhost(0.8); this.rigRoot.getTransform().setLocalScale(vec3.one()); return; }
    this.clock += dt;

    if (this.phase === "arrive") {
      this.arriveTime += dt;
      const grow = Math.max(0.01, easeOutBack(clamp01(this.arriveTime / 0.9)));
      this.rigRoot.getTransform().setLocalScale(vec3.one().uniformScale(grow));
      // Onboarding: the title, then a greeting, then the first lesson.
      const t = this.arriveTime;
      this.status.text = t > 0.7 ? "Quarter Turn" : "";
      this.prompt.text = t > 2.4 ? "Learn it from a ghost hand." : "";
      if (t >= ARRIVE_SECONDS) {
        this.rigRoot.getTransform().setLocalScale(vec3.one());
        this.phase = "intro";
        this.render();
      }
      return;
    }

    if (this.finaleTime >= 0) {
      this.finaleTime += dt;
      const t = this.finaleTime;
      const burst = Math.floor(t / 0.28);
      if (burst < 4) {
        const local = (t - burst * 0.28) / 0.28;
        const s = 0.9 + 0.12 * burst + 0.25 * smooth(local);
        this.finaleRing.enabled = local < 0.8;
        this.finaleRing.getTransform().setLocalScale(new vec3(s, s, 1));
        if (local < 0.1) {
          this.lockPart = burst % 2 === 0 ? "isolator" : "plug";
          this.lockTime = 0.6;
        }
      } else {
        this.finaleRing.enabled = false;
        if (t > 1.6) this.finaleTime = -1;
      }
    }

    if (this.calloutTime > 0 && (this.calloutTime -= dt) <= 0) {
      this.clearCallout();
      this.render();
    }
    if (this.letGoTime > 0 && (this.letGoTime -= dt) <= 0) this.render();
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const wobble = this.shakeTime > 0 ? Math.sin(this.shakeTime * 60) * 0.09 * (this.shakeTime / 0.5) : 0;
      this.applyPart(this.shakePart, wobble);
    }

    // Lock-in burst: a gold ring expands off the part as it clicks home.
    for (const key of parts) {
      const ring = this.lockRings[key];
      const on = this.lockTime > 0 && this.lockPart === key;
      ring.enabled = on;
      if (on) {
        const t = 1 - this.lockTime / 0.6;
        const s = 0.85 + 0.55 * smooth(t);
        ring.getTransform().setLocalScale(new vec3(s, s, 1));
      }
    }
    if (this.lockTime > 0) this.lockTime -= dt;

    // Pulse the target notch and step dot of the active step.
    const pulse = 1 + 0.35 * (0.5 + 0.5 * Math.sin(time * 6));
    if (this.phase === "showing" || this.phase === "move") {
      const step = this.step;
      const target = this.marks[step.part][step.to === 1 ? 1 : 0];
      const showTarget = this.round !== "memory" || this.blockPart !== null;
      target.getTransform().setLocalScale(showTarget ? new vec3(pulse, pulse, 1) : vec3.one());
      const ring = this.stepRings[step.part];
      if (ring.enabled) ring.getTransform().setLocalScale(vec3.one().uniformScale(0.96 + 0.04 * Math.sin(time * 4)));
    }

    if (this.whisperTime > 0) {
      this.whisperTime -= dt;
      // The ghost rehearses the right move faintly on its own pivot; the real part does not move.
      const step = this.step;
      const t = 2.4 - Math.max(0, this.whisperTime);
      const motion = smooth(clamp01((t - 0.35) / 1.2));
      this.pose(this.handPivots[step.part], step.part, step.from + (step.to - step.from) * motion);
      const fade = clamp01(t / 0.3) * (1 - clamp01((t - 1.8) / 0.6));
      this.setGhost(0.6 * fade);
      if (this.whisperTime <= 0) {
        this.applyPart(step.part);
        this.render();
      }
    }
    if (this.phase === "move" && this.round === "follow" && this.whisperTime <= 0) this.updateFollow(dt, time);

    if (this.phase === "settle") {
      this.elapsed += dt;
      const part = this.step.part;
      const t = smooth(clamp01(this.elapsed / 0.18));
      this.value[part] = this.settleFrom + (this.step.to - this.settleFrom) * t;
      this.applyPart(part);
      if (this.round === "follow") this.setGhost(Math.max(this.ghostAlpha, 0.5), 1);
      if (this.elapsed >= 0.18) this.finishStep();
      return;
    }
    if (this.phase === "pause") {
      // Trace: a short beat on the success, then the ghost shows the next step.
      this.elapsed += dt;
      if (this.elapsed >= 0.9) this.demonstrate();
      return;
    }
    if (this.phase !== "showing") return;

    // Ghost demonstration: reach in, perform the move, hold, then hand over (drift toward the learner and fade).
    this.elapsed += dt;
    const step = this.step;
    const hand = this.hands[step.part];
    const appear = clamp01(this.elapsed / 0.3);
    const span = step.seconds ?? 1.3;
    const u = clamp01((this.elapsed - 0.45) / span);
    let motion = smooth(u);
    if (step.curve && step.curve.length > 1) {
      // Replay the expert's own motion, sample by sample.
      const at = u * (step.curve.length - 1);
      const index = Math.min(step.curve.length - 2, Math.floor(at));
      motion = step.curve[index] + (step.curve[index + 1] - step.curve[index]) * (at - index);
    }
    const hold = 0.45 + span + 0.3;
    const leave = smooth(clamp01((this.elapsed - hold) / 0.75));
    this.value[step.part] = step.from + (step.to - step.from) * motion;
    this.applyPart(step.part);
    if (!this.ticked && u >= 0.999) {
      this.ticked = true;
      this.play(step.part, this.tickSound, 0.8);
    }
    const ghost = hand.getChild(0).getTransform();
    ghost.setLocalPosition(new vec3(0, -3 * leave, 3 * (1 - appear) + 12 * leave));
    this.setGhost(GHOST_MAX * appear * (1 - leave));
    if (this.elapsed >= hold && this.elapsed < hold + 0.35) {
      // Part springs back to the start so the learner repeats the move.
      const back = smooth(clamp01((this.elapsed - hold) / 0.35));
      this.value[step.part] = step.to + (step.from - step.to) * back;
      this.applyPart(step.part);
    }
    if (this.elapsed >= hold + 0.8) {
      ghost.setLocalPosition(vec3.zero());
      this.handOver();
    }
  }

  // Follow: the ghost leads the move a little ahead of the learner. While the learner keeps up it
  // fades (down to 8%) and turns gold, locked in; when they stall or slip it comes back (up to 80%).
  private updateFollow(dt: number, time: number): void {
    const step = this.step;
    const part = step.part;
    const span = step.to - step.from;
    const progress = clamp01((this.value[part] - step.from) / span);
    const baseline = Math.max(GHOST_MIN, GHOST_MAX - 0.3 * this.cleanStreak);
    let target: number;
    if (this.dragging === part) {
      this.idleTime = 0;
      if (progress > this.lastProgress + 0.002) this.stallTime = 0;
      else this.stallTime += dt;
      this.ghostLead = Math.min(1, Math.max(this.ghostLead, progress) + dt * 0.9);
      this.ghostLead = Math.min(this.ghostLead, progress + 0.3);
      this.inStep = this.stallTime < 0.35;
      target = this.inStep ? Math.max(GHOST_MIN, baseline - 0.45) : baseline;
    } else {
      // Not holding the part: after a short wait the ghost demonstrates again, at the baseline strength.
      this.idleTime += dt;
      this.inStep = false;
      const cycle = (this.idleTime % 2.4);
      this.ghostLead = this.idleTime < 0.8 ? progress : progress + (1 - progress) * smooth(clamp01((cycle - 0.2) / 1.2));
      target = baseline;
    }
    this.lastProgress = progress;
    const rate = target > this.ghostAlpha ? 3 : 1.2;
    this.ghostAlpha += (target - this.ghostAlpha) * Math.min(1, rate * dt);
    this.ghostAlpha = Math.max(GHOST_MIN, Math.min(GHOST_MAX, this.ghostAlpha));
    this.pose(this.handPivots[part], part, step.from + span * this.ghostLead);
    this.setGhost(this.ghostAlpha, this.inStep ? 1 : 0);
    if (!this.letGoShown && baseline <= 0.25) {
      this.letGoShown = true;
      this.letGoTime = 2.6;
      this.render();
    }
  }
}
