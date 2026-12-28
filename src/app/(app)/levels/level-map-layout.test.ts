import { describe, expect, it } from "vitest";
import { AMPLITUDE, curve, curveLength, mapLayout, SIDE_ROOM, SIDE_X } from "./level-map-layout";

const KINDS = [...Array.from({ length: 9 }, () => ["level", "test"] as const).flat(), "final" as const];

describe("mapLayout (DESIGN.md › Level Map path)", () => {
  const layout = mapLayout(KINDS, 4, 14);

  it("swings x = 50 + A·(−sin((i+2)·π/4)), in % of the path", () => {
    expect(layout.points.slice(0, 5).map((point) => point.x)).toEqual([25, 32.3, 50, 67.7, 75]);
    expect(Math.min(...layout.points.map((point) => point.x))).toBe(50 - AMPLITUDE);
    expect(Math.max(...layout.points.map((point) => point.x))).toBe(50 + AMPLITUDE);
  });

  it("steps down 104 px per level, 92 per Test, 132 to the Ujian Akhir, from 70", () => {
    expect(layout.points.slice(0, 3).map((point) => point.y)).toEqual([70, 162, 266]);
    const last = layout.points.at(-1)!;
    expect(last.y - layout.points.at(-2)!.y).toBe(132);
    expect(layout.height).toBe(last.y + 130);
  });

  it("labels sit away from the swing: left when the path is right of centre (and at Level 8), right otherwise, below for the Ujian Akhir", () => {
    expect(layout.points.slice(0, 5).map((point) => point.side)).toEqual(["r", "r", "r", "l", "l"]);
    expect(layout.points[14].side).toBe("l");
    expect(layout.points.at(-1)!.side).toBe("b");
  });

  it("the side track sits right of Level 8, a little higher, joined by a straight spur", () => {
    expect(layout.side).toEqual({ x: Math.round(SIDE_X * 10) / 10, y: layout.points[14].y - 10, f: 1, side: "b" });
    expect(layout.spur).toBe(`M50 ${layout.points[14].y} L78 ${layout.points[14].y - 10}`);
    expect(mapLayout(KINDS, 4).side).toBeNull();
  });

  it("leaves room under the side track's label before Level 8's Test (only when there is a side track)", () => {
    expect(layout.points[15].y - layout.points[14].y).toBe(92 + SIDE_ROOM);
    const plain = mapLayout(KINDS, 4);
    expect(plain.points[15].y - plain.points[14].y).toBe(92);
    expect(layout.height - plain.height).toBe(SIDE_ROOM);
  });

  it("the road goes through every node; the done part up to the reached node only", () => {
    expect(layout.road).toBe(curve(layout.points));
    expect(layout.road.match(/C/g)).toHaveLength(KINDS.length - 1);
    expect(layout.done!.match(/C/g)).toHaveLength(4);
    expect(mapLayout(KINDS, 0).done).toBeNull();
    expect(mapLayout(KINDS, -1).done).toBeNull();
  });

  it("curve: vertical cubic Béziers, control points 55% of the step from each end", () => {
    expect(curve([{ x: 25, y: 70 }, { x: 50, y: 170 }])).toBe("M25 70 C25 125 50 115 50 170");
  });

  it("curveLength: the on-screen length of the stretched curve (the done trail's draw-in, in px)", () => {
    expect(curveLength([{ x: 50, y: 0 }, { x: 50, y: 100 }], 5, 0.82)).toBeCloseTo(82, 5);
    const wide = curveLength(layout.donePoints, 4.7, 1);
    expect(wide).toBeGreaterThan(curveLength(layout.donePoints, 3, 1));
    expect(wide).toBeGreaterThan(layout.donePoints.at(-1)!.y - layout.donePoints[0].y);
    expect(curveLength(layout.donePoints.slice(0, 1), 4.7, 1)).toBe(0);
  });
});
